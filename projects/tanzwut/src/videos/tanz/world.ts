// The whole place as one three.js scene: sky, the cathedral square and Troffea's lane in Strasbourg, the town around
// them for the aerials, the guild hall with its doors, the council's stage, and far away the Vosges valley with the
// St. Vitus chapel and the dancers' wagon. update(id, f, camera) poses everything for shot `id` at frame f.
import * as THREE from "three";
import { Batch, V, lam, quad } from "./build";
import { ctex, cloudHD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, CATH_Z, HALL, STAGE, STALL, STALL2, WELL, SHRINE, camAt, cartZ, stageBuild, hallOpen, ShotDef, V3 } from "./story";
import { gableHouse, cathedral, guildHall, stage3D, stall, well, cart, linden, terrain, chapel, farLand, fieldsTex, cobbleTex, hillY, roadX, flagTex, HSTYLES } from "./medieval";

export type Kit = Record<string, THREE.Object3D>;
export const loadKit = () => Promise.resolve({} as Kit);
export const WIND = { uTime: { value: 0 } };

const discTex = () => ctex("sunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const haloTex = () => ctex("sunHalo", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
    const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});
const ground = (x0: number, x1: number, z0: number, z1: number, tile: number, y = 0) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(Array(6).fill([0, 1, 0]).flat(), 3));
  const u0 = x0 / tile, u1 = x1 / tile, v0 = z0 / tile, v1 = z1 / tile;
  g.setAttribute("uv", new THREE.Float32BufferAttribute([u0, v1, u1, v1, u1, v0, u0, v1, u1, v0, u0, v0], 2));
  return g;
};

