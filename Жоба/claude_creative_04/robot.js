import * as THREE from 'three';
import { mats } from './world.js';

let G = null;
function geos() {
  if (G) return G;
  G = {
    body: new THREE.SphereGeometry(0.27, 28, 20),
    head: new THREE.SphereGeometry(0.34, 32, 24),
    face: new THREE.SphereGeometry(0.3, 28, 20),
    ear: new THREE.CylinderGeometry(0.09, 0.09, 0.07, 20),
    limb: new THREE.CapsuleGeometry(0.065, 0.2, 6, 12),
    hand: new THREE.SphereGeometry(0.075, 14, 10),
    leg: new THREE.CapsuleGeometry(0.075, 0.12, 6, 12),
    foot: new THREE.SphereGeometry(0.1, 16, 10),
    eye: new THREE.CapsuleGeometry(0.035, 0.05, 4, 10),
    happy: new THREE.TorusGeometry(0.045, 0.016, 6, 16, Math.PI),
    mouth: new THREE.TorusGeometry(0.05, 0.012, 6, 16, Math.PI),
    belly: new THREE.CircleGeometry(0.09, 20),
    phones: new THREE.TorusGeometry(0.36, 0.035, 8, 30, Math.PI),
    cup: new THREE.CylinderGeometry(0.11, 0.11, 0.1, 18),
  };
  return G;
}

// Robot: root(group at feet) -> rig(bob) -> body, head, arms, legs
export function makeRobot(opts = {}) {
  const M = mats(); const g = geos();
  const root = new THREE.Group(); const rig = new THREE.Group(); root.add(rig);
  const PAL = [0x2563EB, 0xFF8A00, 0x8B5CF6, 0x10B981, 0xF43F5E, 0x0EA5E9];
  const shellC = opts.color ?? PAL[(opts.seed || 0) % PAL.length];
  const shell = new THREE.MeshStandardMaterial({ color: shellC, roughness: 0.22, metalness: 0.15 });
  const accent = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.05 });
  const navyA = M.navy;
  const body = new THREE.Mesh(g.body, shell); body.scale.set(1, 1.12, 0.92); body.position.y = 0.5; body.castShadow = true; rig.add(body);
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.025, 8, 30), accent); belt.rotation.x = Math.PI / 2; belt.position.y = 0.42; belt.scale.set(1, 0.92, 1); rig.add(belt);
  const panel = new THREE.Mesh(new THREE.CircleGeometry(0.15, 24), accent); panel.position.set(0, 0.55, 0.243); rig.add(panel);
  const belly = new THREE.Mesh(g.belly, M.eye); belly.position.z = 0.25; belly.position.set(0, 0.55, 0.25); belly.scale.set(0.55, 0.55, 1); rig.add(belly);

  const head = new THREE.Group(); head.position.y = 0.98; rig.add(head);
  const hm = new THREE.Mesh(g.head, shell); hm.scale.set(1.18, 0.98, 1.0); hm.castShadow = true; head.add(hm);
  const face = new THREE.Mesh(g.face, M.black); face.scale.set(0.98, 0.72, 0.62); face.position.z = 0.17; head.add(face);
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(g.ear, accent); ear.rotation.z = Math.PI / 2; ear.position.set(s * 0.39, 0, 0); head.add(ear);
    const el = new THREE.Mesh(new THREE.CircleGeometry(0.05, 16), M.eye); el.position.set(s * 0.43, 0, 0); el.rotation.y = s * Math.PI / 2; head.add(el);
  }
  // eyes
  const eyes = new THREE.Group(); eyes.position.set(0, 0.02, 0.36); head.add(eyes);
  const eN = [], eH = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(g.eye, M.eye); e.position.x = s * 0.1; eyes.add(e); eN.push(e);
    const h = new THREE.Mesh(g.happy, M.eye); h.position.set(s * 0.1, -0.015, 0); h.visible = false; eyes.add(h); eH.push(h);
  }
  const mouth = new THREE.Mesh(g.mouth, M.eye); mouth.rotation.z = Math.PI; mouth.position.set(0, -0.085, 0.0); mouth.scale.set(1, 0.8, 1); eyes.add(mouth);
  // antenna
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 8), M.metal); ant.position.y = 0.37; head.add(ant);
  const antB = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), M.eye); antB.position.y = 0.44; head.add(antB);

  const mkArm = s => {
    const sh = new THREE.Group(); sh.position.set(s * 0.27, 0.68, 0); rig.add(sh);
    const a = new THREE.Mesh(g.limb, shell); a.position.y = -0.15; a.castShadow = true; sh.add(a);
    const hnd = new THREE.Mesh(g.hand, accent); hnd.position.y = -0.31; sh.add(hnd);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.05, 14), accent); cuff.position.y = -0.03; sh.add(cuff);
    return sh;
  };
  const mkLeg = s => {
    const hp = new THREE.Group(); hp.position.set(s * 0.12, 0.27, 0); rig.add(hp);
    const l = new THREE.Mesh(g.leg, shell); l.position.y = -0.1; l.castShadow = true; hp.add(l);
    const f = new THREE.Mesh(g.foot, navyA); f.scale.set(1, 0.55, 1.35); f.position.set(0, -0.22, 0.03); f.castShadow = true; hp.add(f);
    return hp;
  };
  const armL = mkArm(-1), armR = mkArm(1), legL = mkLeg(-1), legR = mkLeg(1);

  if (opts.phones) {
    const ph = new THREE.Mesh(g.phones, M.navy); ph.position.y = 0.05; head.add(ph);
    for (const s of [-1, 1]) { const c = new THREE.Mesh(g.cup, M.navy); c.rotation.z = Math.PI / 2; c.position.set(s * 0.38, 0.0, 0); head.add(c); }
  }
  if (opts.cap) {
    const cp = new THREE.Mesh(new THREE.SphereGeometry(0.35, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), accent); cp.scale.set(1.18, 0.6, 1.02); cp.position.y = 0.06; head.add(cp);
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 20, 1, false, -Math.PI / 2, Math.PI), accent); br.position.set(0, 0.07, 0.25); head.add(br);
  }
  const R = { root, rig, head, armL, armR, legL, legR, eN, eH, mouth, held: null, opts, seed: opts.seed || 1 };
  R.root.scale.setScalar(opts.scale || 1);
  return R;
}

