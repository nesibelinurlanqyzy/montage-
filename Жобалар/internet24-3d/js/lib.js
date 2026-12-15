import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// ---------- maths / timing ----------
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
export const easeInOut = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
export const easeIn = t => Math.pow(clamp(t), 3);
export const backOut = t => { t = clamp(t); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
export const range = (t, a, b) => clamp((t - a) / (b - a));
export function rng(seed = 1) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
export function vlerp(a, b, t) { return new THREE.Vector3(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)); }
// keyframed camera: keys=[[time,[px,py,pz],[tx,ty,tz],fov?],...]
export function camPath(cam, keys, t, ease = easeInOut) {
  let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
  const k = a === b ? 0 : ease(range(t, a[0], b[0]));
  cam.position.copy(vlerp(a[1], b[1], k));
  cam.lookAt(vlerp(a[2], b[2], k));
  const fa = a[3] || cam.userData.fov0 || cam.fov, fb = b[3] || fa;
  cam.fov = lerp(fa, fb, k); cam.updateProjectionMatrix();
}
export function handheld(cam, t, amp = 0.02, seed = 0) {
  cam.position.x += Math.sin(t * 0.9 + seed) * amp + Math.sin(t * 2.3 + seed * 2) * amp * 0.3;
  cam.position.y += Math.sin(t * 0.7 + seed * 3) * amp * 0.7;
}

// ---------- palette ----------
export const PAL = {
  navy: 0x060d1f, navy2: 0x0b1a3a, navy3: 0x12264f, cyan: 0x38e8ff, cyan2: 0x1aa8ff,
  red: 0xff2a3d, yellow: 0xffc83a, warm: 0xffa45c, white: 0xf2f6ff,
};

// ---------- materials ----------
const matCache = new Map();
export function mat(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.6, metalness: o.m ?? 0.05, ...(o.extra || {}) });
  if (o.e) { m.emissive = new THREE.Color(o.e); m.emissiveIntensity = o.ei ?? 1; }
  if (o.t !== undefined) { m.transparent = true; m.opacity = o.t; }
  matCache.set(key, m); return m;
}
export function glow(color, intensity = 3) {
  return new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), toneMapped: false });
}
export function rbox(w, h, d, r = 0.05, seg = 2) { return new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2, h / 2, d / 2)); }
export function mesh(geo, m, x = 0, y = 0, z = 0, parent) {
  const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true;
  if (parent) parent.add(o); return o;
}
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  t.userData = { canvas: c, g, draw }; return t;
}
export function redraw(tex, fn) { const { canvas, g } = tex.userData; fn(g, canvas.width, canvas.height); tex.needsUpdate = true; }
export function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