/** lay out a row of gable houses along an edge: from a to b (along `axis`), facade line `at`, facing `yaw` */
const row = (b: Batch, axis: "x" | "z", from: number, to: number, at: number, yaw: number, seed: number, widths: number[], d = 11, special?: (c: number, w: number) => Partial<{ door: number; shop: boolean; fl: number }> | null) => {
  let p = from, k = 0;
  const dir = Math.sign(to - from);
  while (dir * (to - p) > 3) {
    let w = widths[(k + seed) % widths.length];
    if (dir * (to - p) < w + 3) w = Math.abs(to - p);
    const c = p + dir * w / 2;
    const off = d / 2; // facade at `at`, house centre behind it
    const sp = special ? special(c, w) : null;
    const si = (k * 3 + seed) % HSTYLES.length, fl = sp?.fl ?? (2 + ((k + seed) % 3 === 0 ? 1 : 0));
    const opt = { fl, shop: (k + seed) % 2 === 0, ...(sp ?? {}) };
    if (axis === "z") gableHouse(b, at - Math.sin(yaw) * off, c, yaw, w, d, si, opt);
    else gableHouse(b, c, at - Math.cos(yaw) * off, yaw, w, d, si, opt);
    p += dir * w; k++;
  }
};

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#cfdff0", 40, 450);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private clouds: THREE.Mesh[] = []; private cloudOff: THREE.Vector3[] = [];
  private doors: THREE.Object3D[]; private stg: ReturnType<typeof stage3D>; private wagon: ReturnType<typeof cart>;
  private flag: THREE.Mesh;
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor(_kit: Kit) {
    const R = this.root;
    // ---- sky + light ----
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el)); c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el)); c = mix(c, c4, smoothstep(e.z, e.w, el)); gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK); R.add(this.sky);
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    this.cloudMaps = { day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)), golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)) };
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.3, d = 640 + (i % 3) * 60;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 150 + (i % 4) * 35;
      this.cloudOff.push(V(Math.cos(a) * d, 120 + (i % 4) * 40, Math.sin(a) * d));
      m.scale.set(w, w / 2, 1); m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }
    farLand(R);

    // ---- ground: cobbled square + lane, cobbled streets behind, fields outside the town ----
    const b = new Batch();
    const cob = lam("cobble", () => ({ map: cobbleTex() }));
    b.add(ground(-110, 110, -170, 130, 3.4), cob);
    b.add(ground(-900, 900, -900, -170, 60, -0.02), lam("fields", () => ({ map: fieldsTex() })));
    b.add(ground(-900, 900, 130, 900, 60, -0.02), lam("fields", () => ({ map: fieldsTex() })));
    b.add(ground(-900, -110, -170, 130, 60, -0.02), lam("fields", () => ({ map: fieldsTex() })));
    b.add(ground(110, 900, -170, 130, 60, -0.02), lam("fields", () => ({ map: fieldsTex() })));
    // ---- the cathedral ----
    cathedral(R, b, 0, CATH_Z);
    // ---- the square ----
    const W = [8, 7, 9, 7.5, 8.5];
    row(b, "z", CATH_Z + 2, 18, -20, Math.PI / 2, 0, W);                    // west side, facing +x
    row(b, "z", 2.2, 18, 20, -Math.PI / 2, 2, [8, 7.8]);                      // east side, south of the guild hall
    row(b, "z", CATH_Z + 2, -18.2, 20, -Math.PI / 2, 4, [8]);                // east side, north of the guild hall
    row(b, "x", -20, -3, 18, Math.PI, 1, [9, 8]);                              // south side, west of the lane
    row(b, "x", 3, 20, 18, Math.PI, 3, [8, 9]);                                // south side, east of the lane
    // ---- the lane (Troffea's house: w 7, centre z 40, door 2 m from its left -> door at z 41.5) ----
    row(b, "z", 18, 36.5, -3, Math.PI / 2, 5, [8, 10.5], 10);
    gableHouse(b, -3 - 5, 40, Math.PI / 2, 7, 10, 2, { door: 2, fl: 2, shop: false });
    row(b, "z", 43.5, 95, -3, Math.PI / 2, 6, [8, 7, 9], 10);
    row(b, "z", 18, 95, 3, -Math.PI / 2, 2, [7.5, 9, 8, 7], 10);
    row(b, "x", -14, 14, 95, Math.PI, 4, [9, 10], 10);                       // the lane is closed off to the south
    // ---- the town around (seen from the aerials) ----
    const occupied = (x: number, z: number) => (Math.abs(x) < 34 && z > -40 && z < 30) || (Math.abs(x) < 16 && z > 20 && z < 100) || (Math.abs(x) < 30 && z < -26 && z > -150);
    for (let gx = -96; gx <= 96; gx += 17) for (let gz = -150; gz <= 118; gz += 15) {
      const cx = gx + ((gz / 15) % 2 ? 4 : 0), cz = gz;
      if (occupied(cx, cz)) continue;
      const k = Math.abs(Math.round(gx * 7 + gz * 3));
      gableHouse(b, cx, cz, k % 2 ? 0 : Math.PI, k % 3 ? 7 : 8, 10, k % HSTYLES.length, { fl: 2 + (k % 4 === 0 ? 1 : 0), shop: false });
    }
    for (let i = 0; i < 26; i++) { const a = i * 2.39, d = 118 + (i % 4) * 9; linden(b, Math.cos(a) * d, Math.sin(a) * d * 1.2, 11 + (i % 3), 300 + i); }
    // ---- props on the square ----
    this.doors = guildHall(R, b, HALL[0], HALL[2], -Math.PI / 2);
    stall(b, STALL[0], STALL[2], Math.PI / 2, "#b8323a");
    stall(b, STALL2[0], STALL2[2], Math.PI / 2, "#2f5f8a");
    well(b, WELL[0], WELL[2]);
    b.build(R);
    this.stg = stage3D(R, STAGE[0], STAGE[2]);
    // Strasbourg's banner on the guild hall
    this.flag = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.6, 8, 1), lam("flagStras", () => ({ map: flagTex(), side: THREE.DoubleSide })));
    this.flag.position.set(HALL[0] - 7.2, 13, HALL[2] + 4); this.flag.rotation.y = -Math.PI / 2; this.flag.castShadow = true; R.add(this.flag);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.4, 6), lam("stallWood", () => ({ color: "#8a5a36" })));
    pole.position.set(HALL[0] - 7.1, 13.2, HALL[2] + 2.6); pole.rotation.x = Math.PI / 2; R.add(pole);
    // ---- the Vosges valley + St. Vitus chapel ----
    terrain(R, SHRINE[0], SHRINE[2]);
    const cb = new Batch(); chapel(cb, SHRINE[0], hillY(0, 8) - 0.2, SHRINE[2] + 8, Math.PI); cb.build(R);
    this.wagon = cart(R);
  }

  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) { const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1; fx += x / n; fz += z / n; }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(s.sunAz ?? L.az), el = THREE.MathUtils.degToRad(s.sunEl ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.12; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- light rig ----
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 110);
    if (s.light === "golden") Rr = Math.max(Rr, 30);
    if ([1, 10, 22, 27, 28, 31, 35].includes(id)) Rr = Math.max(Rr, 80);
    if (id === 1) Rr = 140;
    this.sun.position.copy(focus).addScaledVector(sunDir, 300); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 640; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    WIND.uTime.value = t;
    // ---- sky, fog, sun, clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    const fogK = id === 1 ? 2.6 : id === 35 && t > 72 ? 1.8 : 1;
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear * fogK; this.fog.far = L.fogFar * fogK;
    scene.fog = this.fog; scene.background = null;
    const showSun = s.light === "golden" || !!s.sun;
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.7)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.3);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i]; m.position.set(cam.position.x + this.cloudOff[i].x, this.cloudOff[i].y, cam.position.z + this.cloudOff[i].z);
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      (m.material as THREE.MeshBasicMaterial).map = this.cloudMaps[s.light][i % 4];
    }
    // ---- moving scenery ----
    const op = hallOpen(id, t);
    for (const d of this.doors) d.rotation.y = d.userData.s * op * 1.75;
    const bu = stageBuild(id, t), st3 = this.stg;
    st3.grp.visible = id >= 17 && id <= 31;
    st3.planks.forEach((p, k) => { const kk = clamp((bu * (st3.planks.length + 4) - k) / 4); p.visible = kk > 0; p.position.y = (1 - kk) * 0.6; });
    st3.cloth.visible = bu >= 1;
    st3.posts.forEach((p, k) => { p.scale.y = Math.max(0.01, clamp(bu * 3 - k * 0.05)); });
    const fp = this.flag.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < fp.count; i++) { const x = fp.getX(i), u = (x + 1.3) / 2.6; fp.setZ(i, 0.18 * u * Math.sin(t * 5 - x * 2.4)); }
    fp.needsUpdate = true;
    const onWagon = id >= 27 && id <= 30;
    this.wagon.grp.visible = onWagon;
    if (onWagon) {
      const z = cartZ(id, t), x = roadX(z), y = hillY(x, z), dz = 1, dx = roadX(z + dz) - x, dy = hillY(roadX(z + dz), z + dz) - y;
      this.wagon.grp.position.set(SHRINE[0] + x, y, SHRINE[2] + z);
      this.wagon.grp.rotation.set(0, Math.atan2(-dz, dx) + 0, 0);
      this.wagon.body.rotation.z = Math.atan2(dy, Math.hypot(dx, dz));
      this.wagon.body.position.y = id === 27 ? 0.02 * Math.abs(Math.sin(t * 9)) : 0;
      for (const w of this.wagon.wheels) w.rotation.z = -z / 0.62;
    }
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const stg = stage(id, t, { pos: cam.position, right, sun: sunDir });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0;
    const used: Actor[] = [];
    for (const p of stg.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 2.5 * sc2))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      a.mesh.castShadow = L.actorShadow && cam.position.distanceTo(this.v) < 16;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of stg.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e2.use(!!p.soft);
      e2.mesh.visible = true;
      e2.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e2.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e2.mesh.quaternion.copy(cam.quaternion); e2.mesh.rotateZ(p.rot ?? 0); }
      e2.mesh.scale.set(p.w, p.h, 1);
      fused.push(e2);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e3 of fused) e3.bind();
    return focus;
  }
}
const clamp = (x: number) => Math.max(0, Math.min(1, x));
export type { V3 };
void quad;