// pose: { walk:phase|null, wave:0..1, type:0..1, carry:0..1, cheer:0..1, point:0..1, jump:h, yaw, headYaw, headPitch, expr, t }
export function pose(R, p) {
  const t = p.t || 0, sd = R.seed;
  let bob = 0, lx = 0, rx = 0, la = 0.12, ra = -0.12, aLz = 0.12, aRz = -0.12, aLx = 0, aRx = 0, lean = 0;
  // idle breathing
  bob += Math.sin(t * 3.1 + sd) * 0.012;
  aLz += Math.sin(t * 2 + sd) * 0.04; aRz -= Math.sin(t * 2 + sd) * 0.04;
  if (p.walk != null) {
    const ph = p.walk; const amp = p.run ? 0.9 : 0.6;
    lx = Math.sin(ph) * amp; rx = -lx; aLx = -lx * 0.8; aRx = lx * 0.8; bob += Math.abs(Math.cos(ph)) * 0.06; lean = p.run ? 0.18 : 0.06;
  }
  if (p.type) { const k = p.type; aLx = lerp(aLx, -1.15 + Math.sin(t * 22 + sd) * 0.12, k); aRx = lerp(aRx, -1.15 + Math.sin(t * 22 + sd + 1.7) * 0.12, k); aLz = lerp(aLz, 0.25, k); aRz = lerp(aRz, -0.25, k); }
  if (p.carry) { const k = p.carry; aLx = lerp(aLx, -1.3, k); aRx = lerp(aRx, -1.3, k); aLz = lerp(aLz, 0.05, k); aRz = lerp(aRz, -0.05, k); }
  if (p.lift) { const k = p.lift; aLx = lerp(aLx, -2.6, k); aRx = lerp(aRx, -2.6, k); aLz = lerp(aLz, 0.15, k); aRz = lerp(aRz, -0.15, k); }
  if (p.wave) { const k = p.wave; aRz = lerp(aRz, -2.5 + Math.sin(t * 11) * 0.35, k); aRx = lerp(aRx, -0.1, k); }
  if (p.waveL) { const k = p.waveL; aLz = lerp(aLz, 2.5 + Math.sin(t * 11 + 1) * 0.35, k); aLx = lerp(aLx, -0.1, k); }
  if (p.cheer) { const k = p.cheer; aLz = lerp(aLz, 2.6 + Math.sin(t * 13) * 0.2, k); aRz = lerp(aRz, -2.6 - Math.sin(t * 13) * 0.2, k); aLx = lerp(aLx, 0, k); aRx = lerp(aRx, 0, k); }
  if (p.point) { const k = p.point; aRx = lerp(aRx, -1.1, k); aRz = lerp(aRz, -0.9, k); }
  if (p.pointDown) { const k = p.pointDown; aRx = lerp(aRx, -0.75, k); aRz = lerp(aRz, -0.35, k); }
  if (p.stylus) { const k = p.stylus; aRx = lerp(aRx, -1.0 + Math.sin(t * 9) * 0.15, k); aRz = lerp(aRz, 0.15 + Math.cos(t * 7) * 0.12, k); aLx = lerp(aLx, -0.9, k); aLz = lerp(aLz, -0.1, k); }
  R.legL.rotation.x = lx; R.legR.rotation.x = rx;
  R.armL.rotation.set(aLx, 0, aLz); R.armR.rotation.set(aRx, 0, aRz);
  R.rig.position.y = bob + (p.jump || 0); R.rig.rotation.x = lean;
  R.root.rotation.y = p.yaw || 0;
  R.head.rotation.set((p.headPitch || 0) + Math.sin(t * 1.7 + sd) * 0.03, (p.headYaw || 0) + Math.sin(t * 0.9 + sd * 2) * 0.05, Math.sin(t * 1.3 + sd) * 0.03);
  // expression + blink
  const expr = p.expr || 'normal';
  const blinkPh = (t * 0.37 + sd * 0.13) % 1; const blink = blinkPh < 0.035 ? 0.15 : 1;
  const happy = expr === 'happy';
  for (const e of R.eN) { e.visible = !happy; e.scale.set(expr === 'wow' ? 1.35 : 1, (expr === 'wow' ? 1.25 : 1) * blink, 1); }
  for (const e of R.eH) e.visible = happy;
  R.mouth.scale.set(expr === 'wow' ? 0.6 : happy ? 1.3 : 1, expr === 'wow' ? 1.4 : 0.8, 1);
}
function lerp(a, b, k) { return a + (b - a) * k; }
