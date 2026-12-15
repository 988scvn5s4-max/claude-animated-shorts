// The whole place as one three.js scene: sky, red-dirt road, wheat country, the homestead, windmill, tank, fence,
// gum trees, the farm dam, guns, the army truck, the coat-of-arms plinth and the cast. update(id, f, camera) poses
// everything for shot `id` at frame f (pure function of id + f), exactly like the bridge short's world.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "./build";
import { ctex, cloudHD } from "./paint";
import { Pen, fxShield } from "./toon";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, stage } from "./cast";
import { FPS, SHOTS, NEST, HOUSE, MILL, TANK, MAILBOX, DAM, DAM_R, HIDE, ARMS, FENCE_Z, camAt, truckAt, fenceFall, bankY, ShotDef, V3 } from "./story";
import { wheatGround, dirtRoad, paddock, farmhouse, windmill, tank, mailbox, plinth, dam, wheatField, gumTree, hills, lewisGun, truck, crates, WIND } from "./props";

export type Kit = Record<string, THREE.Object3D>;
export const loadKit = () => Promise.resolve({} as Kit);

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

/** horizontal quad at height y covering x0..x1, z0..z1, uv tiled every `tile` metres */
const ground = (x0: number, x1: number, z0: number, z1: number, tile: number, y = 0) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(Array(6).fill([0, 1, 0]).flat(), 3));
  const u0 = x0 / tile, u1 = x1 / tile, v0 = z0 / tile, v1 = z1 / tile;
  g.setAttribute("uv", new THREE.Float32BufferAttribute([u0, v1, u1, v1, u1, v0, u0, v1, u1, v0, u0, v0], 2));
  return g;
};

