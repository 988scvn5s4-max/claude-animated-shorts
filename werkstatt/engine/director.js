// Poses the whole scene at time t (stateless) and picks the camera for the current line.
import * as THREE from 'three';
import { buildCharacter } from './cast.js';
import { buildCar } from './world.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const smooth = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const smoother = x => { x = clamp(x, 0, 1); return x * x * x * (x * (x * 6 - 15) + 10); };
const EASE = { inout: smoother, in: x => clamp(x, 0, 1) ** 2, out: x => 1 - (1 - clamp(x, 0, 1)) ** 2, lin: x => clamp(x, 0, 1) };
function hash(n) { const s = Math.sin(n * 91.7 + 17.3) * 43758.5453; return s - Math.floor(s); }
const LOUD = new Set(['shouting', 'angry', 'panicked', 'excited', 'crying']);

export class Director {
  constructor(scene, world, fx, tl) {
    this.scene = scene; this.W = world; this.fx = fx; this.tl = tl;
    this.chars = {}; this.cars = {};
    const S = tl.setup;
    for (const id of tl.cast) {
      const rig = buildCharacter(id, S[id]?.outfit);
      scene.add(rig.root); this.chars[id] = rig;
      rig.home = V(...S[id].pos); rig.faceId = S[id].face; rig.at = S[id].at;
      rig.root.add(rig.cig);
      rig.arms[0].userData.hand.add(rig.lighter); // left hand holds the lighter
    }
    for (const [k, v] of Object.entries(S)) {
      if (v.car) {
        const car = buildCar(v.car); car.position.set(...v.pos); car.rotation.y = v.rot || 0;
        scene.add(car); this.cars[k] = car; car.userData.home = V(...v.pos); car.userData.lift0 = v.lift || 0;
        if (tl.ep.startsWith('ep01')) { this.bonnetOpen = true; }
      }
    }
    if (S.ladder) { this.W.ladder.position.set(...S.ladder.pos); }
    this.lines = tl.lines;
    this.ev = tl.events;
    this.byType = t => this.ev.filter(e => e.type === t);
    this.idx = Object.fromEntries(tl.cast.map((c, i) => [c, i]));
  }

  lineAt(t) {
    let cur = this.lines[0];
    for (const l of this.lines) if (l.shot_start <= t) cur = l;
    return cur;
  }
  speakingAt(t) { return this.lines.find(l => t >= l.start && t <= l.end + 0.05); }

  // ------------------------------------------------------------ world state
  liftHeight(t) {
    let h = Object.values(this.cars)[0]?.userData.lift0 ?? 0;
    for (const e of this.ev) {
      if (e.type === 'lift' && t > e.t0) h = h + (e.to - h) * EASE[e.ease || 'inout']((t - e.t0) / (e.t1 - e.t0));
      if (e.type === 'lift_rel' && t > e.t0) h = h + e.by * EASE[e.ease || 'out']((t - e.t0) / (e.t1 - e.t0));
    }
    return h;
  }
  crash(t) { const e = this.ev.find(e => e.type === 'crash'); return e && t >= e.t ? { e, dt: t - e.t } : null; }

  carState(key, t) {
    const car = this.cars[key]; const home = car.userData.home;
    let pos = home.clone(), dist = 0;
    for (const e of this.ev) {
      if (e.type !== 'drive' || e.car !== key || t < e.t0) continue;
      const from = pos.clone(), to = V(...e.to);
      const k = EASE[e.ease || 'inout']((t - e.t0) / (e.t1 - e.t0));
      pos = from.clone().lerp(to, k); dist += from.distanceTo(to) * k;
    }
    let y = this.liftHeight(t) + 0.3;   // lift arms carry the sills ~0.3 above pad
    if (this.liftHeight(t) < 0.02) y = 0;
    const c = this.crash(t);
    let pitch = 0, bounce = 0;
    if (c) {
      const h0 = this.liftHeight(c.e.t) + 0.3, g = 9.81;
      const tf = Math.sqrt(2 * h0 / g);
      if (c.dt < tf) { y = h0 - 0.5 * g * c.dt * c.dt; pitch = c.dt / tf * 0.12; }
      else { const b = c.dt - tf; y = Math.max(0, 0.18 * Math.exp(-b * 4) * Math.abs(Math.sin(b * 11))); pitch = 0.12 * Math.exp(-b * 5) * Math.cos(b * 13); bounce = 1; }
    }
    return { pos: V(pos.x, y, pos.z), dist, pitch };
  }
  exhaustWorld(key, t) {
    const car = this.cars[key], s = this.carState(key, t);
    return car.userData.exhaust.clone().applyAxisAngle(V(0, 1, 0), car.rotation.y).add(s.pos);
  }