// soft blob shadow / light pool
let _radial;
export function radialTex() {
  if (_radial) return _radial;
  _radial = canvasTex(256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  _radial.colorSpace = THREE.NoColorSpace; return _radial;
}
export function lightPool(color, size, intensity = 1, parent) {
  const m = new THREE.MeshBasicMaterial({ map: radialTex(), color: new THREE.Color(color).multiplyScalar(intensity), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(size, size), m); p.rotation.x = -Math.PI / 2; p.position.y = 0.01;
  if (parent) parent.add(p); return p;
}
export function sprite(color, size, intensity = 2) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex(), color: new THREE.Color(color).multiplyScalar(intensity), blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  s.scale.set(size, size, 1); return s;
}

// ---------- people ----------
const SKIN = [0xe8b896, 0xd9a07a, 0xc68863, 0xf0c9a8, 0xb07454];
const HAIR = [0x1d1410, 0x2b1b12, 0x3a2416, 0x111111, 0x5a3b22];
const CLOTH = [0x2c4a7a, 0x8a2f3c, 0x3d6b5a, 0xc98a2e, 0x5b4a8a, 0x2f2f38, 0xd8d2c4, 0x7a3e2a, 0x24607a, 0xb84a5a];
export function person(seed = 1, o = {}) {
  const R = rng(seed * 7919 + 13);
  const pick = a => a[Math.floor(R() * a.length)];
  const s = o.scale ?? (o.child ? 0.62 : 0.92 + R() * 0.16);
  const skin = mat(o.skin ?? pick(SKIN), { r: 0.55 });
  const top = mat(o.top ?? pick(CLOTH), { r: 0.75 });
  const pants = mat(o.pants ?? pick([0x22283a, 0x3a3f4f, 0x1b2233, 0x4a3b2e, 0x2a2a2a]), { r: 0.8 });
  const shoe = mat(0x15161a, { r: 0.5 });
  const hairM = mat(o.hair ?? pick(HAIR), { r: 0.7 });
  const root = new THREE.Group(); const body = new THREE.Group(); root.add(body); body.scale.setScalar(s);
  const female = o.female ?? R() < 0.5;
  // legs
  const mkLimb = (len, rad, m) => { const g = new THREE.Group(); const c = mesh(new THREE.CapsuleGeometry(rad, len, 4, 10), m, 0, -len / 2 - rad * 0.5, 0, g); return g; };
  const hip = new THREE.Group(); hip.position.y = 0.9; body.add(hip);
  const legL = mkLimb(0.72, 0.075, pants), legR = mkLimb(0.72, 0.075, pants);
  legL.position.set(-0.1, 0, 0); legR.position.set(0.1, 0, 0); hip.add(legL, legR);
  [legL, legR].forEach(l => mesh(rbox(0.14, 0.08, 0.26, 0.04), shoe, 0, -0.9, 0.05, l));
  // torso
  const torso = mesh(rbox(female ? 0.38 : 0.44, 0.62, 0.26, 0.11, 3), top, 0, 0.32, 0, hip);
  if (female && R() < 0.5) mesh(new THREE.CylinderGeometry(0.2, 0.3, 0.42, 14), top, 0, -0.08, 0, hip); // skirt/coat
  const neck = mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.1, 8), skin, 0, 0.68, 0, hip);
  const headG = new THREE.Group(); headG.position.y = 0.86; hip.add(headG);
  const head = mesh(new THREE.SphereGeometry(0.15, 20, 16), skin, 0, 0, 0, headG); head.scale.set(0.92, 1.05, 0.98);
  const hair = mesh(new THREE.SphereGeometry(0.158, 20, 12, 0, Math.PI * 2, 0, Math.PI * (female ? 0.62 : 0.5)), hairM, 0, 0.02, -0.012, headG);
  if (female) mesh(new THREE.CapsuleGeometry(0.11, 0.18, 4, 10), hairM, 0, -0.13, -0.08, headG);
  if (o.hat) mesh(new THREE.CylinderGeometry(0.17, 0.18, 0.08, 16), mat(o.hat), 0, 0.12, 0, headG);
  // nose hint
  mesh(new THREE.SphereGeometry(0.025, 8, 6), skin, 0, -0.01, 0.145, headG);
  // arms
  const shoulderY = 0.56;
  const mkArm = side => {
    const sh = new THREE.Group(); sh.position.set(side * (female ? 0.23 : 0.27), shoulderY, 0); hip.add(sh);
    const up = mesh(new THREE.CapsuleGeometry(0.058, 0.26, 4, 8), top, 0, -0.16, 0, sh);
    const el = new THREE.Group(); el.position.y = -0.33; sh.add(el);
    mesh(new THREE.CapsuleGeometry(0.05, 0.24, 4, 8), top, 0, -0.14, 0, el);
    const hand = mesh(new THREE.SphereGeometry(0.055, 10, 8), skin, 0, -0.31, 0, el);
    return { sh, el, hand };
  };
  const aL = mkArm(-1), aR = mkArm(1);
  root.userData = { body, hip, legL, legR, aL, aR, headG, torso, seed, R };
  root.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
  return root;
}
// phone in hand
export function holdPhone(p, screenMat) {
  const { aR } = p.userData;
  const ph = new THREE.Group();
  mesh(rbox(0.09, 0.17, 0.015, 0.012), mat(0x111318, { r: 0.3, m: 0.6 }), 0, 0, 0, ph);
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.078, 0.155), screenMat || glow(0x9fd8ff, 1.6)); sc.position.z = 0.009; ph.add(sc);
  ph.position.set(0, -0.36, 0.06); ph.rotation.x = -0.9; aR.el.add(ph);
  p.userData.phone = ph; p.userData.phoneScreen = sc; return ph;
}
// poses
export function pose(p, t, mode = 'idle', o = {}) {
  const u = p.userData, ph = (u.seed * 1.37) % 6.28;
  const sp = o.speed ?? 1;
  const reset = () => { u.legL.rotation.set(0, 0, 0); u.legR.rotation.set(0, 0, 0); u.aL.sh.rotation.set(0, 0, 0.08); u.aR.sh.rotation.set(0, 0, -0.08); u.aL.el.rotation.set(0, 0, 0); u.aR.el.rotation.set(0, 0, 0); u.headG.rotation.set(0, 0, 0); u.hip.rotation.set(0, 0, 0); u.hip.position.y = 0.9; };
  reset();
  const br = Math.sin(t * 2 + ph) * 0.01; u.hip.position.y += br;
  if (mode === 'walk' || mode === 'run') {
    const f = (mode === 'run' ? 9 : 6.5) * sp, a = mode === 'run' ? 0.75 : 0.45;
    const c = Math.sin(t * f + ph);
    u.legL.rotation.x = c * a; u.legR.rotation.x = -c * a;
    u.aL.sh.rotation.x = -c * a * 0.8; u.aR.sh.rotation.x = c * a * 0.8;
    u.aL.el.rotation.x = -0.3; u.aR.el.rotation.x = -0.3;
    u.hip.position.y += Math.abs(Math.cos(t * f + ph)) * 0.03;
  } else if (mode === 'phone') {
    u.aR.sh.rotation.x = -0.5; u.aR.el.rotation.x = -1.3; u.aR.sh.rotation.z = 0.25;
    u.aL.sh.rotation.x = -0.35; u.aL.el.rotation.x = -1.1; u.aL.sh.rotation.z = -0.35;
    u.headG.rotation.x = 0.45 + Math.sin(t * 1.3 + ph) * 0.03;
  } else if (mode === 'confused') {
    // hands to head, looking around
    u.aL.sh.rotation.set(-2.5, 0, 0.5); u.aL.el.rotation.x = -1.9;
    u.aR.sh.rotation.set(-2.5, 0, -0.5); u.aR.el.rotation.x = -1.9;
    u.headG.rotation.y = Math.sin(t * 2.2 + ph) * 0.6; u.hip.rotation.y = Math.sin(t * 1.1 + ph) * 0.15;
  } else if (mode === 'shrug') {
    const k = (Math.sin(t * 3 + ph) * 0.5 + 0.5);
    u.aL.sh.rotation.set(-0.2, 0, 0.5 + k * 0.4); u.aL.el.rotation.set(-1.4, 0, 0);
    u.aR.sh.rotation.set(-0.2, 0, -0.5 - k * 0.4); u.aR.el.rotation.set(-1.4, 0, 0);
    u.headG.rotation.z = Math.sin(t * 1.5 + ph) * 0.2;
  } else if (mode === 'talk') {
    const g = Math.sin(t * 2.6 + ph);
    u.aR.sh.rotation.x = -0.5 - g * 0.2; u.aR.el.rotation.x = -1.2 + g * 0.3; u.aR.sh.rotation.z = -0.2;
    u.headG.rotation.y = (o.look ?? 0) + Math.sin(t * 0.9 + ph) * 0.12; u.headG.rotation.x = Math.sin(t * 3.1 + ph) * 0.05;
  } else if (mode === 'sit') {
    u.hip.position.y = 0.48; u.legL.rotation.x = -1.45; u.legR.rotation.x = -1.45;
    u.aL.sh.rotation.x = -0.6; u.aL.el.rotation.x = -0.6; u.aR.sh.rotation.x = -0.6; u.aR.el.rotation.x = -0.6;
    const g = Math.sin(t * 2.4 + ph); if (o.talk) { u.aR.sh.rotation.x = -0.9 - g * 0.2; u.aR.el.rotation.x = -1.0 + g * 0.35; }
    u.headG.rotation.y = (o.look ?? 0) + Math.sin(t * 0.8 + ph) * 0.15; u.headG.rotation.x = 0.05 + (o.laugh ? Math.abs(Math.sin(t * 5 + ph)) * -0.12 : 0);
  } else if (mode === 'type') {
    u.hip.position.y = 0.5; u.legL.rotation.x = -1.5; u.legR.rotation.x = -1.5;
    u.aL.sh.rotation.x = -1.0; u.aL.el.rotation.x = -0.7 + Math.sin(t * 14 + ph) * 0.05; u.aR.sh.rotation.x = -1.0; u.aR.el.rotation.x = -0.7 + Math.sin(t * 13 + ph + 1) * 0.05;
    u.headG.rotation.x = 0.1;
  } else if (mode === 'give') {
    const k = o.k ?? 0.5; u.aR.sh.rotation.x = -0.4 - k * 0.9; u.aR.el.rotation.x = -0.8 + k * 0.6; u.headG.rotation.x = 0.25;
  } else if (mode === 'wave') {
    u.aR.sh.rotation.set(-2.6, 0, -0.3); u.aR.el.rotation.z = Math.sin(t * 8 + ph) * 0.5;
  } else { // idle
    u.aL.sh.rotation.x = Math.sin(t * 1.1 + ph) * 0.04; u.headG.rotation.y = Math.sin(t * 0.6 + ph) * 0.25;
  }
}

