// True story / legend: Isla de las Muñecas (Xochimilco, Mexico City). Julián Santana Barrera and his dolls.
import { boot, THREE, clamp, lerp, ss, rng, kick, track, lookKeys, canvasTex, glow, std, box as _box, person, walkPose } from '../shorts-lib/engine.js';

boot({
  title: 'The island of <span class="red">dolls</span>',
  endHTML: `<div class="tag">TRUE STORY</div>
    <div class="q">Would <span class="red">you</span> spend one night there?</div>
    <div class="vote"><div><b>&#10084;&#65039;</b>YES</div><div><b>&#128172;</b>NEVER</div></div>
    <div class="fact">Isla de las Muñecas is real and lies in the canals of Xochimilco, Mexico City. Visitors still bring new dolls today.</div>
    <div class="follow">Follow for more true stories</div>`,
  exposure: 1.2,
  build(ctx) {
    const { scene, camera, ui, s, e, END } = ctx;
    const box = (w, h, d, m, x, y, z, p) => _box(w, h, d, m, x, y, z, p ?? scene);
    const NIGHT = new THREE.Color('#06080c'), DAY = new THREE.Color('#8a9690'), DUSK = new THREE.Color('#5a4a48');
    scene.background = DAY.clone(); scene.fog = new THREE.Fog(DAY.clone(), 6, 45);
    const hemi = new THREE.HemisphereLight('#c8d0c8', '#3a3a28', 1.0); scene.add(hemi);
    const sun = new THREE.DirectionalLight('#fff0d8', 1.2); sun.position.set(10, 20, 8); scene.add(sun);
    const fill = new THREE.PointLight('#d8e0e8', 0.7, 6, 1.4); camera.add(fill); scene.add(camera);
    const r = rng(1950);

    // water with scrolling ripples
    const rip = canvasTex(256, 256, (g, w) => { g.fillStyle = '#3a4a34'; g.fillRect(0, 0, w, w); for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? '120,140,110' : '20,30,20'},.35)`; g.lineWidth = 1 + r() * 2;
      g.beginPath(); const x = r() * w, y = r() * w; g.ellipse(x, y, 10 + r() * 30, 2 + r() * 3, 0, 0, Math.PI * 2); g.stroke(); } }, [30, 30]);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshStandardMaterial({ map: rip, roughness: 0.25, metalness: 0.35 })); water.rotation.x = -Math.PI / 2; scene.add(water);
    // island + far banks
    const isl = new THREE.Mesh(new THREE.CylinderGeometry(9, 9.4, 0.7, 40), std('#3a3a22')); isl.position.y = 0.05; scene.add(isl);
    for (let i = 0; i < 30; i++) { const a = r() * Math.PI * 2, d = 26 + r() * 20; const tr = new THREE.Group(); box(0.4, 5, 0.4, '#3a2a1a', 0, 2.5, 0, tr);
      const cr = new THREE.Mesh(new THREE.SphereGeometry(2 + r() * 1.5, 8, 6), std('#2a3a22')); cr.position.y = 5.5; tr.add(cr); tr.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); scene.add(tr); }
    for (let i = 0; i < 160; i++) { const a = r() * Math.PI * 2, d = 8.6 + r() * 0.6; const reed = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.8 + r() * 0.6, 0.04), std('#5a6a3a')); reed.position.set(Math.cos(a) * d, 0.5, Math.sin(a) * d); reed.rotation.z = (r() - 0.5) * 0.4; scene.add(reed); }
    // trees on the island (branches carry the dolls)
    const trees = [[-2, 6.2], [3, 4.5], [-5, 1], [5, -2], [-3, -4], [1, -6], [-6.5, -2.5], [6.2, 2.4], [0, 1.5]].map(([x, z], i) => { const g = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.32, 4.2, 8), std('#4a3a2a')); trunk.position.y = 2.1; g.add(trunk);
      for (let k = 0; k < 4; k++) { const br = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 1.8, 6), std('#4a3a2a')); br.position.set(Math.cos(k * 1.6 + i) * 0.7, 2.6 + k * 0.35, Math.sin(k * 1.6 + i) * 0.7); br.rotation.set(Math.sin(k * 1.6 + i) * 1.1, 0, -Math.cos(k * 1.6 + i) * 1.1); g.add(br); }
      const cr = new THREE.Mesh(new THREE.SphereGeometry(1.9, 9, 7), std('#33472a')); cr.position.y = 4.6; cr.scale.y = 0.7; g.add(cr);
      g.position.set(x, 0.4, z); scene.add(g); return { x, z }; });
    // shack
    const shack = new THREE.Group(); box(2.6, 2.1, 2.2, '#6a5a44', 0, 1.05, 0, shack); box(3.0, 0.08, 2.6, '#7a7a78', 0, 2.2, 0, shack).rotation.x = 0.12; box(0.8, 1.6, 0.05, '#2a1e14', 0.4, 0.8, 1.11, shack);
    shack.position.set(2.5, 0.4, -1.6); scene.add(shack);
    for (let z = -7; z <= 7; z += 1.4) box(0.1, 1.1, 0.1, '#5a4a36', -7.6 + Math.abs(z) * 0.15, 0.95, z);
    // Julián
    const julian = person({ shirt: '#d8d2c4', pants: '#4a4a52', skin: '#a87a5a', hair: '#cfcfcf', hat: true, h: 1.0 }); scene.add(julian);
    const canoe = new THREE.Group(); box(0.8, 0.3, 3.2, '#5a3a22', 0, 0.1, 0, canoe); box(0.6, 0.05, 2.9, '#3a2416', 0, 0.22, 0, canoe); scene.add(canoe);
    const hatFloat = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.03, 20), std('#0b0b0d')); scene.add(hatFloat);
    const ribbon = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.06), new THREE.MeshStandardMaterial({ color: '#c02a4a', side: THREE.DoubleSide })); ribbon.rotation.x = -Math.PI / 2; scene.add(ribbon);
    // trajinera (tourist boat)
    const boat = new THREE.Group(); box(2.4, 0.5, 8, '#2a6a3a', 0, 0.2, 0, boat); box(2.6, 0.1, 8.2, '#c83a2a', 0, 2.3, 0, boat);
    const arch = textPlane2('LUPITA'); arch.position.set(0, 2.0, 4.1); boat.add(arch);
    [[-1.1, 3.8], [1.1, 3.8], [-1.1, -3.8], [1.1, -3.8]].forEach(([x, z]) => box(0.1, 2.1, 0.1, '#e8c840', x, 1.25, z, boat)); scene.add(boat);
    function textPlane2(txt) { const t = canvasTex(512, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); ['#e83a3a', '#f0c020', '#30a050', '#3060d0', '#c040a0'].forEach((c, i) => gr.addColorStop(i / 4, c));
      g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = 'bold 80px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4); });
      return new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), new THREE.MeshStandardMaterial({ map: t })); }

    // ---------- dolls (instanced) ----------
    const faceT = (v) => canvasTex(128, 128, (g, w) => { g.fillStyle = ['#e8d8c8', '#d8c8b0', '#c8c0b0', '#e0d0c0'][v]; g.fillRect(0, 0, w, w);
      g.fillStyle = 'rgba(80,60,40,.35)'; for (let i = 0; i < 30; i++) g.fillRect(Math.random() * w, Math.random() * w, 3 + Math.random() * 10, 3 + Math.random() * 10);
      const eye = (x, kind) => { if (kind === 'hole') { g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, 52, 13, 15, 0, 0, Math.PI * 2); g.fill(); }
        else if (kind === 'glass') { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, 52, 12, 10, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#3a6ac0'; g.beginPath(); g.arc(x, 52, 6, 0, Math.PI * 2); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(x, 52, 3, 0, Math.PI * 2); g.fill(); } };
      const kinds = [['glass', 'hole'], ['hole', 'hole'], ['glass', 'glass'], ['hole', 'glass']][v]; eye(40, kinds[0]); eye(88, kinds[1]);
      g.fillStyle = '#7a2a2a'; g.fillRect(52, 92, 24, 6); g.strokeStyle = 'rgba(30,20,10,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(70, 0); g.lineTo(60, 40); g.lineTo(76, 70); g.stroke();
      g.fillStyle = ['#3a2a1a', '#c8a050', '#1a1a1a', '#6a3a1a'][v]; g.fillRect(0, 0, w, 16); });
    const NV = 4, PER = 90, N = NV * PER;
    const headGeo = new THREE.BoxGeometry(0.16, 0.16, 0.15), sideM = new THREE.MeshStandardMaterial({ color: '#c8b8a0', roughness: 0.9 });
    const heads = [...Array(NV)].map((_, v) => { const mats = [sideM, sideM, new THREE.MeshStandardMaterial({ color: '#3a2a1a' }), sideM, new THREE.MeshStandardMaterial({ map: faceT(v), roughness: 0.85 }), sideM];
      const m = new THREE.InstancedMesh(headGeo, mats, PER); m.frustumCulled = false; scene.add(m); return m; });
    const bodies = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 0.18, 0.09), new THREE.MeshStandardMaterial({ roughness: 0.95 }), N); bodies.frustumCulled = false; scene.add(bodies);
    const legs = new THREE.InstancedMesh(new THREE.BoxGeometry(0.045, 0.14, 0.05), new THREE.MeshStandardMaterial({ color: '#d8c8b8', roughness: 0.9 }), N * 2); legs.frustumCulled = false; scene.add(legs);
    const strGeo = new THREE.BufferGeometry(); strGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 6), 3));
    const strings = new THREE.LineSegments(strGeo, new THREE.LineBasicMaterial({ color: '#2a2a22' })); strings.frustumCulled = false; scene.add(strings);
    // positions: the first one hangs on the tree by the water, then trees, fences, the shack
    const D = []; const col = new THREE.Color();
    for (let i = 0; i < N; i++) { let x, y, z; if (i === 0) { x = -1.6; y = 2.1; z = 6.9; }
      else { const p = r(); if (p < 0.7) { const t = trees[Math.floor(r() * trees.length)], a = r() * Math.PI * 2, d = 0.35 + r() * 1.3; x = t.x + Math.cos(a) * d; z = t.z + Math.sin(a) * d; y = 1.0 + r() * 2.6; }
        else if (p < 0.88) { z = -7 + r() * 14; x = -7.6 + Math.abs(z) * 0.15 + 0.08; y = 1.3 + r() * 0.15; }
        else { x = 2.5 + (r() - 0.5) * 2.4; z = -1.6 + 1.13; y = 1.0 + r() * 1.3; } }
      D.push({ x, y: y + 0.4, z, ry: r() * Math.PI * 2, tilt: (r() - 0.5) * 0.8, v: i % NV, legs: r() < 0.55 ? 2 : r() < 0.5 ? 1 : 0, sway: r() * 6, string: y > 1.8 && r() < 0.8 });
      col.setHSL(r(), 0.35, 0.3 + r() * 0.25); bodies.setColorAt(i, col); }
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), eu = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), pos = new THREE.Vector3(), hide = new THREE.Matrix4().makeScale(0, 0, 0);
    const vCount = [0, 0, 0, 0];
    function placeDolls(t, count, watch) {
      vCount.fill(0); const sa = strGeo.attributes.position.array;
      for (let i = 0; i < N; i++) { const d = D[i], vi = vCount[d.v]++; const shown = i < count;
        if (!shown) { heads[d.v].setMatrixAt(vi, hide); bodies.setMatrixAt(i, hide); legs.setMatrixAt(i * 2, hide); legs.setMatrixAt(i * 2 + 1, hide); sa.fill(0, i * 6, i * 6 + 6); continue; }
        const sw = 0.06 * Math.sin(t * 0.8 + d.sway); let ry = d.ry;
        if (watch > 0) { const a = Math.atan2(camera.position.x - d.x, camera.position.z - d.z); ry = lerp(d.ry, a, watch); }
        eu.set(d.tilt * 0.3 + sw, ry, d.tilt + sw); q.setFromEuler(eu);
        pos.set(d.x, d.y, d.z); m4.compose(pos, q, one); heads[d.v].setMatrixAt(vi, m4);
        pos.set(d.x + Math.sin(d.tilt) * 0.17, d.y - 0.17, d.z); m4.compose(pos, q, one); bodies.setMatrixAt(i, m4);
        for (let k = 0; k < 2; k++) { if (k < d.legs) { pos.set(d.x + (k ? 0.04 : -0.04) + Math.sin(d.tilt) * 0.3, d.y - 0.33, d.z); m4.compose(pos, q, one); legs.setMatrixAt(i * 2 + k, m4); } else legs.setMatrixAt(i * 2 + k, hide); }
        if (d.string) { sa.set([d.x, d.y + 0.08, d.z, d.x, d.y + 0.5, d.z], i * 6); } else sa.fill(0, i * 6, i * 6 + 6);
      }
      heads.forEach(h => h.instanceMatrix.needsUpdate = true); bodies.instanceMatrix.needsUpdate = true; legs.instanceMatrix.needsUpdate = true; strGeo.attributes.position.needsUpdate = true;
    }
    const floatDoll = new THREE.Group(); box(0.16, 0.16, 0.15, sideM, 0, 0.08, 0, floatDoll); const fd = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.16), new THREE.MeshStandardMaterial({ map: faceT(2) })); fd.rotation.x = -Math.PI / 2; fd.position.y = 0.161; floatDoll.add(fd);
    box(0.14, 0.09, 0.18, '#c84a6a', 0, 0.04, 0.17, floatDoll); scene.add(floatDoll);
    const eyeGlows = []; for (let i = 0; i < 30; i++) { const d = D[Math.floor(i * N / 30)]; const g = glow('#ff3a2a', 0.18, 0.18, 0); g.position.set(d.x, d.y + 0.02, d.z); scene.add(g); eyeGlows.push(g); }
    const lantern = new THREE.PointLight('#ffb060', 0, 7, 1.4); scene.add(lantern); const lanternG = glow('#ffb060', 0.6, 0.6, 0); scene.add(lanternG);

    // ---------- day / night ----------
    const SPOT = new THREE.Vector3(-1.8, 0, 10.2);            // where the girl was found, and Julián
    const light = (t) => {                                     // 1 = day, 0 = night
      if (t < s(1)) return 0.08; if (t < s(6)) return 0.8; if (t < s(7)) return 0.05;
      if (t < s(8)) return 0.75; if (t < s(9)) return 0.4 + 0.4 * Math.sin((t - s(8)) * 4); if (t < s(10)) return 0.7;
      if (t < s(12)) return 0.35; if (t < s(13)) return 0.75; return 0.06; };
    const CAM = lookKeys([
      [0, -4.2, 2.3, 13.5, -2, 2.2, 6.4, 44], [e(0), -3.6, 2.3, 12.2, -1.7, 2.3, 6.8, 34],                                   // hook: dolls in the dark
      [s(1), 22, 4.0, 22, 0, 1.5, 0, 46], [e(1), 18, 3.5, 18, 0, 1.5, 0, 42],                                                // canals
      [s(2), 6.5, 1.8, 5.5, 2.5, 1.4, -0.5, 48], [e(2), 5.8, 1.7, 4.6, 2.4, 1.5, -0.6, 42],                                   // Julián at his shack
      [s(3), -4.5, 1.6, 12.5, -1.8, 0.3, 9.8, 46], [e(3), -4.0, 1.5, 12.0, -1.8, 0.3, 9.6, 40],                               // the canal spot
      [s(4), -2.0, 1.3, 13.2, -1.9, 0.1, 10.4, 40], [e(4), -2.0, 1.2, 12.6, -1.8, 0.1, 10.3, 34],                              // a doll floats by
      [s(5), 2.0, 1.9, 11.2, -1.4, 1.9, 6.9, 40], [e(5), 1.5, 2.0, 10.4, -1.5, 2.1, 6.9, 32],                                   // the first doll
      [s(6), -6.5, 1.6, 4, 1, 1.6, -2, 56], [e(6), -5.5, 1.6, 2.5, 1, 1.5, -3, 50],                                           // night, footsteps
      [s(7), 7, 2.4, 6, 0, 2, 0, 52], [e(7), 6.5, 2.3, 4.5, -1, 2, 0, 48],                                                    // another, another
      [s(8), 0, 9, 18, 0, 1, 0, 44], [s(8) + 2.2, 15, 8, 6, 0, 1, 0, 46], [e(8), 14, 6, -10, 0, 1.5, 0, 46],                   // fifty years (orbit)
      [s(9), -5.0, 1.8, -1.0, -7.4, 1.4, -0.4, 36], [s(9) + 2.4, 0.4, 2.0, 2.6, -0.4, 2.0, 1.4, 34], [e(9), 0.2, 2.0, 2.4, -0.4, 2.1, 1.3, 30], // close-ups
      [s(10), -5, 1.4, 16, -1.8, 0.4, 10.2, 46], [e(10), -4.6, 1.4, 15.2, -1.8, 0.4, 10.2, 40],                               // fishing
      [s(11), -1.0, 5.5, 15.5, -1.8, 0.1, 10.4, 44], [e(11), -1.2, 4.8, 14.6, -1.8, 0.1, 10.4, 38],                           // drowned: empty canoe, hat
      [s(12), 12, 1.8, 13, -1, 1.8, 3, 50], [e(12), 9, 1.8, 13, -1.5, 1.8, 3, 46],                                            // a boat passes, the dolls watch
      [s(13), -1.6, 2.1, 11.5, -1.6, 2.0, 6.9, 40], [END, -1.6, 2.2, 9.6, -1.6, 2.4, 6.9, 26],                                // one night?
    ]);

    return (t) => {
      let [x, y, z, yaw, pitch, fov] = track(CAM, t);
      pitch += 0.004 * Math.sin(t * 1.3); yaw += 0.004 * Math.sin(t * 0.9);
      const boating = t > s(12) && t < s(13) ? 1 : 0; y += boating * 0.03 * Math.sin(t * 1.5);
      const roll = kick(t, s(5), 0.015) + kick(t, s(11), 0.02) + kick(t, END - 1.0, 0.02) + boating * 0.01 * Math.sin(t * 1.2);
      camera.position.set(x, y, z); camera.rotation.set(pitch, yaw, roll, 'YXZ'); camera.fov = fov; camera.updateProjectionMatrix();

      // light
      const L = light(t); const bg = L < 0.5 ? NIGHT.clone().lerp(DUSK, L * 2) : DUSK.clone().lerp(DAY, (L - 0.5) * 2);
      scene.background.copy(bg); scene.fog.color.copy(bg); scene.fog.far = lerp(22, 45, L); hemi.intensity = lerp(0.35, 1.0, L); sun.intensity = lerp(0.05, 1.2, L);
      rip.offset.set(t * 0.004, t * 0.002);

      // dolls
      let count = 0; if (t < s(1)) count = N; else if (t < s(5)) count = 0; else if (t < s(7)) count = 1;
      else if (t < s(8)) count = 1 + Math.floor(ss(s(7), e(7), t) * 24); else if (t < e(8)) count = 25 + Math.floor(ss(s(8), e(8), t) * (N - 25)); else count = N;
      if (t > s(4) + 0.4 && t < s(5)) count = 0;
      const watch = t > s(12) + 1.0 && t < s(13) ? ss(s(12) + 1.0, s(12) + 3.0, t) : t > s(13) ? 1 : t < s(1) ? 0.6 : 0;
      placeDolls(t, count, watch);
      eyeGlows.forEach((g, i) => g.material.opacity = (t > s(13) + 1 || t < s(1) * 0.3) ? 0.6 * (0.6 + 0.4 * Math.sin(t * 3 + i)) * (Math.sin(t * 0.7 + i * 2.1) > -0.3 ? 1 : 0) : 0);
      // floating doll / ribbon / boat / canoe
      floatDoll.visible = t > s(4) - 0.2 && t < s(5); floatDoll.position.set(lerp(-4.5, SPOT.x, ss(s(4) - 0.2, e(4), t)), 0.02 + 0.01 * Math.sin(t * 2), SPOT.z + 0.2); floatDoll.rotation.y = t * 0.1;
      ribbon.visible = t > s(3) && t < s(4) - 0.3; ribbon.position.set(SPOT.x + 0.3, 0.02, SPOT.z); ribbon.rotation.z = t * 0.2;
      boat.visible = t > s(1) && t < s(2) || boating; boat.position.set(boating ? lerp(16, 0, (t - s(12)) / (s(13) - s(12))) : 14, 0, boating ? 14 : lerp(30, 16, (t - s(1)) / (s(2) - s(1)))); boat.rotation.y = boating ? Math.PI / 2 : 0;
      canoe.visible = t > s(10) - 0.2 && t < s(12); canoe.position.set(SPOT.x + (t < s(11) ? 0.6 : 0.2), 0.05, SPOT.z + (t < s(11) ? 1.2 : 0.4)); canoe.rotation.y = 0.3 + (t > s(11) ? 0.5 + 0.05 * Math.sin(t) : 0);
      hatFloat.visible = t > s(11) && t < s(12); hatFloat.position.set(SPOT.x - 0.6, 0.02, SPOT.z - 0.3);
      // Julián
      const jVis = (t > s(2) && t < s(4) + 0.4) || (t > s(5) - 0.2 && t < s(6)) || (t > s(7) && t < s(8)) || (t > s(10) - 0.2 && t < s(11));
      julian.visible = jVis; walkPose(julian, 0, 0); julian.userData.armR.rotation.x = 0;
      if (t < s(3)) { julian.position.set(3.0, 0.4, 0.2); julian.rotation.y = 0.9; }
      else if (t < s(5)) { julian.position.set(-1.9, 0.4, 8.4); julian.rotation.y = 0; julian.userData.head.rotation.x = 0.5; }
      else if (t < s(6)) { julian.position.set(-0.7, 0.4, 7.2); julian.rotation.y = -Math.PI / 2; julian.userData.armR.rotation.x = -2.4; julian.userData.head.rotation.x = -0.2; }
      else if (t < s(8)) { const k = (t - s(7)) / (e(7) - s(7)); julian.position.set(lerp(4, -4, k), 0.4, lerp(3, -2, k)); julian.rotation.y = -2.2; walkPose(julian, t * 5, 1); julian.userData.head.rotation.x = 0; }
      else { julian.position.set(canoe.position.x, 0.25, canoe.position.z); julian.rotation.y = canoe.rotation.y; julian.userData.legL.rotation.x = julian.userData.legR.rotation.x = -Math.PI / 2; julian.position.y = -0.2; }
      julian.scale.setScalar(t > s(7) ? 0.97 : 1);
      // the night: a lantern moving between the trees
      const lt = t > s(6) && t < s(7); lantern.intensity = lt ? 3 : 0; lanternG.material.opacity = lt ? 0.8 : 0; lantern.position.set(lerp(-3, 2, (t - s(6)) / 4), 1.3, lerp(-1, -3, (t - s(6)) / 4)); lanternG.position.copy(lantern.position);

      // HUD
      if (t < s(1)) { ui.label('DOLLS ON THE ISLAND'); ui.counter('1000+', 'red'); }
      else if (t < s(5)) { ui.label('XOCHIMILCO'); ui.counter('1950s'); }
      else if (t < s(8)) { ui.label('DOLLS'); ui.counter(String(count), count > 1 ? 'red' : ''); }
      else if (t < s(10)) { const yrs = Math.round(lerp(1, 50, ss(s(8), e(8), t))); ui.label('YEARS'); ui.counter(String(yrs), yrs >= 50 ? 'red' : ''); }
      else if (t < s(12)) { ui.label('JULIÁN'); ui.counter(t < s(11) ? '2001' : 'DROWNED', 'red'); }
      else { ui.label('STILL WATCHING'); ui.counter('1000+', 'red'); }
      ui.pop(1 + 0.35 * [s(1), s(5), s(8), e(8), s(11), s(12) + 2].reduce((m, c) => Math.max(m, t >= c ? Math.exp(-(t - c) * 6) : 0), 0));
      ui.set('redflash', Math.max(t >= e(0) - 0.4 ? 0.3 * Math.exp(-(t - (e(0) - 0.4)) * 4) : 0, t >= s(11) ? 0.35 * Math.exp(-(t - s(11)) * 3) : 0, t >= s(12) + 2.5 ? 0.3 * Math.exp(-(t - (s(12) + 2.5)) * 3) : 0));
      ui.set('flash', Math.max(...[s(1), s(8), s(10)].map(c => t >= c && t < c + 0.25 ? 0.45 * (1 - (t - c) / 0.25) : 0)));
    };
  },
  sfx(S, { s, e, END }) {
    // water lapping, birds by day, insects by night
    S.noise(0, END, { brown: true, freq: 260, gain: 0.25, attack: 1, release: 0.5 });
    for (let t = 0.4; t < END; t += 1.1 + S.r()) S.noise(t, t + 0.4, { type: 'bandpass', freq: 600 + S.r() * 300, q: 1.5, gain: 0.05, attack: 0.15, release: 0.2 });
    for (let t = s(1); t < s(6); t += 1.6 + S.r() * 1.5) S.tone(t, 0.12, 2600 + S.r() * 800, 3200, { gain: 0.015 });
    // hook: wind chimes / creaking ropes and a broken music box
    S.creak(0.4, 1.4, 0.1, 260); S.bells(0.3, [659.3, 0, 622.3, 0, 587.3], 0.45, 0.04); S.whisper(1, 2, 0.1); S.hit(e(0) - 0.4, 0.55);
    S.pad([49, 73.4, 77.8], s(3), s(5) + 1, 0.04, { type: 'sawtooth', lp: 300 }); S.hit(s(3) + 2.2, 0.4);
    S.bells(s(5) + 0.3, [784, 659.3, 523.3], 0.4, 0.04);
    // night: footsteps, whispers, a child's hum
    for (let t = s(6) + 0.4; t < e(6); t += 0.6) S.step(t, 'soft', 0.15); S.whisper(s(6) + 0.5, 1.6, 0.15); S.whisper(s(6) + 2.4, 1.4, 0.12);
    S.bells(s(6) + 1.2, [523.3, 0, 587.3, 523.3], 0.3, 0.025);
    for (let i = 0; i < 6; i++) S.creak(s(7) + 0.3 + i * 0.6, 0.4, 0.06, 300 + i * 20);
    S.riser(s(8), e(8), 0.12); S.pad([55, 82.4, 87.3], s(8), END, 0.04, { type: 'sawtooth', lp: 340 });
    S.hit(s(9), 0.35);
    S.noise(s(10), s(11), { type: 'bandpass', freq: 400, q: 1, gain: 0.08, attack: 0.3 });
    S.cut(s(11) - 0.05, s(11) + 1.2); S.hit(s(11), 0.65); S.heart(s(11) + 0.2, s(12), 60, 0.25);
    // tourist boat: a faint, cheerful band far away, then it fades as the dolls turn
    for (let t = s(12), i = 0; t < s(13); t += 0.3, i++) S.tone(t, 0.25, [392, 494, 587.3, 494][i % 4], [392, 494, 587.3, 494][i % 4], { type: 'square', gain: 0.012 * (1 - (t - s(12)) / (s(13) - s(12))), to: S.fx, send: 0.5 });
    S.whisper(s(12) + 1.5, 2, 0.12); S.riser(s(13), END, 0.15); S.hit(END, 0.75);
  },
});