const POSTS = Array.from({ length: 121 }, (_, k) => -168 + k * 2.8);
const TREES: [number, number, number][] = [
  [-27, 26, 11], [-8, 27, 9], [6, 14, 8.5], [-40, 30, 12], [-22, 38, 10], [14, 30, 9], [30, 9, 10.5], [-55, 12, 11], [-70, 26, 9],
  [48, 30, 10], [58, 60, 11], [86, 62, 9.5], [92, 30, 10], [45, 52, 9], [104, 48, 12], [-90, 4.5, 10], [-120, 5, 10], [75, 5, 9.5],
  [120, 6, 11], [150, 30, 10], [-150, 30, 11], [35, -110, 10], [-60, -140, 12], [100, -160, 11], [-20, -190, 10], [140, -90, 9], [-130, -80, 11],
];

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
  private clouds: THREE.Mesh[] = [];
  private fan: THREE.Object3D; private water: THREE.Mesh;
  private posts: THREE.InstancedMesh; private wires: THREE.InstancedMesh;
  private nestGun: THREE.Object3D; private damGun: THREE.Object3D; private lineGuns: THREE.Object3D[] = []; private truckGun: THREE.Object3D;
  private truck: ReturnType<typeof truck>; private crateGrp = new THREE.Group();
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
      m.position.set(Math.cos(a) * d, 110 + (i % 4) * 40, Math.sin(a) * d); m.scale.set(w, w / 2, 1); m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }
    hills(R);

    // ---- ground ----
    const b = new Batch();
    const wheatM = lam("wheatGround", () => ({ map: wheatGround() })), roadM = lam("dirtRoad", () => ({ map: dirtRoad() })), padM = lam("paddock", () => ({ map: paddock() }));
    b.add(ground(-900, 900, -900, -5.2, 8), wheatM);
    b.add(ground(-900, 900, 2.6, 900, 8), padM);
    // road (u along x every 16 m, v across the 8 m texture), verges of bare red earth
    const rg = new THREE.BufferGeometry(), rx0 = -900, rx1 = 900, rz0 = -2.6, rz1 = 2.6;
    rg.setAttribute("position", new THREE.Float32BufferAttribute([rx0, 0.01, rz1, rx1, 0.01, rz1, rx1, 0.01, rz0, rx0, 0.01, rz1, rx1, 0.01, rz0, rx0, 0.01, rz0], 3));
    rg.setAttribute("normal", new THREE.Float32BufferAttribute(Array(6).fill([0, 1, 0]).flat(), 3));
    rg.setAttribute("uv", new THREE.Float32BufferAttribute([rx0 / 16, 1, rx1 / 16, 1, rx1 / 16, 0, rx0 / 16, 1, rx1 / 16, 0, rx0 / 16, 0], 2));
    b.add(rg, roadM);
    b.add(ground(-900, 900, -5.2, -2.6, 8, 0.005), padM);
    // trampled circle around the day-one nest and the plinth (the wheat cards are left out there too)
    const trM = lam("trampled", () => ({ color: "#c79a55" }));
    for (const [x, z, r] of [[NEST[0], NEST[2] + 0.4, 2.8], [ARMS[0], ARMS[2], 3.2]] as const) { const c = new THREE.CircleGeometry(r, 32).rotateX(-Math.PI / 2); b.add(c, trM, new THREE.Matrix4().makeTranslation(x, 0.012, z)); }
    farmhouse(b, HOUSE[0], HOUSE[2]);
    tank(b, TANK[0], TANK[2]);
    mailbox(b, MAILBOX[0], MAILBOX[2]);
    // a small iron shed and a woodpile by the house
    b.add(boxGeo(V(-6, 0, 16), V(-1, 2.6, 20)), lam("shedWall", () => ({ color: "#b9bcbc" })));
    b.add(boxGeo(V(-6.3, 2.6, 15.7), V(-0.7, 2.75, 20.3)), lam("shedRoof", () => ({ color: "#9aa2a6" })));
    for (const [x, z, h] of TREES) gumTree(b, x, z, h, Math.round(x * 31 + z * 17 + 999));
    for (let i = 0; i < 40; i++) { const a = i * 2.4, d = 260 + (i % 5) * 40; gumTree(b, Math.cos(a) * d, Math.sin(a) * d, 10 + (i % 4), 5000 + i); }
    crates(new Batch(), 0, 0, 0);
    const cb = new Batch(); crates(cb, 5.1, -3.4, 6, 0.1); cb.build(this.crateGrp); R.add(this.crateGrp);
    plinth(R, b, ARMS[0], ARMS[2], (g) => fxShield(new Pen(g)));
    b.build(R);
    this.water = dam(R, DAM[0], DAM[2], DAM_R);
    this.fan = windmill(R, MILL[0], MILL[2]);
    // wheat cards: dense near the action, none on the road / at the trampled patches / under the plinth
    const keep = (x: number, z: number) => z < -5.25 && Math.hypot(x - NEST[0], z - NEST[2] - 0.4) > 2.6 && Math.hypot(x - ARMS[0], z - ARMS[2]) > 3.0;
    wheatField(R, [[-46, 70, -85, -5.2, 0.5], [70, 130, -18, -5.2, 0.55], [-70, -46, -30, -5.2, 0.6], [-46, 70, -125, -85, 0.8]], keep);
    // ---- fence: posts + three wires per gap (instanced, posed per frame for the collapse) ----
    const postM = lam("fencePost", () => ({ color: "#8a6a4a" })), wireM = lam("fenceWire", () => ({ color: "#5c5a58" }));
    this.posts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.11, 1.25, 0.11).translate(0, 0.625, 0), postM, POSTS.length);
    this.wires = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.018, 0.018).translate(0.5, 0, 0), wireM, (POSTS.length - 1) * 3);
    for (const m of [this.posts, this.wires]) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; R.add(m); }
    // ---- guns, truck ----
    this.nestGun = lewisGun(true); this.nestGun.position.set(NEST[0], 0.55, NEST[2] - 0.2); this.nestGun.rotation.y = Math.PI / 2; R.add(this.nestGun);
    this.damGun = lewisGun(false); this.damGun.position.set(HIDE[0] + 2.15, bankY(HIDE[0] + 2.15, HIDE[2]) + 0.12, HIDE[2]); this.damGun.rotation.z = 0.04; R.add(this.damGun);
    for (const [x, z] of [[3.2, -3.75], [4.45, -3.8]]) { const g = lewisGun(true); g.position.set(x, 0.55, z); g.rotation.y = Math.PI / 2 + 0.25; this.lineGuns.push(g); R.add(g); }
    this.truck = truck(); R.add(this.truck.root);
    this.truckGun = lewisGun(true); this.truckGun.position.set(-1.6, 0.9 + 0.55, 0); this.truck.body.add(this.truckGun);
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
    cam.fov = c.fov; cam.near = 0.15; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- light rig ----
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 110);
    if (s.light === "golden") Rr = Math.max(Rr, 30);
    if (id === 7 || id === 8 || id === 4 || id === 3 || id === 18) Rr = Math.max(Rr, 70);
    this.sun.position.copy(focus).addScaledVector(sunDir, 240); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 520; sc.updateProjectionMatrix();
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
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    const showSun = s.light === "golden";
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.7)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.3);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i]; m.lookAt(cam.position.x, m.position.y, cam.position.z);
      (m.material as THREE.MeshBasicMaterial).map = this.cloudMaps[s.light][i % 4];
    }
    untone(s.light === "golden" ? "#8a7fa6" : "#3f86b5", (this.water.material as THREE.MeshBasicMaterial).color);
    // ---- moving scenery ----
    this.fan.rotation.z = -t * 2.4;
    this.poseFence(id, t);
    this.nestGun.visible = id <= 2 || id === 7;
    this.nestGun.rotation.z = id === 2 ? -0.25 : id === 7 ? 0.04 * Math.sin(t * 40) * (t > 26.2 && t < 27.3 ? 1 : 0) : 0;
    this.damGun.visible = id === 8 || id === 9;
    if (id === 9) this.damGun.rotation.z = 0.04 + (t > 33.83 && t < 34.3 ? 0.03 * Math.sin(t * 60) : 0) + (t > 34.56 ? -0.08 * Math.min(1, (t - 34.56) * 6) : 0);
    for (const g of this.lineGuns) g.visible = id === 6 && t > 21.1;
    this.crateGrp.visible = id === 6 && t > 21.1;
    const tr = truckAt(id, t), T = this.truck;
    T.root.visible = tr.on;
    if (tr.on) {
      T.root.position.set(tr.x, 0, tr.z); T.root.rotation.y = tr.yaw;
      T.body.position.y = tr.bounce; T.body.rotation.z = tr.pitch; T.body.rotation.x = tr.roll;
      for (const w of T.wheels) w.rotation.z = -tr.x / 0.45 * (tr.yaw ? -1 : 1);
      this.truckGun.visible = tr.gun;
      this.truckGun.rotation.z = id === 11 ? 0.25 * Math.sin(t * 9) + 0.1 : 0.06;
      this.truckGun.rotation.y = id === 11 ? 0.4 * Math.sin(t * 5.3) - 0.5 : id === 10 ? -0.9 : -0.35;
    }
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, { pos: cam.position, right, sun: sunDir });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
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
    for (const p of st.fx) {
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

  private poseFence(id: number, t: number) {
    const q = new THREE.Quaternion(), one = V(1, 1, 1), pos = V(0, 0, 0), ax = V(1, 0, 0);
    const tops: THREE.Vector3[][] = [[], [], []];
    POSTS.forEach((x, k) => {
      const fall = id === 4 ? fenceFall(t, x) : id >= 5 && x >= -9 && x <= 1 ? 1 : 0;
      const a = fall * 1.35 + (fall > 0.99 ? 0.05 * Math.sin(x * 3) : 0);
      q.setFromAxisAngle(ax, a);
      this.posts.setMatrixAt(k, this.m4.compose(pos.set(x, 0, FENCE_Z), q, one));
      for (let j = 0; j < 3; j++) { const h = 0.35 + j * 0.38; tops[j].push(V(x, h * Math.cos(a), FENCE_Z + h * Math.sin(a))); }
    });
    this.posts.instanceMatrix.needsUpdate = true;
    let n = 0;
    const dir = V(0, 0, 0), qq = new THREE.Quaternion(), xa = V(1, 0, 0), sc = V(1, 1, 1);
    for (let j = 0; j < 3; j++) for (let k = 0; k < POSTS.length - 1; k++) {
      const a = tops[j][k], b2 = tops[j][k + 1];
      dir.copy(b2).sub(a); const len = dir.length(); dir.normalize();
      qq.setFromUnitVectors(xa, dir);
      this.wires.setMatrixAt(n++, this.m4.compose(a, qq, sc.set(len, 1, 1)));
    }
    this.wires.instanceMatrix.needsUpdate = true;
  }
}
export type { V3 };