// ---------- isometric city building ----------
export function windowTex(seed, cols, rows, litRatio = 0.5, warm = false) {
  const R = rng(seed);
  return canvasTex(cols * 16, rows * 24, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const lit = R() < litRatio;
      const c = lit ? (warm || R() < 0.35 ? `hsl(${32 + R() * 14},95%,${55 + R() * 20}%)` : `hsl(${190 + R() * 20},90%,${60 + R() * 20}%)`) : `rgba(30,50,90,${0.25 + R() * 0.2})`;
      g.fillStyle = c; g.fillRect(x * 16 + 3, y * 24 + 4, 10, 15);
    }
  });
}
export function building(seed, w, h, d, o = {}) {
  const R = rng(seed);
  const grp = new THREE.Group();
  const base = o.color ?? [0x1b2a4a, 0x223355, 0x1a2440, 0x2a3a5c, 0x16223d][Math.floor(R() * 5)];
  const wallM = mat(base, { r: 0.55, m: 0.25 });
  const body = mesh(rbox(w, h, d, 0.06, 2), wallM, 0, h / 2, 0, grp);
  const cols = Math.max(2, Math.round(w / 0.45)), rows = Math.max(2, Math.round(h / 0.6));
  const wt = windowTex(seed * 3 + 1, cols, rows, o.lit ?? 0.55, o.warm);
  const wm = new THREE.MeshStandardMaterial({ color: 0x0a1020, emissive: 0xffffff, emissiveMap: wt, emissiveIntensity: o.wi ?? 2.2, roughness: 0.2, metalness: 0.6 });
  const wtz = wt.clone(); wtz.needsUpdate = true; wtz.repeat.set(d / w, 1);
  const wmz = wm.clone(); wmz.emissiveMap = wtz;
  const f1 = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.9, h * 0.92), wm); f1.position.set(0, h / 2, d / 2 + 0.004); grp.add(f1);
  const f2 = new THREE.Mesh(new THREE.PlaneGeometry(d * 0.9, h * 0.92), wmz); f2.position.set(w / 2 + 0.004, h / 2, 0); f2.rotation.y = Math.PI / 2; grp.add(f2);
  const f3 = f1.clone(); f3.position.z = -d / 2 - 0.004; f3.rotation.y = Math.PI; grp.add(f3);
  const f4 = f2.clone(); f4.position.x = -w / 2 - 0.004; f4.rotation.y = -Math.PI / 2; grp.add(f4);
  // floor slabs (horizontal ledges) for detail
  const ledge = mat(0x2c3d62, { r: 0.4, m: 0.4 });
  for (let i = 1; i < rows; i += 3) mesh(new THREE.BoxGeometry(w + 0.06, 0.04, d + 0.06), ledge, 0, i * (h / rows), 0, grp);
  // roof details
  const roof = mat(0x24324f, { r: 0.7 });
  mesh(new THREE.BoxGeometry(w + 0.08, 0.1, d + 0.08), roof, 0, h + 0.03, 0, grp);
  if (R() < 0.7) mesh(rbox(w * 0.3, 0.25, d * 0.3, 0.03), mat(0x3a4a6a), (R() - .5) * w * 0.4, h + 0.2, (R() - .5) * d * 0.4, grp);
  if (R() < 0.5) { const a = mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.8, 6), mat(0x8899aa, { m: 0.8 }), w * 0.3, h + 0.45, d * 0.2, grp); const tip = sprite(PAL.red, 0.25, 3); tip.position.set(w * 0.3, h + 0.88, d * 0.2); grp.add(tip); grp.userData.beacon = tip; }
  grp.userData.windowMats = [wm, wmz]; grp.userData.windowTex = wt;
  return grp;
}

