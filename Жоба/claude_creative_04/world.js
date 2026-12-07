import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { rrect, font, rng } from './lib.js';

export const C = {
  blue: 0x2563EB, cyan: 0x38BDF8, white: 0xF8FAFC, orange: 0xFF9500, gold: 0xFFD166, navy: 0x172554,
};
export const F = [0.6, 5.4, 10.0, 14.6]; // floor top heights
export const CEIL = 19.45;
export const IN = { x0: -4.55, x1: 4.55, zb: -2.3, zf: 1.95 };

const M = {}; // shared materials
export function mats() {
  if (M.white) return M;
  M.white = new THREE.MeshStandardMaterial({ color: 0xf4f7fb, roughness: 0.28, metalness: 0.05 });
  M.whiteMatte = new THREE.MeshStandardMaterial({ color: 0xdde7f5, roughness: 0.55 });
  M.wall = new THREE.MeshStandardMaterial({ color: 0xc9d8ee, roughness: 0.6 });
  M.wallDark = new THREE.MeshStandardMaterial({ color: 0xc7d2e2, roughness: 0.7 });
  M.floor = new THREE.MeshStandardMaterial({ color: 0xf2f5fa, roughness: 0.18, metalness: 0.15 });
  M.blue = new THREE.MeshStandardMaterial({ color: C.blue, roughness: 0.3, metalness: 0.2 });
  M.navy = new THREE.MeshStandardMaterial({ color: 0x1e2b4f, roughness: 0.35, metalness: 0.3 });
  M.black = new THREE.MeshStandardMaterial({ color: 0x0b1020, roughness: 0.12, metalness: 0.3 });
  M.dark = new THREE.MeshStandardMaterial({ color: 0x2a3348, roughness: 0.4, metalness: 0.4 });
  M.glowCyan = new THREE.MeshBasicMaterial({ color: 0x7dd8ff });
  M.glowWarm = new THREE.MeshBasicMaterial({ color: 0xffc070 });
  M.eye = new THREE.MeshBasicMaterial({ color: 0x5fe3ff });
  M.wood = new THREE.MeshStandardMaterial({ color: 0xd9a56a, roughness: 0.5 });
  M.orange = new THREE.MeshStandardMaterial({ color: C.orange, roughness: 0.3, metalness: 0.1, emissive: 0x7a3000, emissiveIntensity: 0.25 });
  M.gold = new THREE.MeshStandardMaterial({ color: 0xffc23a, roughness: 0.22, metalness: 0.55, emissive: 0xb86a00, emissiveIntensity: 0.55 });
  M.leaf = new THREE.MeshStandardMaterial({ color: 0x4caf50, roughness: 0.55 });
  M.leaf2 = new THREE.MeshStandardMaterial({ color: 0x7cc96a, roughness: 0.55 });
  M.pot = new THREE.MeshStandardMaterial({ color: 0xf7f7f7, roughness: 0.4 });
  M.metal = new THREE.MeshStandardMaterial({ color: 0x9fb0cc, roughness: 0.22, metalness: 0.9 });
  M.frame = new THREE.MeshStandardMaterial({ color: 0x7f93b8, roughness: 0.18, metalness: 0.95 });
  M.rubber = new THREE.MeshStandardMaterial({ color: 0x333b4d, roughness: 0.8 });
  return M;
}

export function box(w, h, d, mat, x = 0, y = 0, z = 0, cast = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z);
  m.castShadow = cast; m.receiveShadow = true; return m;
}
export function rbox(w, h, d, r, mat) { // rounded box via extrude
  const s = new THREE.Shape(); const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const bv = Math.min(0.06, d * 0.3);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - bv * 2, bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelSegments: 2, curveSegments: 6 });
  g.translate(0, 0, -(d - bv * 2) / 2);
  const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m;
}