  // ------------------------------------------------------------ pose everything
  pose(t, fps) {
    const frame = Math.round(t * fps);
    const line = this.lineAt(t), speaking = this.speakingAt(t);
    this.fx.reset();

    // cars + lift
    const liftH = this.liftHeight(t);
    const crash = this.crash(t);
    const lift = this.W.lift;
    lift.userData.carriage.position.y = crash ? Math.max(0, liftH - crash.dt * 6) : liftH;
    if (crash) { // arms collapse
      lift.userData.carriage.rotation.z = clamp(crash.dt * 2, 0, 0.12);
    }
    for (const [k, car] of Object.entries(this.cars)) {
      const s = this.carState(k, t);
      car.position.copy(s.pos); car.rotation.x = -s.pitch;
      for (const w of car.userData.wheels) w.rotation.x = s.dist / 0.33;
      // bonnet open in the hall in ep1 until the lift comes down
      const bon = car.userData.body.getObjectByName('bonnet'), bay = car.userData.body.getObjectByName('bay');
      const open = this.bonnetOpen && t >= (this.lines[3]?.shot_start ?? 0) && t < (this.lines[4]?.shot_start ?? 0);
      bay.visible = open;
      if (open) { bon.rotation.x = -1.1; bon.position.set(0, 0.92 + 0.512, car.userData.L / 2 - 0.62 - 0.575 + 0.261); }
      else { bon.rotation.x = 0.08; bon.position.set(0, 0.92, car.userData.L / 2 - 0.62); }
      // oily windscreen from line 5 on (ep1)
      const sm = car.userData.body.getObjectByName('smear');
      sm.visible = this.tl.ep.startsWith('ep01') && t >= (this.lines[5]?.shot_start ?? 1e9);
      // roof flies off in the crash
      const roof = car.userData.roof;
      if (crash && k === 'corsa') {
        const h0 = this.liftHeight(crash.e.t) + 0.3, tf = Math.sqrt(2 * h0 / 9.81);
        const a = crash.dt - tf;
        if (a > 0) {
          const ta = Math.min(a, 1.15);
          roof.position.set(-ta * 2.2, Math.max(-1.45, ta * 4.2 - 4.9 * ta * ta * 1.0), -ta * 0.6);
          roof.rotation.set(ta * 3.1, ta * 1.3, ta * 2.2);
          if (a > 1.15) roof.rotation.set(Math.PI * 0.98, 0.4, 0.2);
        } else { roof.position.set(0, 0, 0); roof.rotation.set(0, 0, 0); }
      } else { roof.position.set(0, 0, 0); roof.rotation.set(0, 0, 0); }
    }
    // gate dent after the bang
    const bang = this.ev.find(e => e.type === 'bang');
    if (bang && t >= bang.t) {
      const a = t - bang.t; const k = 0.22 + 0.08 * Math.exp(-a * 6) * Math.cos(a * 30);
      this.W.gateL.rotation.y = -k; this.W.gateR.rotation.y = k;
      const car = this.cars[bang.car];
      const front = car.position.clone().add(V(0, 1.0, car.userData.L / 2 - 0.4));
      this.fx.steamAt(front, t, bang.t);
    } else if (this.W.gateL) { this.W.gateL.rotation.y = 0; this.W.gateR.rotation.y = 0; }
    // ladder
    const lad = this.ev.find(e => e.type === 'ladder');
    this.W.ladder.visible = !!(lad && t >= lad.t) && !crash;
    // button press glow
    const btn = this.ev.find(e => e.type === 'button');
    lift.userData.red.material.emissiveIntensity = btn && t > btn.t && t < btn.t + 0.5 ? 2.5 : 0.4;

    // characters
    const yawTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
    for (const [id, c] of Object.entries(this.chars)) {
      const root = c.root;
      // visibility
      let visible = !this.tl.setup[id].hidden;
      for (const e of this.ev) if (e.type === 'show' && e.who === id && t >= e.t) visible = true;
      root.visible = visible;
      // position
      let pos = c.home.clone(), walking = 0, walkPhase = 0;
      for (const e of this.ev) {
        if (e.type === 'walk' && e.who === id && t >= e.t0) {
          const k = clamp((t - e.t0) / (e.t1 - e.t0), 0, 1);
          pos = V(...e.from).lerp(V(...e.to), smooth(k));
          if (k < 1) { walking = 1; walkPhase = (t - e.t0) * 7.5; }
        }
      }
      const inCar = this.ev.filter(e => e.type === 'in_car' && e.who === id && t >= e.t).pop();
      let scale = 1;
      c.legs.forEach(l => l.visible = !c.bride);
      if (inCar) {
        const car = this.cars[inCar.car];
        const seat = car.userData.seat.clone().applyAxisAngle(V(0, 1, 0), car.rotation.y);
        scale = 0.74;
        pos = car.position.clone().add(seat); pos.y += -c.legLen * scale + 0.02;
        c.legs.forEach(l => l.visible = false);
      }
      root.position.copy(pos); root.scale.setScalar(scale); c.posAt = pos.clone();
      // facing
      const faceTarget = this.chars[c.faceId]?.root.position || V(0, 0, 0);
      let yaw;
      if (inCar) yaw = this.cars[inCar.car].rotation.y;
      else if (walking) yaw = yawTo(V(...this.ev.find(e => e.type === 'walk' && e.who === id).from), pos);
      else {
        const cur = this.convYaw(id, line, pos, yawTo(pos, faceTarget));
        const prevL = this.lines[line.i - 1];
        const prev = prevL ? this.convYaw(id, prevL, pos, yawTo(pos, faceTarget)) : cur;
        let d = cur - prev; d = Math.atan2(Math.sin(d), Math.cos(d));
        yaw = prev + d * smoother((t - line.shot_start) / 0.35);
      }
      if (c.at === 'office') yaw = yawTo(pos, V(-1.6, 0, 2.6));
      root.rotation.y = yaw;
      // look at the speaker (head yaw), speaker looks at addressee
      let lookTarget = null;
      if (speaking && speaking.who !== id && this.chars[speaking.who]?.root.visible) lookTarget = this.chars[speaking.who].root.position;
      else if (speaking && speaking.who === id) {
        const adr = this.addressee(speaking); if (adr) lookTarget = this.chars[adr].root.position;
      }
      let hy = 0;
      if (lookTarget) { hy = yawTo(pos, lookTarget) - yaw; hy = Math.atan2(Math.sin(hy), Math.cos(hy)); hy = clamp(hy, -1.0, 1.0); }
      if (inCar) hy = -0.5;  // drivers turn towards the passenger-side camera
      c.headPivot.rotation.y = hy * 0.85;

      // talking
      const isTalking = speaking && speaking.who === id;
      let open = 0, mood = isTalking ? speaking.mood : 'casual';
      if (isTalking) {
        const f = Math.floor((t - speaking.start) * fps);
        const e = speaking.env; const v = (e[f] ?? 0) * 0.6 + (e[f - 1] ?? 0) * 0.25 + (e[f + 1] ?? 0) * 0.15;
        open = clamp((v - 0.12) * 1.25, 0, 1);
      }
      const m = c.mouth;
      m.cavity.scale.set(1.25 - open * 0.25, 0.22 + open * 1.0, 0.45);
      m.lower.position.y = -0.012 - open * 0.045; m.upper.position.y = 0.012 + open * 0.008;
      // head bob while talking
      const bob = isTalking ? open * 0.06 + Math.sin(t * 9) * 0.015 * open : 0;
      c.headPivot.rotation.x = -bob + (walking ? Math.sin(walkPhase * 2) * 0.03 : 0);
      c.headPivot.rotation.z = isTalking ? Math.sin(t * 3.1 + this.idx[id]) * 0.05 : Math.sin(t * 0.7 + this.idx[id] * 2) * 0.02;

      // blinks
      const bp = 2.6 + hash(this.idx[id] + 1) * 1.2;
      const bt = (t + hash(this.idx[id] * 3) * 5) % bp;
      let lid = bt < 0.13 ? 1.55 : -0.25;
      if (mood === 'dry' || mood === 'tired' || mood === 'sighs') lid = Math.max(lid, 0.45);
      c.lids.forEach(l => l.rotation.x = lid);
      // pupils look a bit towards target
      c.eyes.forEach(e => e.pupil.position.x = clamp(hy * 0.01, -0.008, 0.008));
      // brows
      const angry = ['shouting', 'angry', 'annoyed', 'suspicious', 'grumpy'].includes(mood);
      const surprised = ['surprised', 'panicked', 'confused', 'stunned', 'excited'].includes(mood);
      c.brows.forEach(b => {
        b.rotation.z = angry ? -b.userData.s * 0.35 : surprised ? b.userData.s * 0.15 : 0;
        b.position.y = c.def.brows.y + (surprised ? 0.025 : 0) - (angry ? 0.012 : 0);
      });

      // body: idle sway / breathing / walk
      const br = Math.sin(t * 2.1 + this.idx[id]) * 0.01;
      c.torso.scale.set(1, 1 + br * 0.6, 1 + br);
      c.torso.rotation.z = Math.sin(t * 0.8 + this.idx[id]) * 0.015;
      c.torso.rotation.x = isTalking && LOUD.has(mood) ? 0.06 : 0;
      c.hips.position.y = c.legLen + (walking ? Math.abs(Math.sin(walkPhase)) * 0.03 : 0);
      c.legs[0].rotation.x = walking ? Math.sin(walkPhase) * 0.45 : 0;
      c.legs[1].rotation.x = walking ? -Math.sin(walkPhase) * 0.45 : 0;
      // arms: rest, walk swing, gestures
      let la = { x: 0, z: 0.12 }, ra = { x: 0, z: -0.12 };
      if (walking) { la.x = -Math.sin(walkPhase) * 0.4; ra.x = Math.sin(walkPhase) * 0.4; }
      if (isTalking) {
        const k = smooth((t - speaking.start) / 0.25) * smooth((speaking.end + 0.2 - t) / 0.3);
        if (LOUD.has(mood)) {
          const w = Math.sin(t * 7) * 0.25;
          la.x = -1.0 * k + w * k; ra.x = -1.1 * k - w * k; la.z = 0.5 * k; ra.z = -0.5 * k;
        } else {
          ra.x = (-0.55 - open * 0.35) * k; ra.z = -0.25 * k;
        }
      }
      if (c.at === 'office') { la = { x: -0.5, z: 0.2 }; ra = { x: -0.5, z: -0.2 }; }
      if (inCar) { la = { x: -1.2, z: 0.15 }; ra = { x: -1.2, z: -0.15 }; }

      // smoking: "Eene gegen die ..." -> light up
      const sm = this.ev.filter(e => e.type === 'smoke' && e.who === id && t >= e.t).pop();
      c.cig.visible = false; c.lighter.visible = false;
      if (sm && visible) {
        const a = t - sm.t;
        c.cig.visible = true;
        // put the cigarette in the right mouth corner (in head space -> world)
        c.head.updateWorldMatrix(true, false);
        const mp = V(0.05, c.def.mouthY - 0.005, c.mouthFront * 0.95).applyMatrix4(c.head.matrixWorld);
        const fwd = V(0.35, -0.25, 1).normalize().transformDirection(c.head.matrixWorld);
        c.cig.parent.worldToLocal(mp);
        c.cig.position.copy(mp);
        c.cig.quaternion.copy(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), fwd.clone().applyQuaternion(c.root.getWorldQuaternion(new THREE.Quaternion()).invert())));
        c.cig.scale.setScalar(1 / scale > 1 ? 1 : 1);
        // arms: phase 0-1.3s
        const up = smooth(a / 0.3) * smooth((1.35 - a) / 0.3);
        if (up > 0) {
          la = { x: -2.45 * up + la.x * (1 - up), z: -0.35 * up + la.z * (1 - up) };
          ra = { x: -2.2 * up + ra.x * (1 - up), z: 0.3 * up + ra.z * (1 - up) };
          c.lighter.visible = a > 0.15 && a < 1.15;
          c.lighter.position.set(0.0, 0.02, 0.06);
          c.flame.visible = a > 0.3 && a < 1.0;
          c.flame.scale.setScalar(0.8 + Math.sin(t * 60) * 0.2);
        }
        const glow = a > 0.55 ? 1 : 0;
        c.ember.material.color.set(glow ? (Math.sin(t * 5 + this.idx[id]) > 0.2 ? '#ff7a2a' : '#ff4a12') : '#8a8a8a');
        // smoke
        const tip = V(0, 0.095, 0).applyMatrix4(c.cig.matrixWorld);
        c.cig.updateMatrixWorld(true);
        const tipW = V(0, 0.095, 0).applyMatrix4(c.cig.matrixWorld);
        if (a > 0.6) this.fx.cigSmoke(tipW, t, sm.t + 0.6, this.idx[id] * 11);
        // exhale puff at 1.4s
        c.head.updateWorldMatrix(true, false);
        const mw = V(0, c.def.mouthY, c.mouthFront * 1.05).applyMatrix4(c.head.matrixWorld);
        const dir = V(0, 0, 1).transformDirection(c.head.matrixWorld);
        this.fx.puff(mw, dir, t, sm.t + 1.45, this.idx[id] * 7);
        // a second puff when they talk later (every ~6 s)
        const k = Math.floor((a - 1.45) / 6.5);
        if (k >= 1) this.fx.puff(mw, dir, t, sm.t + 1.45 + k * 6.5, this.idx[id] * 7 + k);
      }
      c.arms[0].rotation.x = la.x; c.arms[0].rotation.z = la.z;
      c.arms[1].rotation.x = ra.x; c.arms[1].rotation.z = ra.z;
    }

    // foam
    const foam = this.ev.find(e => e.type === 'foam');
    if (foam && t >= foam.t) {
      const key = foam.car, car = this.cars[key];
      this.fx.foam(ts => this.exhaustWorld(key, ts), t, foam.t, () => V(0, 0, -1).applyAxisAngle(V(0, 1, 0), car.rotation.y));
    }
    // sparks
    for (const e of this.byType('sparks')) this.fx.sparksAt(V(1.45, this.liftHeight(e.t) + 0.3, 0.3), t, e.t);
    if (crash) {
      const h0 = this.liftHeight(crash.e.t) + 0.3, tf = Math.sqrt(2 * h0 / 9.81);
      this.fx.dustAt(V(0, 0, 0), t, crash.e.t + tf, 2.6);
      this.fx.sparksAt(V(-1.45, 0.4, 0.4), t, crash.e.t + tf, 4);
      this.fx.sparksAt(V(1.45, 0.4, -0.4), t, crash.e.t + tf + 0.05, 8);
    }
  }

  // whom does `id` turn its body to during `line`?
  convYaw(id, line, pos, fallback) {
    const yawTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
    let other = null;
    if (line.who === id) other = this.addressee(line);
    else if (this.chars[line.who]) other = line.who;
    if (!other || !this.chars[other]) return fallback;
    const op = this.chars[other].posAt ?? this.chars[other].home;
    return yawTo(pos, op);
  }

  addressee(line) {
    const i = line.i;
    for (let k = 1; k < 4; k++) {
      const p = this.lines[i - k], n = this.lines[i + k];
      if (p && p.who !== line.who && this.chars[p.who]?.root.visible) return p.who;
      if (n && n.who !== line.who && this.chars[n.who]?.root.visible) return n.who;
    }
    return null;
  }

  head(id) { const c = this.chars[id]; c.head.updateWorldMatrix(true, false); return V().setFromMatrixPosition(c.head.matrixWorld); }

  // ------------------------------------------------------------ camera
  camera(t, cam) {
    const line = this.lineAt(t);
    const next = this.lines[line.i + 1];
    const shotEnd = next ? next.shot_start : this.tl.duration;
    const u = (t - line.shot_start) / Math.max(0.3, shotEnd - line.shot_start); // 0..1 through the shot
    const ts = t - line.shot_start;
    const S = line.who, A = this.addressee(line) || S;
    let pos, look, fov = 40, focus = null, blur = 1.0, shake = 0;
    const hs = this.head(S), ha = this.head(A);
    const flat = v => V(v.x, 0, v.z);
    let dir = flat(ha.clone().sub(hs)); if (dir.lengthSq() < 1e-4) dir = V(0, 0, 1); dir.normalize();
    // consistent side of the action line for the pair
    const pair = [S, A].sort();
    const dAB = flat(this.head(pair[1]).sub(this.head(pair[0]))).normalize();
    let n = V(-dAB.z, 0, dAB.x); // perpendicular
    if (n.z < 0) n.negate();     // prefer the side facing the yard (more light, open space)
    const push = 1 - 0.06 * smooth(u);
    const cu = (who, toward, d, ang = 0.5, dy = 0) => {
      const h = this.head(who);
      let dd = flat(this.head(toward).sub(h)); if (dd.lengthSq() < 1e-4) dd = V(0, 0, 1); dd.normalize();
      const p = h.clone().add(dd.clone().multiplyScalar(Math.cos(ang) * d)).add(n.clone().multiplyScalar(Math.sin(ang) * d));
      p.y = h.y - 0.02 + dy;
      return { pos: p, look: h.clone().add(V(0, -0.075 * d, 0)) };
    };
    // place the camera along offDir so that all points fit horizontally (9:16 frame)
    const fit = (pts, offDir, fovDeg, margin = 0.5) => {
      const c = pts.reduce((a, p) => a.add(p), V()).multiplyScalar(1 / pts.length);
      const fw = offDir.clone().negate(); const right = V().crossVectors(fw, V(0, 1, 0)).normalize();
      let lat = 0; for (const p of pts) lat = Math.max(lat, Math.abs(p.clone().sub(c).dot(right)));
      const hh = Math.atan(Math.tan(fovDeg * Math.PI / 360) * 9 / 16);
      const d = Math.max(2.2, (lat + margin) / Math.tan(hh));
      const p = c.clone().add(offDir.clone().multiplyScalar(d)); p.y = c.y + 0.05;
      return { pos: p, center: c };
    };
    const kind = line.cam;
    const carK = Object.keys(this.cars)[0], car = this.cars[carK];
    switch (kind) {
      case 'cu': case 'cu_punch': case 'cu_slow': case 'mcu': {
        let d = { cu: 1.75, cu_punch: 1.55, cu_slow: 2.3, mcu: 2.7 }[kind];
        if (kind === 'cu_punch') d *= 1 - 0.22 * EASE.out(ts / 0.18);
        if (kind === 'cu_slow') d = 2.3 - 0.9 * smoother(u);
        else d *= push;
        if (this.chars[S].at === 'office') { const h = this.head(S); pos = h.clone().add(V(0.55, -0.02, 0.95).normalize().multiplyScalar(d)); look = h.clone().add(V(0, -0.075 * d, 0)); }
        else ({ pos, look } = cu(S, A, d));
        if (kind === 'mcu') { look.y -= 0.18; }
        if (kind === 'cu_punch') shake = 0.012 * Math.exp(-ts * 7);
        focus = hs; blur = kind === 'mcu' ? 0.8 : 1.0;
        break;
      }
      case 'two': {
        const hb = this.head(A);
        const ang = 0.6;
        const off = n.clone().multiplyScalar(Math.cos(ang)).sub(dir.clone().multiplyScalar(Math.sin(ang))).normalize();
        const r = fit([hs, hb], off, 48, 0.42);
        pos = r.pos.lerp(r.center, 0.07 * smooth(u)); look = r.center.clone(); look.y -= 0.25;
        focus = r.center; blur = 0.3; fov = 48;
        break;
      }
      case 'ots': {
        const hb = this.head(A);
        let d2 = flat(hs.clone().sub(hb)).normalize();
        pos = hb.clone().sub(d2.clone().multiplyScalar(0.9)).add(n.clone().multiplyScalar(0.45)); pos.y = hb.y + 0.02;
        look = hs.clone().add(V(0, -0.1, 0)); focus = hs; fov = 38;
        break;
      }
      case 'group': {
        const ids = (this.lines[line.i].smoke || []);
        const sm = this.ev.filter(e => e.type === 'smoke' && Math.abs(e.t - line.end) < 1.2);
        const who = sm.length ? sm.map(e => e.who) : Object.keys(this.chars).filter(i => this.chars[i].root.visible);
        const near = who.filter(i => this.chars[i].at !== 'office' && !this.ev.some(e => e.type === 'in_car' && e.who === i && t >= e.t));
        const far = who.filter(i => !near.includes(i));
        const pts = (near.length ? near : who).map(i => this.head(i));
        const r = fit(pts, V(0.3, 0, 1).normalize(), 46, 0.5);
        pos = r.pos.lerp(r.center, 0.06 * smooth(u)); const c = r.center;
        look = c.clone().add(V(0, -0.25, 0));
        if (far.length) {
          const carId = far.find(i => this.ev.some(e => e.type === 'in_car' && e.who === i && t >= e.t));
          const fh = this.head(carId || far[far.length - 1]);
          const k = smoother((t - line.end - 0.5) / 1.1);
          look.lerp(fh.clone().add(V(0, -0.1, 0)), k);
          if (carId) {
            // look in through the side window of the car
            pos.lerp(fh.clone().add(V(1.6, 0.1, 0.9)), k * 0.9);
          } else {
            pos.lerp(fh.clone().add(V(0.9, 0.05, 2.6)), k * 0.75);
          }
        }
        fov = 46; focus = look.clone(); blur = 0.3;
        break;
      }
      case 'group_end': {
        const ids = Object.keys(this.chars).filter(i => this.chars[i].root.visible && this.chars[i].at !== 'office' && !this.ev.some(e => e.type === 'in_car' && e.who === i && t >= e.t));
        const c = ids.reduce((a, i) => a.add(this.head(i)), V()).multiplyScalar(1 / ids.length);
        let span = 0; for (const i of ids) span = Math.max(span, flat(this.head(i).sub(c)).length());
        const d = (span + 0.9) / Math.tan(13 * Math.PI / 180) * 0.55;
        pos = c.clone().add(V(0.9, 0.15, 1).normalize().multiplyScalar(d * (1.04 - 0.06 * smooth(u)))); pos.y = c.y + 0.1;
        look = c.clone().add(V(0, -0.25, 0)); fov = 46; focus = c; blur = 0.35;
        break;
      }
      case 'est_hall': {
        const k = smoother(u);
        pos = V(2.6, 2.6, 12).lerp(V(1.7, 1.75, 6.6), k);
        look = V(0.2, 5.4, 4.3).lerp(V(-0.3, 1.5, 0.8), smoother(ts / 1.6));
        fov = 50; blur = 0; break;
      }
      case 'est_hall_front': {
        const k = smoother(u);
        pos = V(-1.2, 1.2, 9.5).lerp(V(-0.8, 1.45, 6.8), k);
        look = V(0.2, 5.4, 4.3).lerp(V(0, 2.3, 0.5), smoother(ts / 1.5));
        fov = 52; blur = 0; break;
      }
      case 'ins_washer': {
        const lh = this.liftHeight(t) + 0.3;
        const w = car.position.clone().add(V(0.6, 0.97 + 0, car.userData.L / 2 - 0.35)); w.y = lh + 0.97;
        pos = w.clone().add(V(0.35, 0.95, 2.1).multiplyScalar(1 - 0.1 * smooth(u)));
        look = w.clone().add(V(-0.45, -0.05, -0.3)); fov = 44; focus = w; blur = 0.6; break;
      }
      case 'ins_windshield': {
        const lh = this.liftHeight(t) + 0.3;
        const ws = car.position.clone().add(V(0, 1.2, car.userData.zf - 0.32)); ws.y = lh + 1.2;
        pos = ws.clone().add(V(-0.9, 0.7, 2.9).multiplyScalar(1 - 0.08 * smooth(u)));
        look = ws.clone().add(V(0, -0.1, 0)); fov = 40; focus = ws; blur = 0.35; break;
      }
      case 'low_car': {
        const lh = this.liftHeight(t) + 0.3;
        pos = V(2.4, 0.9, 5.6).lerp(V(2.2, 0.95, 5.0), smooth(u));
        look = V(0.3, lh + 0.2, 0); fov = 52; blur = 0.3; focus = look; break;
      }
      case 'tilt_up_car': {
        const lh = this.liftHeight(t) + 0.3;
        pos = V(0.9, 1.15, 3.7);
        const a = this.head('kalle'), b = V(0, lh + 0.7, 0.3);
        look = a.clone().lerp(b, smoother((ts - 0.1) / 0.8)); fov = 52; blur = 0.3; focus = b; break;
      }
      case 'door_enter': {
        pos = V(-1.0, 1.5, -0.9); look = this.head('manne'); fov = 42; focus = look; blur = 0.7; break;
      }
      case 'car_side': {
        const cp = car.position;
        pos = cp.clone().add(V(3.4, 1.4, 1.6)); look = cp.clone().add(V(0.3, 1.0, 0)); fov = 46; blur = 0.4; focus = look; break;
      }
      case 'ins_exhaust': {
        const e = this.exhaustWorld(carK, t);
        pos = e.clone().add(V(1.1, 0.55, -1.6)); look = e.clone().add(V(0, 0.15, -0.5)); fov = 50; blur = 0.9; focus = e; break;
      }
      case 'car_window': case 'car_window_high': case 'car_window_low': {
        const who = this.chars[S].root.visible && this.ev.some(e => e.type === 'in_car' && e.who === S) ? S : (Object.keys(this.chars).find(i => this.ev.some(e => e.type === 'in_car' && e.who === i)) || S);
        const h = this.head(who);
        // camera sits on the passenger side inside the car, 3/4 front view of the driver
        car.updateMatrixWorld(true);
        const hl = car.worldToLocal(h.clone());
        pos = car.localToWorld(V(-0.32, hl.y + 0.04, hl.z + 0.62));
        look = h.clone().add(V(0, -0.06, 0)); fov = 50; focus = h; blur = 0.8; break;
      }
      case 'gate_wide': {
        pos = V(-2.8, 1.8, 7.5); look = V(0.3, 0.9, 15.8); fov = 48; blur = 0;
        const b = this.ev.find(e => e.type === 'bang'); if (b && t > b.t) shake = 0.02 * Math.exp(-(t - b.t) * 6);
        break;
      }
      case 'ins_panel': {
        const p = V().setFromMatrixPosition(this.W.lift.userData.panel.matrixWorld);
        pos = p.clone().add(V(0.75, 0.05, 0.55)); look = p.clone(); fov = 40; focus = p; blur = 1.2; break;
      }
      case 'wide_crash': {
        pos = V(3.2, 1.5, 4.8).lerp(V(2.6, 1.4, 4.0), smooth(u)); look = V(0, 0.8, 0); fov = 50; blur = 0.2; focus = look; break;
      }
      default: ({ pos, look } = cu(S, A, 1.05)); focus = hs;
    }
    // global crash shake
    if (crash(this, t)) shake = Math.max(shake, 0.03 * Math.exp(-crash(this, t) * 5));
    if (shake) {
      const f = Math.round(t * 30);
      pos = pos.clone().add(V((f % 2 ? 1 : -1) * shake, ((f >> 1) % 2 ? 1 : -1) * shake * 0.7, 0));
    }
    window.DBG = { kind, S, A, pos: pos.toArray().map(x => +x.toFixed(2)), look: look.toArray().map(x => +x.toFixed(2)), hs: hs.toArray().map(x => +x.toFixed(2)), ha: ha.toArray().map(x => +x.toFixed(2)), n: n.toArray() };
    cam.position.copy(pos); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(look);
    cam.updateMatrixWorld();
    const fd = focus ? cam.position.distanceTo(focus) : 10;
    return { focus: fd, blur };
  }
}
function crash(d, t) { const c = d.crash(t); if (!c) return 0; const h0 = d.liftHeight(c.e.t) + 0.3, tf = Math.sqrt(2 * h0 / 9.81); const a = c.dt - tf; return a > 0 && a < 1.2 ? a + 1e-3 : 0; }