// ---------- car ----------
export function car(seed, color) {
  const R = rng(seed); const g = new THREE.Group();
  const c = color ?? [0xd23a3a, 0xe8e8ee, 0x2a5fb0, 0x1d1d22, 0xe0a531, 0x4f7f6e][Math.floor(R() * 6)];
  const paint = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.25, metalness: 0.5, clearcoat: 1, clearcoatRoughness: 0.1 });
  mesh(rbox(0.9, 0.26, 0.44, 0.08, 3), paint, 0, 0.22, 0, g);
  mesh(rbox(0.52, 0.22, 0.4, 0.08, 3), paint, -0.04, 0.42, 0, g);
  const glass = mat(0x0b1626, { r: 0.05, m: 0.9 });
  mesh(rbox(0.5, 0.17, 0.41, 0.06, 2), glass, -0.04, 0.43, 0, g);
  const tire = mat(0x0e0e10, { r: 0.8 });
  for (const [x, z] of [[0.28, 0.2], [-0.28, 0.2], [0.28, -0.2], [-0.28, -0.2]]) { const w = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 16), tire, x, 0.1, z, g); w.rotation.x = Math.PI / 2; }
  const hl = glow(0xfff2d0, 4), tl = glow(PAL.red, 3);
  mesh(new THREE.BoxGeometry(0.02, 0.05, 0.1), hl, 0.455, 0.25, 0.13, g); mesh(new THREE.BoxGeometry(0.02, 0.05, 0.1), hl, 0.455, 0.25, -0.13, g);
  mesh(new THREE.BoxGeometry(0.02, 0.05, 0.1), tl, -0.455, 0.25, 0.13, g); mesh(new THREE.BoxGeometry(0.02, 0.05, 0.1), tl, -0.455, 0.25, -0.13, g);
  const beam = lightPool(0xfff0c8, 1.2, 0.5, g); beam.position.set(0.95, 0.02, 0); beam.scale.set(1.4, 0.7, 1);
  return g;
}