// ---------- canvas screens ----------
export function screen(w, h, pxW, pxH, draw) {
  const cv = document.createElement('canvas'); cv.width = pxW; cv.height = pxH;
  const ctx = cv.getContext('2d'); const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  const S = { cv, ctx, tex, mesh, last: null, draw(t) { const r = draw(ctx, t, pxW, pxH); if (r !== false) tex.needsUpdate = true; } };
  return S;
}
export function monitor(w, h, pxW, pxH, draw, M) {
  const g = new THREE.Group();
  const fr = rbox(w + 0.16, h + 0.16, 0.12, 0.08, M.dark); g.add(fr);
  const sc = screen(w, h, pxW, pxH, draw); sc.mesh.position.z = 0.065; g.add(sc.mesh);
  const st = box(0.12, 0.6, 0.08, M.metal, 0, -h / 2 - 0.3, -0.05); g.add(st);
  const ft = box(0.7, 0.04, 0.4, M.metal, 0, -h / 2 - 0.6, 0); g.add(ft);
  g.userData.screen = sc; return g;
}

// ---------- props ----------
export function plant(M, s = 1, seed = 1) {
  const g = new THREE.Group(); const r = rng(seed);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.36, 18), M.pot); pot.position.y = 0.18; pot.castShadow = true; g.add(pot);
  const lg = new THREE.SphereGeometry(0.1, 10, 8);
  for (let i = 0; i < 9; i++) {
    const a = r() * Math.PI * 2, e = 0.3 + r() * 0.5; const L = new THREE.Mesh(lg, r() > 0.5 ? M.leaf : M.leaf2);
    L.scale.set(0.9, 3.2, 0.35); L.position.set(Math.cos(a) * 0.14, 0.55 + e * 0.2, Math.sin(a) * 0.14);
    L.rotation.set(Math.sin(a) * e, 0, -Math.cos(a) * e); L.rotation.y = a; L.castShadow = true; g.add(L);
  }
  g.scale.setScalar(s); return g;
}
export function cart(M, w = 1.0, d = 0.6) {
  const g = new THREE.Group();
  const bed = rbox(w, 0.12, d, 0.05, M.blue); bed.position.y = 0.2; g.add(bed);
  const wg = new THREE.CylinderGeometry(0.08, 0.08, 0.06, 14); wg.rotateZ(Math.PI / 2);
  for (const [x, z] of [[-w / 2 + 0.15, -d / 2 + 0.02], [w / 2 - 0.15, -d / 2 + 0.02], [-w / 2 + 0.15, d / 2 - 0.02], [w / 2 - 0.15, d / 2 - 0.02]]) {
    const wh = new THREE.Mesh(wg, M.rubber); wh.position.set(x, 0.08, z); g.add(wh);
  }
  const h = box(0.04, 0.4, 0.04, M.metal, -w / 2, 0.42, 0); g.add(h);
  const hb = box(0.04, 0.04, d * 0.8, M.metal, -w / 2, 0.62, 0); g.add(hb);
  g.userData.top = 0.27; return g;
}
export function lamp(M) {
  const g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.16, 20), M.dark); g.add(c);
  const l = new THREE.Mesh(new THREE.CircleGeometry(0.3, 20), M.glowWarm); l.rotation.x = Math.PI / 2; l.position.y = -0.085; g.add(l);
  return g;
}

// ---------- lettering textures ----------
export function textTex(w, h, fn) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const ctx = cv.getContext('2d'); fn(ctx, w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// ---------- environment ----------
export function setupRenderer(canvas, W, H) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  r.setPixelRatio(1); r.setSize(W, H, false);
  r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  return r;
}
export function envMap(renderer) {
  const pm = new THREE.PMREMGenerator(renderer); const env = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose(); return env;
}

export function backdrop() {
  // blurred bright room: window light, plants, warm bokeh
  return textTex(1024, 1024, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#dfe9fb'); g.addColorStop(0.55, '#eef1f7'); g.addColorStop(1, '#f6e8d8');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.filter = 'blur(38px)';
    c.fillStyle = 'rgba(255,255,255,0.95)'; c.fillRect(80, 90, 300, 520); c.fillRect(640, 90, 300, 520);
    c.fillStyle = 'rgba(150,190,240,0.55)'; c.fillRect(110, 120, 240, 460); c.fillRect(670, 120, 240, 460);
    c.fillStyle = 'rgba(60,130,70,0.75)';
    for (const [x, y, r] of [[60, 560, 120], [150, 470, 90], [950, 520, 130], [870, 430, 80], [990, 330, 70]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    c.fillStyle = 'rgba(255,190,110,0.8)';
    for (const [x, y, r] of [[300, 760, 50], [760, 720, 60], [520, 800, 36], [880, 780, 40]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    c.filter = 'none';
  });
}