// ---------- trees / props ----------
export function tree(seed, s = 1) {
  const R = rng(seed); const g = new THREE.Group();
  mesh(new THREE.CylinderGeometry(0.04 * s, 0.06 * s, 0.6 * s, 8), mat(0x4a3424, { r: 0.9 }), 0, 0.3 * s, 0, g);
  const leafC = [0x2f6b45, 0x3b7a4c, 0x2a5a3c, 0x4b8a52][Math.floor(R() * 4)];
  const lm = mat(leafC, { r: 0.8 });
  for (let i = 0; i < 5; i++) { const b = mesh(new THREE.IcosahedronGeometry((0.22 + R() * 0.12) * s, 1), lm, (R() - .5) * 0.3 * s, (0.7 + R() * 0.35) * s, (R() - .5) * 0.3 * s, g); b.rotation.set(R() * 3, R() * 3, 0); }
  return g;
}
export function bench() {
  const g = new THREE.Group(); const w = mat(0x8a5a35, { r: 0.7 }), m = mat(0x2a2d35, { m: 0.7, r: 0.4 });
  for (let i = 0; i < 3; i++) mesh(rbox(1.2, 0.04, 0.1, 0.015), w, 0, 0.45, -0.12 + i * 0.12, g);
  for (let i = 0; i < 2; i++) mesh(rbox(1.2, 0.1, 0.04, 0.015), w, 0, 0.62 + i * 0.13, -0.2, g);
  for (const x of [-0.5, 0.5]) mesh(new THREE.BoxGeometry(0.05, 0.45, 0.35), m, x, 0.22, -0.05, g);
  return g;
}
export function lamp(color = 0xffd9a0, h = 2.2) {
  const g = new THREE.Group(); const m = mat(0x1d2230, { m: 0.8, r: 0.4 });
  mesh(new THREE.CylinderGeometry(0.03, 0.05, h, 10), m, 0, h / 2, 0, g);
  mesh(new THREE.CylinderGeometry(0.12, 0.08, 0.1, 12), m, 0, h + 0.02, 0, g);
  const b = mesh(new THREE.SphereGeometry(0.07, 12, 8), glow(color, 4), 0, h - 0.05, 0, g);
  const s = sprite(color, 1.2, 1.2); s.position.y = h - 0.05; g.add(s);
  lightPool(color, 2.4, 0.35, g);
  g.userData.bulb = b; g.userData.halo = s; return g;
}

// ---------- UI drawing helpers for screens ----------
export function iconAlert(g, x, y, r, col = '#ff2a3d') {
  g.save(); g.translate(x, y); g.fillStyle = col; g.shadowColor = col; g.shadowBlur = r * 0.6;
  g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.shadowBlur = 0;
  g.fillStyle = '#fff'; g.fillRect(-r * 0.12, -r * 0.55, r * 0.24, r * 0.7); g.beginPath(); g.arc(0, r * 0.42, r * 0.14, 0, Math.PI * 2); g.fill(); g.restore();
}
export function spinner(g, x, y, r, a, col = '#38e8ff') {
  g.save(); g.translate(x, y); g.lineCap = 'round';
  for (let i = 0; i < 12; i++) { g.globalAlpha = ((i + Math.floor(a * 12)) % 12) / 12; g.strokeStyle = col; g.lineWidth = r * 0.22; const an = i / 12 * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(an) * r * 0.5, Math.sin(an) * r * 0.5); g.lineTo(Math.cos(an) * r, Math.sin(an) * r); g.stroke(); }
  g.restore();
}
export function noWifi(g, x, y, s, col = '#ff2a3d') {
  g.save(); g.translate(x, y); g.strokeStyle = col; g.lineWidth = s * 0.1; g.lineCap = 'round';
  for (let i = 1; i <= 3; i++) { g.beginPath(); g.arc(0, s * 0.35, s * 0.3 * i, -Math.PI * 0.78, -Math.PI * 0.22); g.stroke(); }
  g.fillStyle = col; g.beginPath(); g.arc(0, s * 0.35, s * 0.08, 0, 7); g.fill();
  g.beginPath(); g.moveTo(-s * 0.7, -s * 0.6); g.lineTo(s * 0.7, s * 0.6); g.stroke(); g.restore();
}
