import * as THREE from 'three';
import { TTFLoader } from 'three/addons/loaders/TTFLoader.js';
import { Font } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { clamp, lerp, k01, sstep, eio, eout, back, track, rng, rrect, font, bounceIn } from './lib.js';
import { mats, box, rbox, screen, monitor, plant, cart, lamp, textTex, setupRenderer, envMap, backdrop, F, CEIL, IN, C } from './world.js';
import { makeRobot, pose } from './robot.js';
import { drawOverlay, SUBS } from './overlay.js';

const W = 1080, H = 1920;
const SAFE = { x0: 65, x1: 880, y0: 250, y1: 1520 };
let renderer, scene, camera, M, fontI;
const S = {}; // scene objects
const actors = []; // {R, fn}
const screens = [];
const important = []; // {name, obj, from, to}

function add(o, parent = scene) { parent.add(o); return o; }

async function loadFont() {
  const json = await new Promise((res, rej) => new TTFLoader().load('Inter-ExtraBold.otf', res, undefined, rej));
  return new Font(json);
}
function text3d(str, size, depth, mat, center = true) {
  const g = new TextGeometry(str, { font: fontI, size, depth, curveSegments: 6, bevelEnabled: true, bevelThickness: depth * 0.18, bevelSize: size * 0.025, bevelSegments: 2 });
  g.computeBoundingBox(); const bb = g.boundingBox;
  if (center) g.translate(-(bb.max.x + bb.min.x) / 2, 0, -depth / 2);
  const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true;
  m.userData.w = bb.max.x - bb.min.x; return m;
}

// ---------------- WORLD ----------------
function buildRoom() {
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(190, 190), new THREE.MeshBasicMaterial({ map: backdrop(), toneMapped: false }));
  bg.position.set(0, 25, -70); add(bg);
  const desk = new THREE.Mesh(new THREE.PlaneGeometry(200, 120), new THREE.MeshStandardMaterial({ color: 0xf3ece4, roughness: 0.32, metalness: 0.05 }));
  desk.rotation.x = -Math.PI / 2; desk.receiveShadow = true; add(desk);
  // decorative blurred objects on the desk
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.2, 3, 30), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 }));
  cup.position.set(-13, 1.5, -6); cup.castShadow = true; add(cup);
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(1.25, 30), new THREE.MeshStandardMaterial({ color: 0x6b3f22, roughness: 0.2 }));
  coffee.rotation.x = -Math.PI / 2; coffee.position.set(-13, 2.95, -6); add(coffee);
  const p1 = plant(M, 6, 7); p1.position.set(14, 0, -10); add(p1);
  const nb = rbox(7, 0.5, 9, 0.3, new THREE.MeshStandardMaterial({ color: 0x9cc4ff, roughness: 0.6 })); nb.rotation.y = 0.4; nb.position.set(12, 0.25, 4); add(nb);
}

function buildPhone() {
  const g = new THREE.Group(); S.phone = g; add(g);
  const Wp = 10.2, Hp = 20.2, R = 1.7, t = 0.5;
  const shape = (w, h, r) => { const s = new THREE.Shape(); const x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r);
    s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
    s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; };
  const outer = shape(Wp, Hp, R); const inner = shape(Wp - 2 * t, Hp - 2 * t, R - t * 0.8);
  outer.holes.push(inner);
  const fg = new THREE.ExtrudeGeometry(outer, { depth: 4.6, bevelEnabled: true, bevelThickness: 0.18, bevelSize: 0.16, bevelSegments: 4, curveSegments: 24 });
  fg.translate(0, Hp / 2, -2.55);
  const frame = new THREE.Mesh(fg, M.frame); frame.castShadow = true; frame.receiveShadow = true; g.add(frame);
  // inner shell (slightly lighter), back plate
  const back = new THREE.Mesh(new THREE.ShapeGeometry(shape(Wp - 0.6, Hp - 0.6, R - 0.3), 24), M.wall); back.position.set(0, Hp / 2, IN.zb - 0.05); back.receiveShadow = true; g.add(back);
  const backOut = new THREE.Mesh(new THREE.ShapeGeometry(shape(Wp, Hp, R), 24), M.frame); backOut.position.set(0, Hp / 2, -2.6); backOut.rotation.y = Math.PI; g.add(backOut);
  // glass rim glow (front edge)
  const rim = new THREE.Mesh(new THREE.ShapeGeometry(shape(Wp - 0.2, Hp - 0.2, R - 0.05), 24), new THREE.MeshBasicMaterial({ color: 0x8fdcff, transparent: true, opacity: 0 }));
  // side buttons
  g.add(box(0.12, 1.6, 0.6, M.frame, Wp / 2 + 0.12, 14.5, 0)); g.add(box(0.12, 1.0, 0.6, M.frame, -Wp / 2 - 0.12, 15.2, 0)); g.add(box(0.12, 1.0, 0.6, M.frame, -Wp / 2 - 0.12, 13.8, 0));
  // dynamic island
  const isl = rbox(2.2, 0.55, 0.12, 0.27, M.black); isl.position.set(0, 19.35, 2.1); g.add(isl);
  // front screen (lock screen) - becomes the portal
  S.lock = screen(Wp - 2 * t + 0.05, Hp - 2 * t + 0.05, 540, 1080, drawLock);
  S.lock.mesh.material.transparent = true; S.lock.mesh.position.set(0, Hp / 2, 2.2); g.add(S.lock.mesh);
  S.lock.mesh.renderOrder = 5; screens.push(S.lock);
  // portal ring
  S.ring = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.0, 64), new THREE.MeshBasicMaterial({ color: 0x9be7ff, transparent: true, opacity: 0, toneMapped: false }));
  S.ring.position.set(0, 10, 2.3); S.ring.renderOrder = 6; g.add(S.ring);
  // front glass (subtle reflection when outside)
  S.glass = new THREE.Mesh(new THREE.PlaneGeometry(Wp - 1, Hp - 1), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.0, roughness: 0.05, metalness: 1, depthWrite: false }));
  S.glass.position.set(0, Hp / 2, 2.25); g.add(S.glass);
}

function drawLock(c, t, w, h) {
  if (S.lockDrawn) return false; S.lockDrawn = true;
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#1e3a8a'); g.addColorStop(0.5, '#2563eb'); g.addColorStop(1, '#38bdf8');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  const r = c.createRadialGradient(w * 0.7, h * 0.72, 10, w * 0.7, h * 0.72, w * 0.8); r.addColorStop(0, 'rgba(255,170,80,0.85)'); r.addColorStop(1, 'rgba(255,170,80,0)');
  c.fillStyle = r; c.fillRect(0, 0, w, h);
  c.globalAlpha = 0.25; c.fillStyle = '#fff';
  for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(w * (0.1 + i * 0.17), h * (0.45 + Math.sin(i) * 0.1), 40 + i * 6, 0, 7); c.fill(); }
  c.globalAlpha = 1; c.fillStyle = '#fff'; c.textAlign = 'center';
  c.font = font(140, 700); c.fillText('09:41', w / 2, 300);
  c.font = font(30, 600); c.fillText('Дүйсенбі, 7 желтоқсан', w / 2, 140);
  c.globalAlpha = 0.85; rrect(c, w / 2 - 90, h - 40, 180, 10, 5); c.fill();
  return true;
}

function slab(y, x0, x1, z0, z1) {
  const g = new THREE.Group();
  const s = box(x1 - x0, 0.3, z1 - z0, M.floor, (x0 + x1) / 2, y - 0.15, (z0 + z1) / 2); g.add(s);
  return g;
}
function glowStrip(x0, x1, y, z) { const b = box(x1 - x0, 0.06, 0.06, M.glowCyan, (x0 + x1) / 2, y, z, false); return b; }

function buildFloors() {
  const fl = new THREE.Group(); S.floors = fl; add(fl);
  // floor 0 base
  fl.add(slab(F[0], IN.x0, IN.x1, IN.zb, IN.zf));
  // floor 1 with stair opening at back-left
  fl.add(slab(F[1], IN.x0, IN.x1, -1.1, IN.zf)); fl.add(slab(F[1], -2.55, IN.x1, IN.zb, -1.1));
  fl.add(slab(F[2], IN.x0, IN.x1, IN.zb, IN.zf));
  fl.add(slab(F[3], IN.x0, IN.x1, IN.zb, IN.zf));
  S.strips = [];
  for (let i = 1; i < 4; i++) { const s = glowStrip(IN.x0, IN.x1, F[i] - 0.33, IN.zf + 0.02); fl.add(s); S.strips.push(s); }
  // ceiling glow strip under each slab front
  for (let i = 1; i < 4; i++) { const s = box(IN.x1 - IN.x0 - 0.4, 0.03, 0.25, M.glowWarm, 0, F[i] - 0.32, IN.zf - 0.4, false); fl.add(s); }
  // back wall panels per floor
  for (let i = 0; i < 4; i++) {
    const y0 = F[i], y1 = i < 3 ? F[i + 1] - 0.3 : CEIL;
    for (let k = 0; k < 4; k++) { const p = box(2.18, y1 - y0 - 0.12, 0.06, k % 2 ? M.wall : M.whiteMatte, IN.x0 + 1.14 + k * 2.27, (y0 + y1) / 2, IN.zb + 0.04, false); fl.add(p); }
  }
  // stairs floor0 -> floor1 (back-left)
  const n = 12;
  for (let i = 0; i < n; i++) {
    const x = -1.0 - i * 0.285, y = F[0] + (i + 1) * (F[1] - F[0]) / n;
    fl.add(box(0.3, 0.12, 1.1, M.white, x, y - 0.06, -1.7));
    fl.add(box(0.3, (F[1] - F[0]) / n, 1.1, M.wallDark, x, y - (F[1] - F[0]) / n / 2 - 0.06, -1.7, false));
  }
  { const rl = box(4.4, 0.05, 0.05, M.glowCyan, -2.7, 3.15, -1.12, false); rl.rotation.z = -0.93; fl.add(rl); }
  // lamps
  for (let i = 0; i < 4; i++) { const y = i < 3 ? F[i + 1] - 0.38 : CEIL - 0.1; for (const x of [-2.4, 2.4]) { const l = lamp(M); l.position.set(x, y, -0.2); fl.add(l); } }
  // plants
  const pl = [[-4.0, F[3], -1.6, 1.1, 3], [4.0, F[2], -1.7, 1.0, 4], [-0.2, F[2], -1.7, 0.9, 5], [3.9, F[1], -1.7, 1.1, 6], [-4.0, F[0], 1.2, 1.0, 8], [4.0, F[3], -1.6, 0.8, 9]];
  for (const [x, y, z, s, sd] of pl) { const p = plant(M, s, sd); p.position.set(x, y, z); fl.add(p); }
  // lights
  const hemi = new THREE.HemisphereLight(0xcfe0ff, 0xffd9b0, 0.62); add(hemi);
  const key = new THREE.DirectionalLight(0xfff4e8, 2.9); key.position.set(9, 26, 22); key.target.position.set(0, 9, 0); add(key); add(key.target);
  key.castShadow = true; key.shadow.mapSize.set(1536, 1536); const sc = key.shadow.camera; sc.left = -12; sc.right = 12; sc.top = 14; sc.bottom = -14; sc.near = 5; sc.far = 70;
  key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02; key.shadow.radius = 3;
  S.key = key;
  S.warm = [];
  for (let i = 0; i < 4; i++) { const y = i < 3 ? F[i + 1] - 0.9 : CEIL - 0.7; const p = new THREE.PointLight(0xffa64d, 11, 8, 1.5); p.position.set(0, y, 0.6); add(p); S.warm.push(p); }
  S.cyanL = new THREE.PointLight(0x58c8ff, 0, 14, 1.5); S.cyanL.position.set(0, 9, 2.5); add(S.cyanL);
}

// ---------- stations ----------
const thumbs = [['#ff9a3c', '#ffd166'], ['#38bdf8', '#2563eb'], ['#a78bfa', '#f472b6'], ['#34d399', '#2563eb'], ['#f97316', '#e11d48']];
function thumb(c, x, y, w, h, i) {
  const [a, b] = thumbs[i % thumbs.length]; const g = c.createLinearGradient(x, y, x, y + h); g.addColorStop(0, a); g.addColorStop(1, b);
  c.fillStyle = g; c.fillRect(x, y, w, h);
  c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.arc(x + w * 0.72, y + h * 0.32, h * 0.13, 0, 7); c.fill();
  c.fillStyle = 'rgba(20,40,80,0.45)'; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x + w * 0.35, y + h * 0.45); c.lineTo(x + w * 0.6, y + h * 0.75); c.lineTo(x + w * 0.8, y + h * 0.55); c.lineTo(x + w, y + h); c.fill();
}

function buildEditor() {
  const T0 = 4.55;
  const draw = (c, t, w, h) => {
    if (S.edLast === Math.round(t * 30) || (t > 6.8 && S.edDone)) return false; S.edLast = Math.round(t * 30); if (t > 6.8) S.edDone = true;
    c.fillStyle = '#0f172a'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#1e293b'; c.fillRect(0, 0, w, 28); c.fillStyle = '#38bdf8'; c.font = font(16, 700); c.fillText('VIDEO EDITOR', 14, 20);
    // preview
    const px = 18, py = 40, pw = 380, ph = 214; const n = clamp(Math.floor((t - T0) / 0.32) + 1, 0, 5); const done = t > 5.95;
    if (done) { thumb(c, px, py, pw, ph, 0); c.fillStyle = 'rgba(255,255,255,0.9)'; c.font = font(26, 800); c.fillText('✓ ДАЙЫН', px + 14, py + 36); }
    else if (n > 0) { thumb(c, px, py, pw, ph, n - 1); }
    else { c.fillStyle = '#1e293b'; c.fillRect(px, py, pw, ph); }
    c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); const cx = px + pw / 2, cy = py + ph / 2; c.moveTo(cx - 16, cy - 22); c.lineTo(cx + 22, cy); c.lineTo(cx - 16, cy + 22); c.fill();
    // side panel: effects
    const fx = ['Transition', 'Zoom', 'Color', 'Text', 'Music'];
    for (let i = 0; i < 5; i++) { const on = t > T0 + 0.5 + i * 0.22; c.fillStyle = on ? '#2563eb' : '#1e293b'; rrect(c, 414, 42 + i * 42, 206, 34, 8); c.fill(); c.fillStyle = on ? '#fff' : '#64748b'; c.font = font(17, 700); c.fillText(fx[i], 430, 65 + i * 42); }
    // timeline
    c.fillStyle = '#111827'; c.fillRect(0, 266, w, h - 266);
    for (let r = 0; r < 3; r++) { c.fillStyle = '#1f2937'; c.fillRect(12, 280 + r * 36, w - 24, 28); }
    for (let i = 0; i < n; i++) {
      const k = clamp((t - (T0 + i * 0.32)) / 0.2); const x = 14 + i * 120; const y = 282;
      c.save(); c.globalAlpha = k; thumb(c, x, y - (1 - k) * 20, 114, 24, i); c.restore();
      c.fillStyle = ['#f59e0b', '#38bdf8', '#a78bfa', '#34d399', '#f472b6'][i]; c.fillRect(x, 318, 80 + (i % 2) * 30, 24);
      c.fillStyle = '#22c55e'; c.fillRect(x + 10, 354, 100, 22);
    }
    const ph2 = 14 + ((t - T0) * 260) % (w - 30); c.fillStyle = '#ff9500'; c.fillRect(ph2, 270, 3, 112);
    return true;
  };
  const mon = monitor(3.0, 1.88, 640, 400, draw, M); mon.position.set(-2.15, F[2] + 1.85, -1.85); add(mon);
  screens.push(mon.userData.screen); S.edMon = mon;
  const desk = box(3.8, 0.12, 1.2, M.white, -2.2, F[2] + 0.75, -1.35); add(desk);
  add(box(0.1, 0.75, 1.0, M.white, -3.95, F[2] + 0.37, -1.35)); add(box(0.1, 0.75, 1.0, M.white, -0.45, F[2] + 0.37, -1.35));
  const kb = box(0.9, 0.04, 0.3, M.dark, -2.8, F[2] + 0.83, -1.05); add(kb);
  const chair = rbox(0.6, 0.12, 0.6, 0.08, M.orange); chair.position.set(-3.3, F[2] + 0.5, -0.45); add(chair);
  add(box(0.08, 0.5, 0.08, M.metal, -3.3, F[2] + 0.25, -0.45));
  // floating 3D video cards (carried)
  S.cards = [];
  for (let i = 0; i < 4; i++) {
    const tx = textTex(256, 160, (c, w, h) => { thumb(c, 0, 0, w, h, i); c.strokeStyle = '#fff'; c.lineWidth = 10; c.strokeRect(0, 0, w, h); });
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.4, 0.05), [M.white, M.white, M.white, M.white, new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }), M.white]);
    m.castShadow = true; add(m); m.visible = false; S.cards.push(m);
  }
}

function buildAnimator() {
  const T0 = 6.5;
  const draw = (c, t, w, h) => {
    const f = Math.round(t * 30); if (S.anLast === f || (t > 9 && S.anDone) ) return false; S.anLast = f; if (t > 9) S.anDone = true;
    c.fillStyle = '#1a1f3a'; c.fillRect(0, 0, w, h);
    const g = c.createLinearGradient(0, 30, 0, 280); g.addColorStop(0, '#c4b5fd'); g.addColorStop(1, '#fbcfe8'); c.fillStyle = g; rrect(c, 20, 34, 400, 250, 10); c.fill();
    c.fillStyle = '#1e293b'; c.fillRect(0, 0, w, 26); c.fillStyle = '#f472b6'; c.font = font(15, 700); c.fillText('ANIMATION', 12, 18);
    // character: sketch -> color -> alive
    const sk = clamp((t - T0) / 0.6), col = clamp((t - T0 - 0.6) / 0.4), live = clamp((t - T0 - 1.0) / 0.3);
    const cx = 220, cy = 175 + (live > 0 ? -Math.abs(Math.sin((t - T0) * 6)) * 14 * live : 0);
    c.save(); c.lineWidth = 5; c.strokeStyle = '#334155'; c.lineCap = 'round';
    // body
    if (col > 0) { c.globalAlpha = col; c.fillStyle = '#ff9500'; rrect(c, cx - 42, cy - 10, 84, 90, 36); c.fill(); c.fillStyle = '#ffe0bd'; c.beginPath(); c.arc(cx, cy - 46, 46, 0, 7); c.fill(); c.globalAlpha = 1; }
    c.setLineDash([400]); c.lineDashOffset = 400 * (1 - sk);
    c.beginPath(); c.arc(cx, cy - 46, 46, 0, 7); c.stroke(); rrect(c, cx - 42, cy - 10, 84, 90, 36); c.stroke();
    c.setLineDash([]);
    if (sk > 0.6) { c.fillStyle = '#334155'; c.beginPath(); c.arc(cx - 15, cy - 50, 6, 0, 7); c.arc(cx + 15, cy - 50, 6, 0, 7); c.fill(); c.beginPath(); c.arc(cx, cy - 36, 12, 0.2, Math.PI - 0.2); c.stroke(); }
    // arms (wave)
    const wa = live * Math.sin((t - T0) * 12) * 0.6;
    c.save(); c.translate(cx + 40, cy + 5); c.rotate(-1.2 - wa); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -48 * sk); c.stroke(); c.restore();
    c.beginPath(); c.moveTo(cx - 40, cy + 5); c.lineTo(cx - 70 * sk, cy + 40 * sk); c.stroke();
    c.restore();
    // keyframes
    c.fillStyle = '#0f1429'; c.fillRect(0, 300, w, h - 300);
    for (let i = 0; i < 12; i++) { const on = t > T0 + i * 0.13; c.fillStyle = on ? '#f472b6' : '#334155'; c.save(); c.translate(30 + i * 48, 340); c.rotate(Math.PI / 4); c.fillRect(-8, -8, 16, 16); c.restore(); }
    c.strokeStyle = '#38bdf8'; c.lineWidth = 3; c.beginPath(); for (let x = 0; x < w; x += 6) c.lineTo(x, 375 - Math.sin(x * 0.03 + t * 4) * 12 * live); c.stroke();
    // tools
    const tools = ['#ff9500', '#38bdf8', '#f472b6', '#34d399', '#ffd166'];
    tools.forEach((cl, i) => { c.fillStyle = cl; c.beginPath(); c.arc(462 + (i % 2) * 70, 60 + Math.floor(i / 2) * 64, 22, 0, 7); c.fill(); });
    return true;
  };
  const mon = monitor(2.7, 1.8, 600, 400, draw, M); mon.position.set(2.2, F[2] + 1.85, -1.85); add(mon);
  screens.push(mon.userData.screen); S.anMon = mon;
  add(box(3.4, 0.12, 1.1, M.white, 2.2, F[2] + 0.75, -1.35));
  add(box(0.1, 0.75, 0.9, M.white, 0.6, F[2] + 0.37, -1.35)); add(box(0.1, 0.75, 0.9, M.white, 3.8, F[2] + 0.37, -1.35));
  // tablet + stylus carried by animator robot
  S.tablet = rbox(0.5, 0.34, 0.04, 0.04, M.dark); add(S.tablet);
  const tscr = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.28), new THREE.MeshBasicMaterial({ color: 0x9bd8ff })); tscr.position.z = 0.025; S.tablet.add(tscr);
  // mini 3D character assembled from parts (on a small turntable)
  const ch = new THREE.Group(); S.char = ch; ch.position.set(1.55, F[2] + 0.0, 0.25); add(ch);
  const tt = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.12, 30), M.white); tt.position.y = 0.06; tt.receiveShadow = true; ch.add(tt);
  const ttg = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.02, 6, 40), M.glowCyan); ttg.rotation.x = Math.PI / 2; ttg.position.y = 0.1; ch.add(ttg);
  const pink = new THREE.MeshStandardMaterial({ color: 0xff7aa8, roughness: 0.35 });
  const skin = new THREE.MeshStandardMaterial({ color: 0xffd9b8, roughness: 0.5 });
  const purple = new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.35 });
  const parts = {};
  parts.body = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.22, 6, 16), pink); parts.body.userData.home = [0, 0.45, 0];
  parts.head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16), skin); parts.head.userData.home = [0, 0.86, 0];
  const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), M.black); e1.position.set(-0.07, 0.03, 0.2); parts.head.add(e1); const e2 = e1.clone(); e2.position.x = 0.07; parts.head.add(e2);
  const sm = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 12, Math.PI), M.black); sm.rotation.z = Math.PI; sm.position.set(0, -0.05, 0.2); parts.head.add(sm);
  parts.hat = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.32, 20), purple); parts.hat.userData.home = [0, 1.18, 0];
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), M.gold); pom.position.y = 0.17; parts.hat.add(pom);
  parts.armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.2, 4, 8), pink); parts.armL.userData.home = [-0.26, 0.55, 0];
  parts.armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.2, 4, 8), pink); parts.armR.userData.home = [0.26, 0.55, 0];
  for (const k in parts) { parts[k].castShadow = true; ch.add(parts[k]); }
  S.parts = parts;
  // orbiting shapes
  S.shapes = new THREE.Group(); S.shapes.position.set(1.55, F[2] + 1.0, 0.25); add(S.shapes);
  const sg = [new THREE.TorusGeometry(0.12, 0.045, 10, 24), new THREE.ConeGeometry(0.11, 0.22, 16), new THREE.BoxGeometry(0.17, 0.17, 0.17), new THREE.OctahedronGeometry(0.13), new THREE.SphereGeometry(0.1, 14, 10), new THREE.TorusKnotGeometry(0.08, 0.03, 40, 6)];
  const sc = [0xff9500, 0x38bdf8, 0xffd166, 0xa78bfa, 0xf472b6, 0x34d399];
  sg.forEach((g, i) => { const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: sc[i], roughness: 0.25, metalness: 0.2, emissive: sc[i], emissiveIntensity: 0.15 })); m.castShadow = true; S.shapes.add(m); });
  const ringG = new THREE.TorusGeometry(0.95, 0.012, 6, 80);
  S.animRings = [0, 1].map(i => { const r = new THREE.Mesh(ringG, M.glowCyan); r.rotation.set(Math.PI / 2 + i * 0.5, i * 0.6, 0); S.shapes.add(r); return r; });
}

function buildWeb() {
  const T0 = 8.6;
  const lessons = ['Claude-ты қолдану', 'Видео монтаж', 'Анимациялық видео', 'Субтитрлер мен эффектілер', 'Сайт жасау'];
  const draw = (c, t, w, h) => {
    const f = Math.round(t * 30); if (S.wbLast === f) return false;
    const mode = t > 26.75 ? 'class' : 'web';
    if ((t > 10.8 && t < 26.6 && S.wbDoneW) || (t > 31.4 && S.wbDoneC)) return false;
    S.wbLast = f; if (t > 10.8 && t < 26.6) S.wbDoneW = true; if (t > 31.4) S.wbDoneC = true;
    if (mode === 'class') {
      // lesson board
      c.fillStyle = '#0f2a5c'; c.fillRect(0, 0, w, h);
      const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#2563eb'); g.addColorStop(1, '#38bdf8'); c.fillStyle = g; c.fillRect(0, 0, w, 76);
      c.fillStyle = '#fff'; c.font = font(40, 800); c.textAlign = 'left'; c.fillText('Қазақша курс', 26, 52);
      c.fillStyle = '#ffd166'; c.font = font(24, 700); c.textAlign = 'right'; c.fillText('қадам-қадамымен', w - 24, 50); c.textAlign = 'left';
      for (let i = 0; i < 5; i++) {
        const a = T0c + i * 0.72; const k = eout(k01(t, a, a + 0.3)); if (k <= 0) continue;
        const y = 96 + i * 74; c.save(); c.globalAlpha = k; c.translate((1 - k) * 60, 0);
        c.fillStyle = 'rgba(255,255,255,0.96)'; rrect(c, 24, y, w - 48, 62, 14); c.fill();
        c.fillStyle = '#2563eb'; rrect(c, 34, y + 9, 44, 44, 10); c.fill(); c.fillStyle = '#fff'; c.font = font(28, 800); c.textAlign = 'center'; c.fillText(String(i + 1), 56, y + 42); c.textAlign = 'left';
        c.fillStyle = '#172554'; c.font = font(30, 800); c.fillText(lessons[i], 94, y + 42);
        const dn = k01(t, a + 0.45, a + 0.65); if (dn > 0) { c.fillStyle = '#22c55e'; c.beginPath(); c.arc(w - 64, y + 31, 20 * back(dn), 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.moveTo(w - 74, y + 31); c.lineTo(w - 66, y + 39); c.lineTo(w - 53, y + 23); c.stroke(); }
        c.restore();
      }
      return true;
    }
    c.fillStyle = '#f8fafc'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#e2e8f0'; c.fillRect(0, 0, w, 40); ['#ef4444', '#f59e0b', '#22c55e'].forEach((cl, i) => { c.fillStyle = cl; c.beginPath(); c.arc(22 + i * 22, 20, 7, 0, 7); c.fill(); });
    c.fillStyle = '#fff'; rrect(c, 100, 9, 420, 22, 11); c.fill();
    const el = n => k01(t, n, n + 0.25);
    // empty grid hint
    if (t < T0 + 0.3) { c.strokeStyle = '#cbd5e1'; c.setLineDash([10, 8]); c.lineWidth = 3; rrect(c, 30, 60, w - 60, h - 90, 16); c.stroke(); c.setLineDash([]); }
    let k = el(T0 + 0.25); if (k > 0) { c.globalAlpha = k; c.fillStyle = '#172554'; c.fillRect(0, 40, w, 52); c.fillStyle = '#fff'; c.font = font(22, 800); c.fillText('MySite', 24, 74); c.font = font(16, 600); ['Басты', 'Курс', 'Байланыс'].forEach((s, i) => c.fillText(s, 360 + i * 110, 72)); c.globalAlpha = 1; }
    k = el(T0 + 0.55); if (k > 0) { c.globalAlpha = k; thumb(c, 370, 110 + (1 - k) * 30, 320, 180, 1); c.globalAlpha = 1; }
    k = el(T0 + 0.8); if (k > 0) { c.globalAlpha = k; c.fillStyle = '#172554'; c.font = font(38, 800); c.fillText('Жаңа', 30, 160); c.fillText('сайт', 30, 206); c.fillStyle = '#64748b'; c.font = font(18, 600); c.fillText('Қарапайым әрі әдемі', 30, 240); c.globalAlpha = 1; }
    k = el(T0 + 1.15); if (k > 0) { const s = back(k); c.save(); c.translate(110, 280); c.scale(s, s); c.fillStyle = '#ff9500'; rrect(c, -80, -24, 160, 48, 24); c.fill(); c.fillStyle = '#fff'; c.font = font(20, 800); c.textAlign = 'center'; c.fillText('Бастау', 0, 7); c.restore(); c.textAlign = 'left'; }
    for (let i = 0; i < 3; i++) { k = el(T0 + 1.35 + i * 0.15); if (k > 0) { c.globalAlpha = k; c.fillStyle = '#fff'; c.shadowColor = 'rgba(0,0,0,0.15)'; c.shadowBlur = 12; rrect(c, 30 + i * 226, 330 + (1 - k) * 20, 206, 110, 14); c.fill(); c.shadowBlur = 0; thumb(c, 42 + i * 226, 342 + (1 - k) * 20, 60, 60, i + 2); c.fillStyle = '#334155'; c.fillRect(112 + i * 226, 352, 100, 12); c.fillStyle = '#94a3b8'; c.fillRect(112 + i * 226, 376, 80, 10); c.globalAlpha = 1; } }
    return true;
  };
  const T0c = 27.0;
  const mon = monitor(4.4, 2.86, 720, 468, draw, M); mon.position.set(0.9, F[1] + 2.0, -1.95); add(mon);
  mon.children.filter(c => c.geometry && c.geometry.type === 'BoxGeometry').forEach(c => c.visible = false);
  screens.push(mon.userData.screen); S.webMon = mon;
  // dev desk + laptop
  add(box(1.6, 0.1, 0.9, M.white, -1.6, F[1] + 0.72, 0.3)); add(box(0.08, 0.72, 0.8, M.white, -2.35, F[1] + 0.36, 0.3)); add(box(0.08, 0.72, 0.8, M.white, -0.85, F[1] + 0.36, 0.3));
  const lap = new THREE.Group(); lap.position.set(-1.6, F[1] + 0.78, 0.35); add(lap);
  lap.add(box(0.7, 0.03, 0.45, M.metal)); const lid = box(0.7, 0.45, 0.03, M.metal, 0, 0.22, -0.22); lid.rotation.x = 0.25; lap.add(lid);
  const ls = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.38), new THREE.MeshBasicMaterial({ color: 0x172554 })); ls.position.set(0, 0.22, -0.2); ls.rotation.x = 0.25; ls.rotation.y = Math.PI; lap.add(ls);
  const code = textTex(128, 80, (c) => { c.fillStyle = '#172554'; c.fillRect(0, 0, 128, 80); c.fillStyle = '#38bdf8'; c.font = '700 34px monospace'; c.fillText('</>', 30, 52); });
  ls.material = new THREE.MeshBasicMaterial({ map: code });
  // 3D blocks brought to the site
  const mkBlock = (w, h, mat) => { const b = rbox(w, h, 0.08, 0.05, mat); b.visible = false; add(b); return b; };
  S.blkHeader = mkBlock(1.3, 0.26, M.navy);
  S.blkImage = (() => { const tx = textTex(256, 150, (c, w, h) => thumb(c, 0, 0, w, h, 1)); const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.55, 0.06), [M.white, M.white, M.white, M.white, new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }), M.white]); m.castShadow = true; m.visible = false; add(m); return m; })();
  S.blkButton = mkBlock(0.6, 0.2, M.orange);
  S.blkCards = [0, 1, 2].map(() => mkBlock(0.42, 0.3, M.white));
  // mini crane on floor 1 right
  const cr = new THREE.Group(); cr.position.set(3.75, F[1], 0.9); add(cr); S.crane1 = cr;
  cr.add(box(0.5, 0.15, 0.5, M.orange, 0, 0.07, 0)); cr.add(box(0.12, 2.9, 0.12, M.orange, 0, 1.5, 0));
  const arm = new THREE.Group(); arm.position.y = 2.95; cr.add(arm); S.crane1arm = arm;
  arm.add(box(2.6, 0.1, 0.1, M.orange, -1.1, 0, 0)); arm.add(box(0.4, 0.2, 0.2, M.dark, 0.35, 0, 0));
  const cable = box(0.015, 1, 0.015, M.dark, -2.0, -0.5, 0, false); arm.add(cable); S.crane1cable = cable;
  // mobile mockup
  const mm = new THREE.Group(); S.mobile = mm; mm.position.set(-0.95, F[1] + 1.55, -1.7); add(mm);
  mm.add(rbox(0.72, 1.4, 0.07, 0.12, M.dark));
  const mt = textTex(150, 290, (c, w, h) => { c.fillStyle = '#f8fafc'; c.fillRect(0, 0, w, h); c.fillStyle = '#172554'; c.fillRect(0, 0, w, 34); c.fillStyle = '#fff'; c.font = font(16, 800); c.fillText('MySite', 10, 23); thumb(c, 10, 44, 130, 80, 1); c.fillStyle = '#172554'; c.font = font(20, 800); c.fillText('Жаңа сайт', 10, 152); c.fillStyle = '#ff9500'; rrect(c, 10, 166, 100, 30, 15); c.fill(); c.fillStyle = '#fff'; c.font = font(13, 800); c.fillText('Бастау', 32, 186); c.fillStyle = '#e2e8f0'; rrect(c, 10, 208, 130, 70, 10); c.fill(); });
  const mp = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 1.3), new THREE.MeshBasicMaterial({ map: mt, toneMapped: false })); mp.position.z = 0.04; mm.add(mp);
  mm.scale.setScalar(0.001);
  // classroom desks (appear in scene 10)
  S.desks = [];
  for (let i = 0; i < 4; i++) { const d = new THREE.Group(); d.add(box(0.75, 0.07, 0.45, M.wood, 0, 0.5, 0)); d.add(box(0.06, 0.5, 0.06, M.metal, -0.3, 0.25, 0)); d.add(box(0.06, 0.5, 0.06, M.metal, 0.3, 0.25, 0)); d.add(box(0.3, 0.02, 0.22, M.white, 0, 0.545, 0.02)); add(d); d.scale.setScalar(0.001); S.desks.push(d); }
}

function buildTop() {
  // sign panel on back wall of floor 3
  const sign = new THREE.Group(); sign.position.set(0, F[3] + 2.6, IN.zb + 0.25); add(sign); S.sign = sign;
  S.signPanel = rbox(6.6, 1.9, 0.25, 0.6, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, emissive: 0xdff3ff, emissiveIntensity: 0.15 }));
  sign.add(S.signPanel);
  S.signGlow = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 2.9), new THREE.MeshBasicMaterial({ map: textTex(256, 128, (c, w, h) => { c.filter = 'blur(10px)'; c.strokeStyle = '#38bdf8'; c.lineWidth = 14; rrect(c, 22, 22, w - 44, h - 44, 34); c.stroke(); }), transparent: true, opacity: 0.55, toneMapped: false, depthWrite: false }));
  S.signGlow.position.z = 0.02; sign.add(S.signGlow);
  // burst symbol
  const burst = new THREE.Group(); S.burst = burst;
  const rg = new THREE.CapsuleGeometry(0.075, 0.42, 4, 10);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + (i % 2) * 0.08; const m = new THREE.Mesh(rg, M.orange); m.position.set(Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0); m.rotation.z = a - Math.PI / 2; m.scale.y = i % 3 === 0 ? 1.08 : 0.9; m.castShadow = true; burst.add(m); }
  add(burst);
  // letters
  S.letters = []; const word = 'Claude'; const mat = new THREE.MeshStandardMaterial({ color: 0x172554, roughness: 0.25, metalness: 0.3 });
  const ms = word.split('').map(ch => text3d(ch, 0.78, 0.26, mat, false));
  let x = 0; const adv = []; ms.forEach((m, i) => { adv.push(x); x += m.userData.w + (i === 0 ? 0.05 : 0.07); });
  const total = x; ms.forEach((m, i) => { m.userData.home = [-1.25 + adv[i] - total / 2 + 1.25 + 0.75, -0.48, 0.2]; add(m); S.letters.push(m); });
  // top desk with laptop robot
  add(box(1.8, 0.1, 0.8, M.white, 0.4, F[3] + 0.72, 0.55)); add(box(0.08, 0.72, 0.7, M.white, -0.45, F[3] + 0.36, 0.55)); add(box(0.08, 0.72, 0.7, M.white, 1.25, F[3] + 0.36, 0.55));
  const lap = new THREE.Group(); lap.position.set(0.4, F[3] + 0.78, 0.65); add(lap);
  lap.add(box(0.7, 0.03, 0.45, M.metal)); const lid = box(0.7, 0.45, 0.03, M.metal, 0, 0.22, 0.22); lid.rotation.x = -0.25; lap.add(lid);
  const logoDot = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), M.orange); logoDot.position.set(0, 0.22, 0.24); logoDot.rotation.x = -0.25; lap.add(logoDot);
}

function buildStage() {
  // floor 0 platform
  const pf = new THREE.Group(); pf.position.set(0.3, F[0], 0.35); add(pf); S.platform = pf;
  const d = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.75, 0.22, 48), M.white); d.position.y = 0.11; d.receiveShadow = true; d.castShadow = true; pf.add(d);
  S.pfRing = new THREE.Mesh(new THREE.TorusGeometry(2.62, 0.035, 8, 80), M.glowCyan.clone()); S.pfRing.rotation.x = Math.PI / 2; S.pfRing.position.y = 0.22; pf.add(S.pfRing);
  // conveyor at back right
  const cv = new THREE.Group(); cv.position.set(2.5, F[0], -1.65); add(cv);
  cv.add(box(3.6, 0.35, 0.6, M.dark, 0, 0.18, 0));
  const beltT = textTex(256, 32, (c, w, h) => { c.fillStyle = '#334155'; c.fillRect(0, 0, w, h); c.fillStyle = '#475569'; for (let i = 0; i < w; i += 32) c.fillRect(i, 0, 14, h); });
  beltT.wrapS = THREE.RepeatWrapping; beltT.repeat.set(4, 1); S.beltT = beltT;
  const belt = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.55), new THREE.MeshStandardMaterial({ map: beltT, roughness: 0.6 })); belt.rotation.x = -Math.PI / 2; belt.position.y = 0.37; cv.add(belt);
  S.cvBoxes = [0, 1, 2, 3].map(i => { const b = box(0.36, 0.3, 0.36, [M.blue, M.orange, M.white, M.blue][i], 0, 0.53, 0); cv.add(b); return b; });
  // big crane floor0 right
  const cr = new THREE.Group(); cr.position.set(4.0, F[0], 1.3); add(cr); S.crane0 = cr;
  cr.add(box(0.6, 0.18, 0.6, M.orange, 0, 0.09, 0)); cr.add(box(0.14, 4.1, 0.14, M.orange, 0, 2.1, 0));
  const arm = new THREE.Group(); arm.position.y = 4.1; cr.add(arm); S.crane0arm = arm;
  arm.add(box(3.2, 0.12, 0.12, M.orange, -1.3, 0, 0)); arm.add(box(0.45, 0.22, 0.22, M.dark, 0.45, 0, 0));
  S.crane0cable = box(0.02, 1, 0.02, M.dark, -2.4, -0.5, 0, false); arm.add(S.crane0cable);
  S.crane0hook = box(0.2, 0.1, 0.1, M.dark, -2.4, -1, 0, false); arm.add(S.crane0hook);

  // 500 000 ₸
  const gold = M.gold; const dg = new THREE.Group(); S.money = dg; dg.position.set(0.3, F[0] + 0.24, 0.95); add(dg);
  const glyphs = ['5', '0', '0', '0', '0', '0', '₸']; S.digits = [];
  const ms = glyphs.map(g => text3d(g, 0.74, 0.36, gold, false));
  let x = 0; const pos = []; ms.forEach((m, i) => { pos.push(x); x += m.userData.w + (i === 2 ? 0.42 : i === 5 ? 0.3 : 0.08); });
  ms.forEach((m, i) => { m.userData.home = [pos[i] - x / 2 + 0.04, 0, 0]; dg.add(m); S.digits.push(m); });
  S.moneyW = x;
  // carts for digits
  S.carts0 = [0, 1].map(() => { const c = cart(M, 2.2, 0.8); add(c); return c; });

  // price plaque 3 990 ₸
  const pq = new THREE.Group(); S.plaque = pq; add(pq);
  const inner = new THREE.Group(); pq.add(inner); S.plaqueInner = inner; // pivot at bottom
  const plate = rbox(5.0, 1.9, 0.32, 0.45, new THREE.MeshStandardMaterial({ color: C.blue, roughness: 0.25, metalness: 0.3 })); plate.position.y = 0.95; inner.add(plate);
  const edge = rbox(5.2, 2.1, 0.2, 0.5, M.orange); edge.position.set(0, 0.95, -0.08); inner.add(edge);
  const wm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0.1, emissive: 0xffffff, emissiveIntensity: 0.18 });
  const pt = text3d('3 990 ₸', 0.78, 0.2, wm); pt.position.set(0, 0.42, 0.18); inner.add(pt);
  S.pcart = cart(M, 2.6, 1.0); add(S.pcart);

  // gift box
  const gift = new THREE.Group(); S.gift = gift; add(gift);
  const gm = new THREE.MeshStandardMaterial({ color: C.blue, roughness: 0.3, metalness: 0.15 });
  const gb = rbox(1.5, 1.2, 1.5, 0.1, gm); gb.position.y = 0.6; gift.add(gb);
  const rib = M.gold;
  gift.add(box(0.22, 1.22, 1.52, rib, 0, 0.6, 0)); gift.add(box(1.52, 1.22, 0.22, rib, 0, 0.6, 0));
  const lid = new THREE.Group(); lid.position.y = 1.2; gift.add(lid); S.lid = lid;
  const lb = rbox(1.66, 0.3, 1.66, 0.1, gm); lb.position.y = 0.15; lid.add(lb);
  lid.add(box(0.24, 0.32, 1.68, rib, 0, 0.15, 0)); lid.add(box(1.68, 0.32, 0.24, rib, 0, 0.15, 0));
  const bow = new THREE.TorusGeometry(0.22, 0.07, 10, 24);
  for (const s of [-1, 1]) { const b = new THREE.Mesh(bow, rib); b.position.set(s * 0.2, 0.42, 0); b.rotation.set(0, Math.PI / 2, s * 0.5); b.scale.set(1, 0.7, 1); lid.add(b); }
  S.gcart = cart(M, 2.0, 1.8); add(S.gcart);
  // guide book
  const cover = textTex(600, 800, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#172554'); g.addColorStop(1, '#2563eb'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(56,189,248,0.25)'; c.beginPath(); c.arc(w * 0.8, h * 0.15, 200, 0, 7); c.fill();
    // burst
    c.save(); c.translate(90, 100); c.strokeStyle = '#ff9500'; c.lineWidth = 14; c.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.beginPath(); c.moveTo(Math.cos(a) * 14, Math.sin(a) * 14); c.lineTo(Math.cos(a) * 44, Math.sin(a) * 44); c.stroke(); } c.restore();
    c.fillStyle = '#fff'; c.font = font(44, 800); c.fillText('Claude', 150, 116);
    c.fillStyle = '#ffd166'; c.font = font(30, 800); c.fillText('ГАЙД', 44, 220);
    c.fillStyle = '#fff'; c.font = font(64, 900); c.fillText('Claude арқылы', 44, 320);
    c.fillStyle = '#ffd166'; c.font = font(104, 900); c.fillText('500 000 ₸', 40, 440);
    c.fillStyle = '#fff'; c.font = font(64, 900); c.fillText('қалай таптым?', 44, 530);
    c.fillStyle = '#ff9500'; rrect(c, 44, 620, 340, 76, 38); c.fill(); c.fillStyle = '#fff'; c.font = font(38, 800); c.fillText('Жеке тәжірибем', 64, 671);
  });
  const book = new THREE.Group(); S.book = book; add(book);
  const bm = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.0, 0.16), [M.white, M.white, M.white, M.white, new THREE.MeshBasicMaterial({ map: cover, toneMapped: false }), new THREE.MeshStandardMaterial({ color: 0x172554 })]);
  bm.castShadow = true; book.add(bm);
  const bglow = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 3.4), new THREE.MeshBasicMaterial({ map: textTex(256, 256, (c, w, h) => { const r = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,209,102,0.9)'); r.addColorStop(1, 'rgba(255,209,102,0)'); c.fillStyle = r; c.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false, toneMapped: false }));
  bglow.position.z = -0.12; book.add(bglow); S.bookGlow = bglow;
}

function buildChat() {
  // chat UI panel on the phone front (scene 5 & 8)
  const draw = (c, t, w, h) => {
    const f = Math.round(t * 30); if (S.chLast === f) return false; S.chLast = f;
    c.clearRect(0, 0, w, h);
    c.fillStyle = 'rgba(248,250,252,0.97)'; rrect(c, 0, 0, w, h, 46); c.fill();
    // header
    c.save(); c.translate(70, 64); c.strokeStyle = '#ff9500'; c.lineWidth = 9; c.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.beginPath(); c.moveTo(Math.cos(a) * 9, Math.sin(a) * 9); c.lineTo(Math.cos(a) * 27, Math.sin(a) * 27); c.stroke(); } c.restore();
    c.fillStyle = '#172554'; c.font = font(46, 800); c.fillText('Claude', 112, 80);
    c.fillStyle = '#e2e8f0'; c.fillRect(30, 120, w - 60, 3);
    const msg = 'Маған видео жасап бер';
    const phase = S.chatPhase(t);
    // typed text in input
    const inputY = h - 130;
    c.fillStyle = '#fff'; c.strokeStyle = '#cbd5e1'; c.lineWidth = 3; rrect(c, 30, inputY, w - 140, 96, 48); c.fill(); c.stroke();
    const n = phase.typed; c.fillStyle = '#172554'; c.font = font(44, 700);
    if (!phase.sent) { c.fillText(msg.slice(0, n), 64, inputY + 63); if ((t * 2) % 1 < 0.6) { const tw = c.measureText(msg.slice(0, n)).width; c.fillRect(66 + tw, inputY + 24, 4, 50); } }
    else { c.fillStyle = '#94a3b8'; c.font = font(38, 600); c.fillText('Хабарлама...', 64, inputY + 60); }
    // send button
    const pulse = phase.press; c.fillStyle = '#ff9500'; c.beginPath(); c.arc(w - 60, inputY + 48, 44 - pulse * 6, 0, 7); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.moveTo(w - 60, inputY + 70); c.lineTo(w - 60, inputY + 28); c.moveTo(w - 78, inputY + 46); c.lineTo(w - 60, inputY + 28); c.lineTo(w - 42, inputY + 46); c.stroke();
    if (phase.sent) {
      const k = eout(clamp(phase.sentK)); c.save(); c.globalAlpha = k; c.font = font(44, 700); const tw = c.measureText(msg).width;
      c.fillStyle = '#2563eb'; rrect(c, w - 60 - tw - 56, 150 + (1 - k) * 60, tw + 56, 86, 32); c.fill(); c.fillStyle = '#fff'; c.fillText(msg, w - 60 - tw - 28, 207 + (1 - k) * 60); c.restore();
      if (phase.reply > 0) { c.globalAlpha = phase.reply; c.fillStyle = '#eef2ff'; rrect(c, 40, 262, 200, 70, 30); c.fill(); for (let i = 0; i < 3; i++) { c.fillStyle = '#2563eb'; c.globalAlpha = phase.reply * (0.4 + 0.6 * Math.abs(Math.sin(t * 6 + i))); c.beginPath(); c.arc(90 + i * 50, 297, 11, 0, 7); c.fill(); } c.globalAlpha = 1; }
    }
    return true;
  };
  S.chat = screen(8.2, 5.4, 820, 540, draw);
  S.chat.mesh.material.transparent = true; S.chat.mesh.material.depthWrite = false; S.chat.mesh.renderOrder = 8;
  S.chat.mesh.position.set(0, 9.6, 2.45); add(S.chat.mesh); screens.push(S.chat);
}

function buildCore() {
  const g = new THREE.Group(); S.core = g; g.position.set(0, 8.0, 1.35); add(g);
  const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 3), new THREE.MeshStandardMaterial({ color: 0x9be7ff, emissive: 0x38bdf8, emissiveIntensity: 1.4, roughness: 0.1, metalness: 0.2 }));
  g.add(orb);
  const wire = new THREE.Mesh(new THREE.IcosahedronGeometry(0.78, 1), new THREE.MeshBasicMaterial({ color: 0xbfefff, wireframe: true, transparent: true, opacity: 0.7 })); g.add(wire); S.coreWire = wire;
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), new THREE.MeshBasicMaterial({ map: textTex(256, 256, (c, w, h) => { const r = c.createRadialGradient(w / 2, h / 2, 5, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(120,220,255,0.95)'); r.addColorStop(0.4, 'rgba(56,189,248,0.35)'); r.addColorStop(1, 'rgba(56,189,248,0)'); c.fillStyle = r; c.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false, toneMapped: false }));
  g.add(halo); S.coreHalo = halo;
  g.scale.setScalar(0.001);
  // lines to stations
  const targets = [[-2.15, F[2] + 1.85, -1.75], [2.2, F[2] + 1.85, -1.75], [0.9, F[1] + 2.5, -1.85], [0.4, F[3] + 1.2, 0.6], [0.3, F[0] + 0.4, 0.4]];
  S.lines = targets.map(p => {
    const a = new THREE.Vector3(0, 8.0, 1.35), b = new THREE.Vector3(...p);
    const mid = a.clone().lerp(b, 0.5); mid.z += 1.2;
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const geo = new THREE.TubeGeometry(curve, 48, 0.045, 6, false);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x7fe0ff, toneMapped: false }));
    geo.setDrawRange(0, 0); add(m); m.userData.count = geo.index.count; return m;
  });
  S.lineDots = targets.map(p => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); d.position.set(...p); d.scale.setScalar(0.001); add(d); return d; });
}

// notification bubbles above robots
function bubbleTex() {
  return textTex(128, 128, (c, w, h) => { c.fillStyle = '#ff9500'; c.beginPath(); c.arc(64, 58, 50, 0, 7); c.fill(); c.beginPath(); c.moveTo(48, 98); c.lineTo(64, 124); c.lineTo(78, 98); c.fill(); c.fillStyle = '#fff'; c.font = font(70, 900); c.textAlign = 'center'; c.fillText('!', 64, 84); });
}

// confetti
function buildConfetti() {
  const N = 260; const g = new THREE.PlaneGeometry(0.09, 0.14);
  const m = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false });
  const im = new THREE.InstancedMesh(g, m, N); im.frustumCulled = false; add(im); S.conf = im;
  const cols = [0xff9500, 0xffd166, 0x38bdf8, 0x2563eb, 0xffffff, 0xf472b6]; const r = rng(42); const col = new THREE.Color();
  S.confP = [];
  for (let i = 0; i < N; i++) { im.setColorAt(i, col.set(cols[i % cols.length])); S.confP.push({ a: r() * Math.PI * 2, v: 2.5 + r() * 4.5, up: 4 + r() * 5, sp: r() * 10, ax: r(), ph: r() * 6 }); }
  im.instanceColor.needsUpdate = true;
}
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
function updateConfetti(t) {
  const bursts = [[25.75, [0.3, 2.4, 0.8]], [36.55, [0.3, 2.2, 0.8]], [38.45, [0.3, 3.0, 0.8]]];
  let cnt = 0; const im = S.conf; const per = Math.floor(S.confP.length / bursts.length);
  for (let b = 0; b < bursts.length; b++) {
    const [tb, o] = bursts[b]; const dt = t - tb;
    for (let j = 0; j < per; j++) {
      const p = S.confP[b * per + j]; let vis = dt > 0 && dt < 2.6;
      if (vis) {
        const drag = 1 - Math.exp(-dt * 1.6);
        const x = o[0] + Math.cos(p.a) * p.v * drag / 1.6 * 0.9 + Math.sin(t * 3 + p.ph) * 0.15;
        const z = o[2] + Math.sin(p.a) * p.v * 0.35 * drag / 1.6;
        const y = o[1] + p.up * drag / 1.6 * 1.3 - dt * dt * 0.9 - dt * 1.2;
        _v.set(x, y, z); _e.set(t * p.sp + p.ph, t * p.sp * 0.7, p.ph); _q.setFromEuler(_e); _s.setScalar(dt > 2.1 ? (2.6 - dt) / 0.5 : 1);
      } else { _v.set(0, -50, 0); _s.setScalar(0.0001); }
      _m4.compose(_v, _q, _s); im.setMatrixAt(cnt++, _m4);
    }
  }
  im.count = cnt; im.instanceMatrix.needsUpdate = true;
}

// ---------------- ROBOT CHOREOGRAPHY ----------------
// path: [[t,x,z,yaw?],...]; returns {x,z,yaw,walk,moving}
function walk(path, t, speedMul = 5.2) {
  // position (linear between keys with smooth ends)
  const at = tt => {
    if (tt <= path[0][0]) return [path[0][1], path[0][2], 0];
    for (let i = 0; i < path.length - 1; i++) { const a = path[i], b = path[i + 1]; if (tt <= b[0]) { const k = sstep(tt, a[0], b[0]); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k), i]; } }
    const l = path[path.length - 1]; return [l[1], l[2], path.length - 1];
  };
  const [x, z, seg] = at(t); const [x2, z2] = at(t + 0.04); const [x0, z0] = at(t - 0.04);
  const vx = (x2 - x0) / 0.08, vz = (z2 - z0) / 0.08; const sp = Math.hypot(vx, vz);
  // distance travelled -> walk phase
  let dist = 0; let px = path[0][1], pz = path[0][2]; const steps = 40; const t0 = path[0][0];
  for (let i = 1; i <= steps; i++) { const tt = t0 + (t - t0) * i / steps; const [qx, qz] = at(tt); dist += Math.hypot(qx - px, qz - pz); px = qx; pz = qz; }
  // yaw
  let yaw;
  const restYaw = (i) => { for (let j = i; j >= 0; j--) if (path[j][3] != null) return path[j][3]; return 0; };
  const headingAt = tt => { const [a1, b1] = at(tt - 0.04), [a2, b2] = at(tt + 0.04); return Math.hypot(a2 - a1, b2 - b1) > 0.004 ? Math.atan2(a2 - a1, b2 - b1) : null; };
  const h = headingAt(t);
  const seg2 = Math.min(seg, path.length - 1);
  const target = path[seg2 + 1] && path[seg2 + 1][3] != null && sp < 0.3 ? path[seg2 + 1][3] : null;
  if (sp > 0.25 && h != null) yaw = h; else {
    // idle: use rest yaw of current key (the one we've arrived at)
    let idx = 0; for (let i = 0; i < path.length; i++) if (t >= path[i][0]) idx = i;
    yaw = path[idx][3] != null ? path[idx][3] : (headingAt(path[idx][0] - 0.05) ?? restYaw(idx));
    // blend from heading to rest yaw over 0.3s
    const arr = path[idx][0]; const hk = headingAt(arr - 0.05);
    if (hk != null && path[idx][3] != null) { const k = sstep(t, arr, arr + 0.3); yaw = angLerp(hk, path[idx][3], k); }
  }
  return { x, z, yaw, walk: sp > 0.25 ? dist * speedMul : null, sp };
}
function angLerp(a, b, k) { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * k; }
const FACE = 0, BACK = Math.PI, RIGHT = Math.PI / 2, LEFT = -Math.PI / 2;

function robot(opts, fn) { const R = makeRobot(opts); add(R.root); actors.push({ R, fn }); return R; }
function place(R, w, y, extra = {}) { R.root.position.set(w.x, y, w.z); return Object.assign({ walk: w.walk, yaw: w.yaw, run: w.sp > 2.2 }, extra); }

function buildActors() {
  const bub = bubbleTex(); const bubM = new THREE.MeshBasicMaterial({ map: bub, transparent: true, depthWrite: false, toneMapped: false });
  const bubG = new THREE.PlaneGeometry(0.42, 0.42);
  const mkBub = R => { const b = new THREE.Mesh(bubG, bubM); b.position.y = 1.7; R.root.add(b); b.visible = false; R.bub = b; return b; };
  const notify = (R, t, at) => { const k = k01(t, at, at + 0.3); R.bub.visible = t > at && t < at + 1.6; if (R.bub.visible) { const s = back(k) * (t > at + 1.3 ? (at + 1.6 - t) / 0.3 : 1); R.bub.scale.setScalar(Math.max(0.001, s)); R.bub.quaternion.copy(camera.quaternion); R.bub.position.y = 1.7 + Math.sin(t * 8) * 0.04; } };
  const cheerAt = (t, a, b) => (t > a && t < b) ? sstep(t, a, a + 0.2) * (1 - sstep(t, b - 0.2, b)) : 0;
  const jumpAt = (t, a, b, s = 0) => (t > a && t < b) ? Math.abs(Math.sin((t - a + s) * 7)) * 0.32 : 0;

  // ===== FLOOR 3 =====
  // top laptop robot (sits behind laptop facing camera)
  robot({ seed: 3 }, (R, t) => {
    R.root.position.set(0.4, F[3] + 0.05, -0.05);
    const ch = cheerAt(t, 20.85, 21.9);
    return { yaw: 0, type: (t < 20.7 || t > 22) ? 0.9 : 0, cheer: ch, jump: jumpAt(t, 20.9, 21.8), expr: t > 20.8 && t < 22.3 ? 'happy' : 'normal', headPitch: 0.15 * (1 - ch) };
  });
  // logo helpers
  const lgCart = cart(M, 1.1, 0.7); add(lgCart); S.lgCart = lgCart;
  robot({ seed: 11 }, (R, t) => { // brings burst symbol on cart
    const w = walk([[0, 3.6, 0.9, LEFT], [18.95, 3.6, 0.9, LEFT], [19.75, 0.6, 1.0, LEFT], [21.6, 0.6, 1.0, FACE], [22.4, 2.0, 1.2, FACE]], t);
    const p = place(R, w, F[3]); const pushing = t < 19.95;
    lgCart.position.set(w.x - 0.85, F[3], w.z); lgCart.rotation.y = 0; lgCart.visible = true;
    p.carry = pushing ? 0.8 : 0; p.point = t > 19.9 && t < 20.6 ? sstep(t, 19.9, 20.1) : 0;
    p.cheer = cheerAt(t, 20.85, 21.9); p.jump = jumpAt(t, 20.9, 21.8, 0.2); p.expr = t > 20.8 ? 'happy' : 'normal'; p.headPitch = t > 19.8 && t < 20.8 ? -0.35 : 0; return p;
  });
  robot({ seed: 12 }, (R, t) => { // lifts letters
    const w = walk([[0, -3.3, 0.2, RIGHT], [3.0, -3.3, 0.2, RIGHT], [4.3, -2.4, 1.0, FACE], [18.9, -2.4, 1.0, FACE], [19.5, -1.2, 0.3, BACK]], t);
    const p = place(R, w, F[3]); p.lift = t > 19.6 && t < 20.9 ? sstep(t, 19.6, 19.8) : 0; p.headPitch = p.lift ? -0.4 : 0;
    p.cheer = cheerAt(t, 20.9, 21.9); p.jump = jumpAt(t, 20.9, 21.8, 0.4); p.expr = t > 20.8 ? 'happy' : 'normal';
    if (t > 20.85) p.yaw = angLerp(BACK, FACE, sstep(t, 20.85, 21.1)); return p;
  });
  robot({ seed: 13 }, (R, t) => {
    const w = walk([[0, 2.6, -0.9, LEFT], [19.2, 2.6, -0.9, LEFT], [19.7, 1.9, 0.0, BACK]], t);
    const p = place(R, w, F[3]); p.lift = t > 19.8 && t < 20.9 ? sstep(t, 19.8, 20.0) : 0; p.headPitch = p.lift ? -0.4 : 0;
    p.type = t < 19.0 ? 0.6 : 0; p.cheer = cheerAt(t, 20.95, 21.9); p.jump = jumpAt(t, 20.95, 21.8, 0.7); p.expr = t > 20.8 ? 'happy' : 'normal';
    if (t > 20.85) p.yaw = angLerp(BACK, FACE, sstep(t, 20.85, 21.1)); return p;
  });

  // ===== FLOOR 2 =====
  const ed = robot({ seed: 21, phones: true }, (R, t) => { // editor
    R.root.position.set(-3.3, F[2] + 0.42, -0.5);
    const done = t > 5.95 && t < 6.7; const p = { yaw: BACK + 0.55, type: done ? 0 : 1, cheer: done ? sstep(t, 5.95, 6.1) : 0, jump: done ? Math.abs(Math.sin((t - 5.95) * 8)) * 0.18 : 0, expr: done ? 'happy' : 'normal' };
    if (done) p.yaw = angLerp(BACK + 0.55, 0.4, sstep(t, 5.95, 6.15));
    // notification + quick task
    if (t > 12.25 && t < 13.5) { p.type = 1; } if (t > 13.55 && t < 14.9) { p.yaw = angLerp(p.yaw, 0.3, sstep(t, 13.6, 13.9)); p.type = 0; p.expr = 'happy'; }
    notify(R, t, 12.3); return p;
  });
  mkBub(ed);
  // card helpers (bring video frames)
  const h1 = robot({ seed: 22 }, (R, t) => {
    const w = walk([[0, 0.3, 1.3, LEFT], [4.35, 0.3, 1.3, LEFT], [5.0, -1.6, 0.25, BACK], [5.6, -1.6, 0.25, BACK], [6.6, -0.6, 1.2, FACE], [12.3, -0.6, 1.2, FACE], [13.2, -2.4, 0.9, BACK], [14.0, -2.4, 0.9, FACE]], t);
    const p = place(R, w, F[2]); p.carry = t > 4.2 && t < 5.1 ? 1 : 0; p.expr = t > 5.95 && t < 6.8 ? 'happy' : 'normal';
    p.cheer = cheerAt(t, 5.95, 6.6); notify(R, t, 12.3); if (t > 13.6 && t < 15) { p.wave = sstep(t, 13.9, 14.1) * 0.8; p.expr = 'happy'; } return p;
  });
  mkBub(h1);
  const h2 = robot({ seed: 23 }, (R, t) => {
    const w = walk([[0, -4.0, 1.4, RIGHT], [4.3, -4.0, 1.4, RIGHT], [5.05, -2.55, 0.55, BACK], [5.7, -2.55, 0.55, BACK], [6.5, -4.0, 1.3, FACE]], t);
    const p = place(R, w, F[2]); p.carry = t > 4.2 && t < 5.15 ? 1 : 0; p.cheer = cheerAt(t, 6.0, 6.6); p.expr = t > 5.95 ? 'happy' : 'normal'; notify(R, t, 12.35); return p;
  });
  mkBub(h2);
  S.cardCarriers = [h1, h2];
  // animator with tablet
  const an = robot({ seed: 24, cap: true, color: 0x8b5cf6 }, (R, t) => {
    R.root.position.set(3.45, F[2], -0.55);
    const live = t > 7.6 && t < 8.6; const p = { yaw: BACK - 0.6, stylus: live ? 0 : 1, expr: live ? 'happy' : 'normal', cheer: live ? sstep(t, 7.6, 7.75) * 0.8 : 0 };
    if (live) p.yaw = angLerp(BACK - 0.6, -0.5, sstep(t, 7.6, 7.8));
    if (t > 12.3 && t < 13.5) { p.stylus = 1; } if (t > 13.55 && t < 14.9) { p.yaw = -0.5; p.stylus = 0; p.expr = 'happy'; p.headYaw = 0.2; }
    notify(R, t, 12.4);
    // tablet in left hand
    const tb = S.tablet; const yaw = p.yaw; const off = new THREE.Vector3(-0.12, 0.62, 0.32).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    tb.position.copy(R.root.position).add(off); tb.rotation.set(-0.9, yaw, 0, 'YXZ'); tb.visible = !(p.cheer > 0.3);
    return p;
  });
  mkBub(an);
  // assemblers of the mini character
  const as1 = robot({ seed: 25 }, (R, t) => {
    const w = walk([[0, 0.5, -0.3, RIGHT], [6.3, 0.5, -0.3, RIGHT], [6.6, 0.75, 0.35, RIGHT], [9.0, 0.75, 0.35, RIGHT], [13.0, 0.75, 0.35, RIGHT], [13.6, 0.75, 0.35, FACE]], t);
    const p = place(R, w, F[2]); p.lift = t > 6.5 && t < 7.4 ? sstep(t, 6.5, 6.6) : 0; p.cheer = cheerAt(t, 7.6, 8.4); p.jump = jumpAt(t, 7.65, 8.3); p.expr = t > 7.55 && t < 8.8 ? 'happy' : 'normal';
    if (t > 13.6 && t < 15) { p.wave = sstep(t, 13.75, 13.95); p.expr = 'happy'; } return p;
  });
  const as2 = robot({ seed: 26, scale: 0.9 }, (R, t) => {
    const w = walk([[0, 2.6, 1.3, LEFT], [6.2, 2.6, 1.3, LEFT], [6.6, 2.35, 0.85, LEFT], [12.4, 2.35, 0.85, LEFT], [13.4, 3.6, 1.3, LEFT]], t);
    const p = place(R, w, F[2]); p.lift = t > 6.6 && t < 7.4 ? sstep(t, 6.6, 6.7) : 0; p.cheer = cheerAt(t, 7.6, 8.4); p.jump = jumpAt(t, 7.65, 8.3, 0.3); p.expr = t > 7.55 && t < 8.8 ? 'happy' : 'normal'; notify(R, t, 12.45); return p;
  });
  mkBub(as2);

  // ===== FLOOR 1 =====
  const web = robot({ seed: 31, color: 0x2563eb }, (R, t) => { // developer at laptop, later student
    const w = walk([[0, -1.6, -0.35, FACE], [24.0, -1.6, -0.35, FACE], [25.2, -1.3, 1.1, BACK], [31.5, -1.3, 1.1, BACK], [32.4, -1.6, -0.35, FACE]], t);
    const p = place(R, w, F[1]);
    if (t < 24) { p.yaw = BACK + 0.0; R.root.position.z = -0.35; p.yaw = 0; p.type = (t > 10.25 && t < 10.9) ? 0 : 0.9; p.headPitch = 0.25; }
    if (t > 10.2 && t < 10.9) { p.cheer = sstep(t, 10.2, 10.35); p.expr = 'happy'; }
    if (t > 13.6 && t < 15) { p.type = 0; p.headPitch = 0; p.expr = 'happy'; }
    if (t > 26.6 && t < 31.5) { p.yaw = BACK; p.headPitch = -0.15; p.expr = t > 30.0 ? 'happy' : 'normal'; p.point = (t > 28.2 && t < 28.8) ? 1 : 0; }
    notify(R, t, 12.3);
    return p;
  });
  mkBub(web);
  // bring header block / image block, become students later
  const w2 = robot({ seed: 32 }, (R, t) => {
    const w = walk([[0, 4.0, 1.3, LEFT], [3.0, 1.4, 1.3, LEFT], [4.0, 1.4, 1.3, FACE], [8.3, 1.4, 1.3, FACE], [8.75, 0.3, -0.75, BACK], [9.4, 0.3, -0.75, BACK], [10.2, 0.6, 1.0, FACE],
      [12.5, 0.6, 1.0, FACE], [12.9, 0.6, 1.0, FACE], [24.0, 0.6, 1.0, FACE], [25.2, 0.2, 1.1, BACK], [31.5, 0.2, 1.1, BACK], [32.5, 2.6, 0.8, FACE]], t);
    const p = place(R, w, F[1]); p.carry = t > 8.2 && t < 8.9 ? 1 : 0;
    // HERO of scene 6: turns to camera and waves
    if (t > 13.55 && t < 15.05) { p.yaw = 0; p.wave = sstep(t, 13.7, 13.9); p.expr = t > 13.7 ? 'happy' : 'wow'; p.headPitch = -0.08; p.headYaw = 0; }
    if (t > 12.3 && t < 13.5) { p.walk = (t - 12.3) * 9; p.run = true; p.yaw = angLerp(0, LEFT, 0.5); }
    if (t > 26.6 && t < 31.5) { p.yaw = BACK; p.expr = t > 30.0 ? 'happy' : 'normal'; }
    notify(R, t, 12.35); return p;
  });
  mkBub(w2);
  const w3 = robot({ seed: 33 }, (R, t) => {
    const w = walk([[0, 2.9, 0.6, LEFT], [8.4, 2.9, 0.6, LEFT], [9.0, 1.9, -0.75, BACK], [9.5, 1.9, -0.75, BACK], [10.3, 2.8, 0.9, FACE], [24.0, 2.8, 0.9, FACE], [25.2, 1.6, 1.1, BACK], [31.5, 1.6, 1.1, BACK]], t);
    const p = place(R, w, F[1]); p.carry = t > 8.3 && t < 9.2 ? 1 : 0; p.cheer = cheerAt(t, 10.15, 10.8); p.expr = t > 10.1 && t < 11 ? 'happy' : 'normal';
    if (t > 13.6 && t < 15) { p.yaw = -0.3; p.expr = 'wow'; p.headYaw = -0.2; }
    if (t > 12.3 && t < 13.5) { p.walk = (t - 12.3) * 8; p.run = true; }
    if (t > 26.6 && t < 31.5) { p.yaw = BACK; p.expr = t > 30.0 ? 'happy' : 'normal'; }
    notify(R, t, 12.4); return p;
  });
  mkBub(w3);
  S.webCarriers = [w2, w3];
  // teacher (arrives scene 10)
  robot({ seed: 34, cap: true, color: 0xff9500 }, (R, t) => {
    const w = walk([[0, 3.8, -0.2, LEFT], [25.0, 3.8, -0.2, LEFT], [26.6, 3.65, -0.9, LEFT], [31.6, 3.65, -0.9, LEFT]], t);
    const p = place(R, w, F[1]);
    if (t < 25) { p.type = 0.5; p.yaw = BACK; }
    if (t > 26.6 && t < 31.6) { p.yaw = LEFT + 0.45; p.point = 0.6 + 0.4 * Math.sin(t * 2.2); p.headYaw = Math.sin(t * 1.4) * 0.5; p.expr = t > 29.8 ? 'happy' : 'normal'; }
    return p;
  });
  // stairs climber (scene 1) - climbs floor0 -> floor1
  robot({ seed: 35 }, (R, t) => {
    // param along stairs: x from -0.7 (bottom, F0) to -4.1 (top, F1)
    const k = sstep(t, 0.6, 4.4); const x = lerp(-0.55, -4.15, k); const sx = clamp((-(x) - 0.85) / 3.42); const y = F[0] + sx * (F[1] - F[0]);
    R.root.position.set(x, t < 4.4 ? y : F[1], -1.7);
    const p = { yaw: LEFT, walk: t > 0.6 && t < 4.4 ? t * 7 : null, expr: 'normal' };
    if (t > 4.4) { const w = walk([[4.4, -4.15, -1.7, RIGHT], [5.6, -3.4, -0.4, FACE], [40, -3.4, -0.4, FACE]], t); R.root.position.set(w.x, F[1], w.z); p.yaw = w.yaw; p.walk = w.walk; }
    if (t > 26.6 && t < 31.5) { R.root.position.set(-2.7, F[1], 1.3); p.yaw = BACK + 0.35; p.walk = null; }
    return p;
  });

  // ===== FLOOR 0 =====
  // cart pusher with boxes (scene 1), later digit carts
  const boxCart = cart(M, 1.2, 0.7); add(boxCart); const bx = [box(0.4, 0.4, 0.4, M.orange), box(0.4, 0.4, 0.4, M.blue), box(0.34, 0.34, 0.34, M.white)]; bx.forEach(b => add(b));
  robot({ seed: 41 }, (R, t) => {
    const w = walk([[0, -3.8, 1.1, RIGHT], [4.6, 1.9, 1.1, RIGHT], [6.5, 3.2, 1.1, RIGHT], [8, 3.4, 0.0, BACK]], t);
    const p = place(R, w, F[0]); p.carry = 0.75; const vis = t < 20;
    boxCart.position.set(w.x + 0.95, F[0], w.z); boxCart.rotation.y = Math.PI; boxCart.visible = vis;
    bx[0].position.set(w.x + 0.75, F[0] + 0.47, w.z); bx[1].position.set(w.x + 1.17, F[0] + 0.47, w.z); bx[2].position.set(w.x + 0.95, F[0] + 0.84, w.z);
    bx.forEach(b => b.visible = vis); if (t > 8) { R.root.visible = t < 20; } return p;
  });
  // digit carts pushers (scene 9) + celebration crew
  const dg1 = robot({ seed: 42 }, (R, t) => {
    const w = walk([[0, -6.5, 1.5, RIGHT], [22.7, -6.5, 1.5, RIGHT], [23.6, -2.6, 1.5, RIGHT], [24.6, -2.6, 1.5, FACE], [25.3, -3.6, 0.2, FACE], [31.4, -3.6, 0.2, FACE], [35.0, -3.2, 1.6, FACE], [39.4, -3.0, 1.6, FACE], [40.0, -1.6, 1.55, FACE]], t);
    const p = place(R, w, F[0]); R.root.visible = t > 22.6;
    p.carry = t < 23.7 ? 0.8 : 0; p.cheer = cheerAt(t, 25.85, 26.7) + cheerAt(t, 32.9, 33.6) + cheerAt(t, 38.4, 39.3);
    p.jump = jumpAt(t, 25.85, 26.6) + jumpAt(t, 32.9, 33.5) + jumpAt(t, 38.4, 39.2); p.expr = (t > 25.8 && t < 27) || (t > 32.8 && t < 34) || t > 36.4 ? 'happy' : 'normal';
    if (t > 39.6) { p.wave = sstep(t, 39.7, 39.9); p.expr = 'happy'; }
    return p;
  });
  const dg2 = robot({ seed: 43 }, (R, t) => {
    const w = walk([[0, -6.5, 1.0, RIGHT], [23.1, -6.5, 1.0, RIGHT], [24.2, -1.0, 1.75, RIGHT], [24.7, -1.0, 1.75, FACE], [25.5, -2.3, -0.5, FACE], [31.4, -2.3, -0.5, FACE], [39.4, -2.3, -0.5, FACE], [40.0, 2.4, 1.6, FACE]], t);
    const p = place(R, w, F[0]); R.root.visible = t > 23.0;
    p.carry = t < 24.2 ? 0.8 : 0; p.cheer = cheerAt(t, 25.9, 26.7) + cheerAt(t, 32.95, 33.6) + cheerAt(t, 38.45, 39.3);
    p.jump = jumpAt(t, 25.9, 26.6, 0.3) + jumpAt(t, 32.95, 33.5, 0.2) + jumpAt(t, 38.45, 39.2, 0.4); p.expr = (t > 25.8 && t < 27) || (t > 32.8 && t < 34) || t > 36.4 ? 'happy' : 'normal';
    if (t > 39.6) { p.wave = sstep(t, 39.75, 39.95); p.expr = 'happy'; }
    return p;
  });
  // crane operator
  robot({ seed: 44, cap: true, color: 0xff9500 }, (R, t) => {
    R.root.position.set(4.0, F[0], 0.1); R.root.visible = t > 20;
    const p = { yaw: LEFT + 0.6, type: t > 24.2 && t < 25.6 ? 1 : 0, expr: t > 25.8 ? 'happy' : 'normal' };
    p.cheer = cheerAt(t, 25.9, 26.7) + cheerAt(t, 38.5, 39.3); p.jump = jumpAt(t, 25.9, 26.6, 0.5) + jumpAt(t, 38.5, 39.2, 0.1);
    
    if (t > 39.5) { const w = walk([[39.5, 4.0, 0.1, LEFT], [40.2, 1.2, 1.65, FACE]], t); R.root.position.set(w.x, F[0], w.z); p.yaw = w.yaw; p.walk = w.walk; p.pointDown = t > 40.3 ? sstep(t, 40.3, 40.55) : 0; p.expr = 'happy'; }
    return p;
  });
  // price + gift cart pushers
  robot({ seed: 45 }, (R, t) => {
    const w = walk([[0, 7.0, 1.4, LEFT], [31.4, 7.0, 1.4, LEFT], [32.3, 3.9, 1.45, LEFT], [32.75, 4.0, -0.2, FACE], [34.7, 4.0, -0.2, FACE], [35.4, 6.8, 1.45, RIGHT],
      [35.5, 6.8, 1.6, LEFT], [36.3, 2.6, 1.6, LEFT], [36.5, 2.6, 1.6, FACE], [39.4, 2.6, 1.6, FACE], [40.1, 0.0, 1.7, FACE]], t);
    const p = place(R, w, F[0]); R.root.visible = t > 31.3 && !(t > 35.42 && t < 35.48);
    p.carry = (t < 32.4 || (t > 35.45 && t < 36.4)) ? 0.8 : 0;
    p.cheer = cheerAt(t, 32.9, 33.6) + cheerAt(t, 36.55, 37.3) + cheerAt(t, 38.45, 39.3); p.jump = jumpAt(t, 32.9, 33.5, 0.6) + jumpAt(t, 38.45, 39.2, 0.6);
    p.expr = t > 32.8 ? 'happy' : 'normal'; if (t > 39.6) { p.wave = sstep(t, 39.8, 40.0); p.waveL = sstep(t, 39.8, 40.0) * 0.8; }
    return p;
  });

  return { web, w2, w3 };
}

// ---------------- CAMERA ----------------
// [t, pos, target, fov]
const SHOTS = [
  [0.0, [6.5, 10.5, 58], [0, 9.8, 0], 34],
  [1.3, [2.5, 10.4, 36], [0, 10.0, 0], 38],
  [2.7, [0.6, 10.4, 17], [0, 9.6, -0.6], 46],
  [4.2, [-0.6, 9.6, 12.5], [-0.4, 8.6, -0.6], 48],
  [4.65, [-1.5, 12.3, 9.2], [-2.0, 11.4, -1.0], 46],
  [6.35, [-1.0, 12.2, 8.4], [-1.8, 11.3, -1.0], 46],
  [6.75, [1.7, 12.2, 8.6], [2.0, 11.2, -0.6], 46],
  [8.45, [1.4, 12.0, 7.9], [1.9, 11.1, -0.6], 46],
  [8.85, [0.9, 7.8, 10.6], [0.9, 7.1, -1.0], 46],
  [10.5, [0.7, 7.7, 9.8], [0.8, 7.0, -1.0], 46],
  [11.2, [0.0, 9.6, 29], [0, 9.4, 0], 44],
  [12.5, [0.0, 9.6, 29], [0, 9.4, 0], 44],
  [13.5, [0.4, 8.4, 11.5], [0.4, 7.4, 0.2], 46],
  [14.9, [0.5, 8.2, 10.6], [0.4, 7.3, 0.2], 46],
  [15.8, [0.0, 10.0, 28], [0, 9.8, 0], 46],
  [18.75, [0.0, 10.0, 31], [0, 9.8, 0], 46],
  [19.35, [0.0, 17.0, 20.0], [0.0, 16.2, -1.2], 46],
  [21.05, [0.1, 16.9, 19.0], [0.0, 16.1, -1.2], 46],
  [22.2, [0.0, 10.4, 30], [0, 10.0, 0], 46],
  [22.7, [0.0, 10.4, 30], [0, 10.0, 0], 46],
  [23.35, [0.3, 3.8, 19.5], [0.3, 2.7, 0.4], 46],
  [26.4, [0.3, 3.7, 18.6], [0.3, 2.6, 0.4], 46],
  [27.05, [0.8, 8.0, 11.6], [0.9, 7.1, -0.9], 46],
  [31.3, [0.9, 7.8, 10.6], [0.9, 7.0, -0.9], 46],
  [31.85, [0.3, 4.0, 21.0], [0.3, 2.8, 0.3], 46],
  [34.7, [0.3, 3.9, 20.0], [0.3, 2.8, 0.3], 46],
  [35.3, [0.3, 3.9, 20.0], [0.3, 2.8, 0.3], 46],
  [37.0, [0.3, 4.3, 18.5], [0.3, 3.2, 0.3], 46],
  [39.3, [0.3, 4.4, 19.0], [0.3, 3.3, 0.3], 46],
  [40.4, [0.0, 10.2, 31.5], [0, 8.9, 0], 46],
  [41.7, [0.0, 10.2, 33.0], [0, 8.9, 0], 46],
];
function camAt(t) {
  const keys = SHOTS.map(s => [s[0], [...s[1], ...s[2], s[3]]]);
  const v = track(keys, t, eio);
  // subtle handheld drift
  const dx = Math.sin(t * 0.7) * 0.06, dy = Math.sin(t * 0.53 + 1) * 0.05;
  camera.position.set(v[0] + dx, v[1] + dy, v[2]); camera.fov = v[6]; camera.updateProjectionMatrix();
  camera.lookAt(v[3], v[4], v[5]);
}

// ---------------- UPDATE PER SCENE ----------------
function upd(t) {
  // lock screen / portal
  const open = sstep(t, 1.05, 2.25);
  S.lock.mesh.material.opacity = 1 - open; S.lock.mesh.visible = open < 1;
  const rk = k01(t, 0.95, 2.4); S.ring.visible = rk > 0 && rk < 1; S.ring.scale.setScalar(0.5 + eout(rk) * 7.5); S.ring.material.opacity = Math.sin(rk * Math.PI) * 0.9;
  S.glass.material.opacity = 0.06 * (1 - open);

  // strips flash on request (scene 5)
  const flash = Math.max(0, Math.sin(k01(t, 12.15, 12.9) * Math.PI)) ;
  const lineGlow = sstep(t, 15.3, 16.2) * (1 - sstep(t, 18.6, 19.2));
  S.cyanL.intensity = flash * 40 + lineGlow * 25;
  M.glowCyan.color.setRGB(0.49 + flash * 0.5, 0.85 + flash * 0.15, 1);

  // belt / conveyor
  S.beltT.offset.x = -t * 0.6; S.cvBoxes.forEach((b, i) => { b.position.x = ((t * 0.55 + i * 0.9) % 3.6) - 1.8; b.visible = Math.abs(b.position.x) < 1.7; });

  // ---- editor cards ----
  const [h1, h2] = S.cardCarriers;
  S.cards.forEach((m, i) => {
    let vis = false;
    if (i < 2) {
      const R = i === 0 ? h1 : h2; const tf = 5.05 + i * 0.12; // fly to monitor
      if (t > 4.2 && t < tf + 0.45) {
        vis = true; const yaw = R.root.rotation.y; const off = new THREE.Vector3(0, 0.72, 0.45).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
        const hp = R.root.position.clone().add(off);
        if (t < tf) { m.position.copy(hp); m.position.y += R.rig.position.y; m.rotation.set(-0.3, yaw, 0); m.scale.setScalar(1); }
        else { const k = eio(k01(t, tf, tf + 0.45)); const dst = new THREE.Vector3(-3.0 + i * 0.4, F[2] + 1.15, -1.7); m.position.lerpVectors(hp, dst, k); m.position.y += Math.sin(k * Math.PI) * 0.6; m.rotation.set(-0.3 * (1 - k), yaw * (1 - k), k * 3.14 * 2); m.scale.setScalar(1 - k * 0.7); }
      }
    } else {
      const ts = 5.2 + (i - 2) * 0.3; if (t > ts && t < ts + 0.6) { vis = true; const k = eio(k01(t, ts, ts + 0.6)); m.position.set(lerp(-0.4, -2.4 + (i - 2) * 0.5, k), F[2] + 2.9 - k * 1.7 + Math.sin(k * 3.14) * 0.4, lerp(0.8, -1.7, k)); m.rotation.set(0, k * 6.28, 0); m.scale.setScalar(1 - k * 0.6); }
    }
    m.visible = vis;
  });

  // ---- animator character ----
  const P = S.parts; const order = ['body', 'head', 'armL', 'armR', 'hat'];
  order.forEach((k, i) => {
    const m = P[k]; const ta = 6.6 + i * 0.18; const h = m.userData.home;
    const kk = eout(k01(t, ta, ta + 0.32)); m.visible = t > ta - 0.02;
    const from = [h[0] + (i % 2 ? 1.2 : -1.2), h[1] + 1.4, h[2] + 0.6];
    m.position.set(lerp(from[0], h[0], kk), lerp(from[1], h[1], kk) + (kk >= 1 ? 0 : Math.sin(kk * Math.PI) * 0.3), lerp(from[2], h[2], kk));
    m.rotation.set(0, (1 - kk) * 6, 0);
  });
  const live = sstep(t, 7.55, 7.8);
  if (live > 0) {
    const ph = t - 7.55; P.armR.rotation.z = -2.3 * live + Math.sin(ph * 12) * 0.4 * live; P.armR.position.set(0.26 + 0.1 * live, 0.55 + 0.18 * live, 0);
    P.armL.rotation.z = 0.4 * live; const hop = Math.abs(Math.sin(ph * 6)) * 0.12 * live;
    ['body', 'head', 'hat', 'armL', 'armR'].forEach(k => P[k].position.y = P[k].userData.home[1] + hop + (k === 'armR' ? 0.18 * live : 0));
    P.head.rotation.z = Math.sin(ph * 5) * 0.15 * live;
  }
  S.char.rotation.y = Math.sin(t * 0.8) * 0.3;
  const sh = sstep(t, 6.6, 7.2); S.shapes.visible = sh > 0 && t < 20;
  S.shapes.children.forEach((m, i) => { if (i >= 6) { m.rotation.z = t * (i === 6 ? 0.8 : -0.6); m.scale.setScalar(Math.max(0.01, sh)); return; } const a = t * 1.3 + i / 6 * Math.PI * 2; m.position.set(Math.cos(a) * 0.95, Math.sin(a * 2) * 0.25 + 0.2, Math.sin(a) * 0.5); m.rotation.set(t * 2 + i, t * 1.5, 0); m.scale.setScalar(Math.max(0.01, sh)); });

  // ---- web blocks ----
  const [w2, w3] = S.webCarriers;
  const carryObj = (m, R, tA, tB, dst, dstRot = 0) => {
    if (t < tA || t > tB + 0.4) { m.visible = false; return; }
    m.visible = true; const yaw = R.root.rotation.y; const off = new THREE.Vector3(0, 0.75, 0.42).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    const hp = R.root.position.clone().add(off); hp.y += R.rig.position.y;
    if (t < tB) { m.position.copy(hp); m.rotation.set(0, yaw, 0); m.scale.setScalar(1); }
    else { const k = eio(k01(t, tB, tB + 0.4)); m.position.lerpVectors(hp, dst, k); m.rotation.set(0, lerp(yaw, 0, k), 0); m.scale.setScalar(1 - k * 0.4); if (k >= 1) m.visible = false; }
  };
  carryObj(S.blkHeader, w2, 8.0, 8.8, new THREE.Vector3(0.9, F[1] + 3.1, -1.8));
  carryObj(S.blkImage, w3, 8.0, 9.1, new THREE.Vector3(1.9, F[1] + 2.25, -1.8));
  // crane places button
  const ca = sstep(t, 9.1, 9.6) - sstep(t, 10.3, 10.8); S.crane1arm.rotation.y = lerp(0.9, 0.0, ca);
  const drop = sstep(t, 9.45, 9.75); const cl = 0.6 + drop * 0.9; S.crane1cable.scale.y = cl; S.crane1cable.position.y = -cl / 2;
  if (t > 9.0 && t < 9.95) { S.blkButton.visible = true; const p = new THREE.Vector3(-2.0, -cl - 0.12, 0); S.crane1arm.localToWorld(p); S.blkButton.position.copy(p); S.blkButton.rotation.set(0, 0, Math.sin(t * 5) * 0.08); } else S.blkButton.visible = false;
  S.crane1arm.updateMatrixWorld(true);
  S.blkCards.forEach((m, i) => { const ta = 9.75 + i * 0.15; if (t > ta && t < ta + 0.4) { m.visible = true; const k = eio(k01(t, ta, ta + 0.4)); m.position.set(lerp(2.5 + i * 0.3, -0.3 + i * 1.4, k), lerp(F[1] + 0.6, F[1] + 1.1, k) + Math.sin(k * 3.14) * 0.7, lerp(1.2, -1.8, k)); m.rotation.set(0, k * 6.28, 0); } else m.visible = false; });
  const mob = back(k01(t, 10.05, 10.45)); S.mobile.scale.setScalar(Math.max(0.001, t > 26.5 ? 1 - sstep(t, 26.5, 26.8) : mob)); S.mobile.rotation.y = 0.35 + Math.sin(t * 1.5) * 0.08;
  // desks for classroom
  const dp = [[-1.3, 0.55], [0.2, 0.55], [1.6, 0.55], [-2.7, 0.75]];
  S.desks.forEach((d, i) => { const k = back(k01(t, 26.65 + i * 0.1, 27.05 + i * 0.1)) * (1 - sstep(t, 31.4, 31.7)); d.scale.setScalar(Math.max(0.001, k)); d.position.set(dp[i][0], F[1], dp[i][1]); });

  // ---- chat panel ----
  const chatOn = (t > 10.9 && t < 12.85) || (t > 21.5 && t < 22.8);
  const cv = t < 15 ? sstep(t, 10.9, 11.15) * (1 - sstep(t, 12.55, 12.85)) : sstep(t, 21.5, 21.8) * (1 - sstep(t, 22.55, 22.8));
  S.chat.mesh.visible = chatOn; S.chat.mesh.material.opacity = cv; S.chat.mesh.scale.setScalar(0.92 + 0.08 * cv);

  // ---- AI core ----
  const ck = back(k01(t, 15.2, 15.7)) * (1 - sstep(t, 18.7, 19.1)); S.core.scale.setScalar(Math.max(0.001, ck)); S.core.visible = ck > 0.01;
  S.coreWire.rotation.set(t * 0.6, t * 0.9, 0); S.coreHalo.quaternion.copy(camera.quaternion); S.core.position.y = 8.0 + Math.sin(t * 2) * 0.08;
  S.lines.forEach((l, i) => { const a = 15.45 + i * 0.22; const k = eout(k01(t, a, a + 0.55)) * (1 - sstep(t, 18.7, 19.1)); l.geometry.setDrawRange(0, Math.floor(l.userData.count * k / 3) * 3); l.visible = k > 0;
    const d = S.lineDots[i]; const dk = back(k01(t, a + 0.5, a + 0.8)) * (1 - sstep(t, 18.7, 19.1)); d.scale.setScalar(Math.max(0.001, dk)); d.visible = dk > 0.01; });

  // ---- logo assembly ----
  const bk = k01(t, 19.75, 20.25); const cartTop = S.lgCart.position.clone(); cartTop.y += 0.6;
  const slot = new THREE.Vector3(-2.15, F[3] + 2.6, IN.zb + 0.5);
  if (t < 19.75) { S.burst.position.copy(cartTop); S.burst.rotation.set(-0.3, 0, t * 2); S.burst.scale.setScalar(0.85); }
  else { const k = eio(bk); S.burst.position.lerpVectors(cartTop, slot, k); S.burst.position.y += Math.sin(k * Math.PI) * 0.8; S.burst.rotation.set(-0.3 * (1 - k), 0, t * 2 * (1 - k) + k * 0.0 + (t > 20.25 ? Math.sin((t - 20.25) * 3) * 0.05 : 0)); S.burst.scale.setScalar(0.85 + 0.15 * back(bk)); }
  S.burst.visible = t > 15;
  S.letters.forEach((m, i) => {
    const ta = 19.95 + i * 0.14; const h = m.userData.home; const k = k01(t, ta, ta + 0.42);
    m.visible = t > ta; const y = h[1] + (1 - bounceDrop(k)) * 2.8;
    m.position.set(h[0], F[3] + 2.6 + y, IN.zb + 0.25 + h[2]); m.rotation.set(0, (1 - eout(k)) * 1.5, 0);
  });
  const glow = sstep(t, 20.85, 21.1) * (0.75 + 0.25 * Math.sin(t * 6)); S.signPanel.material.emissiveIntensity = 0.15 + glow * 0.5; S.signGlow.material.opacity = 0.45 + glow * 0.55;
  S.lgCart.visible = t < 23;

  // ---- money 500 000 ₸ ----
  const c0 = S.carts0;
  const cartK = [[22.75, 23.75], [23.15, 24.25]];
  c0.forEach((c, i) => { const [a, b] = cartK[i]; const k = eio(k01(t, a, b)); const z = i ? 1.75 : 1.5; c.position.set(lerp(-7.2, i ? -0.1 : -1.65, k) + (t > 24.6 ? -sstep(t, 24.6 + i * 0.2, 25.4 + i * 0.2) * 7 : 0), F[0], z); c.rotation.y = Math.PI; c.visible = t > 22.6 && t < 26; });
  S.digits.forEach((m, i) => {
    const h = m.userData.home; let p = [h[0], h[1], h[2]], ry = 0, sc = 1;
    if (i < 6) {
      const ci = i < 3 ? 0 : 1; const c = c0[ci]; const onCart = [c.position.x + (i % 3 - 1) * 0.68 - (ci ? 0 : 0), F[0] + 0.3 - 0.22 - F[0], c.position.z - 0.45 - 0.45];
      const tl = 23.8 + ci * 0.5 + (i % 3) * 0.17; const k = k01(t, tl, tl + 0.42);
      if (t < tl) { p = [onCart[0] - 0.3, 0.12, onCart[2] + 0.45]; ry = 0; sc = 0.7; }
      else { const e = eio(k); p = [lerp(onCart[0] - 0.3, h[0], e), lerp(0.12, h[1], e) + Math.sin(e * Math.PI) * 1.2, lerp(onCart[2] + 0.45, h[2], e)]; sc = lerp(0.7, 1, back(k)); ry = (1 - e) * 0.0; }
      m.visible = t > 22.6;
    } else { // ₸ lowered by crane
      const k = k01(t, 24.35, 25.45); const e = eout(k); m.visible = t > 23.4;
      p = [h[0], h[1] + (1 - bounceDrop(k)) * 3.4, h[2]]; ry = (1 - e) * 1.2;
    }
    // sink at scene 11
    const sink = sstep(t, 31.3, 31.8); p[1] -= sink * 2.0; m.visible = m.visible && sink < 1;
    m.position.set(...p); m.rotation.set(0, ry, 0); m.scale.setScalar(sc);
  });
  // money pulse
  const mp = t > 25.6 && t < 31.3 ? 1 + Math.sin(k01(t, 25.6, 26.1) * Math.PI) * 0.08 : 1; S.money.scale.setScalar(mp);
  // crane 0: hook lowering ₸
  const tk = k01(t, 24.35, 25.45); const armRot = t < 24.35 ? lerp(0.9, 0, sstep(t, 23.6, 24.3)) : (t > 25.6 ? lerp(0, 0.9, sstep(t, 25.6, 26.3)) : 0);
  S.crane0arm.rotation.y = armRot;
  const cableL = t < 25.45 ? 0.4 + (t > 24.35 ? (1 - (1 - bounceDrop(tk))) * 0.1 : 0) : 0.4;
  S.crane0cable.scale.y = 0.6; S.crane0cable.position.y = -0.3; S.crane0hook.position.y = -0.62;
  // ₸ follows hook when hanging
  if (t > 23.4 && t < 24.35) { const d = S.digits[6]; const hp = new THREE.Vector3(-2.4, -0.7, 0); S.crane0arm.localToWorld(hp); d.parent.worldToLocal(hp); d.position.set(hp.x, hp.y - 1.3, hp.z); }
  S.crane0arm.updateMatrixWorld(true);
  S.pfRing.material.color.setHSL(0.55, 1, 0.65 + 0.25 * Math.max(0, Math.sin(t * 6)) * (t > 25.6 && t < 26.6 ? 1 : 0));

  // ---- price plaque ----
  const pa = eio(k01(t, 31.35, 32.3)); const pcx = lerp(8.5, 0.6, pa);
  S.pcart.position.set(pcx, F[0], 0.3); S.pcart.rotation.y = 0; S.pcart.visible = t > 31.3 && t < 33.6;
  if (t > 32.6) { const k = eio(k01(t, 32.6, 33.4)); S.pcart.position.x = lerp(0.6, 8.5, k); }
  const up = k01(t, 32.25, 32.75);
  const slideAway = eio(k01(t, 34.75, 35.4));
  S.plaque.visible = t > 31.3;
  if (t < 32.25) { S.plaque.position.set(pcx, F[0] + 0.32, 0.65); S.plaqueInner.rotation.x = -Math.PI / 2; S.plaque.scale.setScalar(0.9); }
  else { S.plaque.position.set(lerp(0.6, 0.3, eout(up)) + lerp(0, -2.15, slideAway), lerp(F[0] + 0.32, F[0] + 0.22, eout(up)) + lerp(0, 0.0, slideAway), lerp(0.65, 0.35, eout(up)) + lerp(0, -0.9, slideAway)); S.plaqueInner.rotation.x = lerp(-Math.PI / 2, 0, back(up)); S.plaque.scale.setScalar(lerp(0.9, 1, eout(up)) * lerp(1, 0.55, slideAway) * (1 + (t > 32.7 && t < 33.2 ? Math.sin(k01(t, 32.7, 33.2) * Math.PI) * 0.06 : 0))); }
  if (t > 39.3) { const k = eio(k01(t, 39.3, 40.2)); S.plaque.scale.setScalar(0.55 * (1 - k) + 0.001); S.plaque.visible = k < 1; }

  // ---- gift ----
  const ga = eio(k01(t, 35.4, 36.25)); const gx = lerp(8.5, 0.3, ga);
  S.gcart.position.set(gx + 0.25, F[0], 0.55); S.gcart.visible = t > 35.3 && t < 39.6; S.gcart.rotation.y = 0;
  S.gift.position.set(gx + 0.25, F[0] + 0.27, 0.55); S.gift.visible = t > 35.3 && t < 40.3; S.gift.rotation.y = -0.25 + ga * 0.25;
  if (t > 39.3) { const k = sstep(t, 39.3, 40.0); S.gift.scale.setScalar(1 - k * 0.999); S.gcart.scale.setScalar(1 - k * 0.999); } else { S.gift.scale.setScalar(1); S.gcart.scale.setScalar(1); }
  const lk = k01(t, 36.35, 36.95); S.lid.position.set(lerp(0, 1.8, eout(lk)), 1.2 + Math.sin(lk * Math.PI) * 1.4 + (lk > 0 ? -lk * 0.6 : 0), 0); S.lid.rotation.set(0, 0, -eout(lk) * 1.9);
  if (t > 36.35 && t < 36.45) S.lid.position.y += (t - 36.35) * 2; S.lid.visible = lk < 0.98;
  const bkk = k01(t, 36.5, 37.4); const be = eout(bkk); S.book.visible = t > 36.45 && t < 40.4;
  S.book.position.set(0.55, F[0] + 0.9 + be * 2.1, 0.75 + be * 0.6); S.book.rotation.set(-0.05, (1 - be) * 6.28 + Math.sin(t * 1.6) * 0.06, 0); S.book.scale.setScalar(Math.max(0.001, 0.4 + 0.6 * back(bkk)) * (t > 39.3 ? 1 - sstep(t, 39.3, 40.1) : 1));
  S.bookGlow.material.opacity = be * (0.7 + 0.3 * Math.sin(t * 4));

  updateConfetti(t);
}
function bounceDrop(k) { // 0..1 drop with small bounce
  if (k <= 0) return 0; if (k >= 1) return 1;
  const n1 = 7.5625, d1 = 2.75; let x = k;
  if (x < 1 / d1) return n1 * x * x; if (x < 2 / d1) return n1 * (x -= 1.5 / d1) * x + 0.75; if (x < 2.5 / d1) return n1 * (x -= 2.25 / d1) * x + 0.9375; return n1 * (x -= 2.625 / d1) * x + 0.984375;
}

// ---------------- MAIN ----------------
let ov, ovc;
window.setup = async (opts = {}) => {
  window.DEBUG = !!opts.debug;
  const cv = document.getElementById('gl'); renderer = setupRenderer(cv, W, H);
  ov = document.getElementById('ov'); ovc = ov.getContext('2d');
  scene = new THREE.Scene(); scene.background = new THREE.Color(0xe8eef8);
  scene.environment = envMap(renderer); scene.environmentIntensity = 0.55;
  scene.fog = new THREE.Fog(0xe8eef8, 70, 160);
  camera = new THREE.PerspectiveCamera(46, W / H, 0.1, 400);
  // shift principal point to the safe-zone centre (472.5, 885)
  camera.setViewOffset(W, H, 540 - 472.5, 960 - 885, W, H);
  M = mats(); fontI = await loadFont();
  buildRoom(); buildPhone(); buildFloors(); buildEditor(); buildAnimator(); buildWeb(); buildTop(); buildStage(); buildChat(); buildCore(); buildConfetti();
  S.chatPhase = t => {
    if (t < 15) { const n = Math.floor(clamp((t - 11.05) / 0.9) * 21); const sent = t > 12.05; return { typed: n, sent, sentK: (t - 12.05) / 0.25, press: t > 11.95 && t < 12.15 ? 1 : 0, reply: sent ? k01(t, 12.25, 12.4) : 0 }; }
    return { typed: 21, sent: true, sentK: (t - 21.55) / 0.25, press: 0, reply: k01(t, 21.8, 22.0) };
  };
  buildActors();
  return true;
};

window.draw = (t) => {
  camAt(t);
  camera.updateMatrixWorld();
  for (const a of actors) { const p = a.fn(a.R, t) || {}; p.t = t; pose(a.R, p); }
  upd(t);
  for (const s of screens) s.draw(t);
  renderer.render(scene, camera);
  drawOverlay(ovc, t, { W, H, SAFE, debug: window.DEBUG, project: projectBoxes });
  return true;
};

// debug: projected screen bboxes of key objects
const _b = new THREE.Box3(), _p = new THREE.Vector3();
function projectBoxes() {
  const list = [];
  const reg = [['money', S.money], ['plaque', S.plaque], ['book', S.book], ['gift', S.gift], ['sign', S.sign], ['edMon', S.edMon], ['anMon', S.anMon], ['webMon', S.webMon], ['chat', S.chat.mesh], ['core', S.core], ['char', S.char]];
  for (const [n, o] of reg) {
    if (!o.visible) continue; _b.setFromObject(o); if (_b.isEmpty()) continue;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) { _p.set(i & 1 ? _b.max.x : _b.min.x, i & 2 ? _b.max.y : _b.min.y, i & 4 ? _b.max.z : _b.min.z).project(camera); const x = (_p.x + 1) / 2 * W, y = (1 - _p.y) / 2 * H; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    list.push({ n, x0, y0, x1, y1 });
  }
  for (const a of actors) { if (!a.R.root.visible) continue; _p.copy(a.R.root.position); _p.y += 0.6; _p.project(camera); if (_p.z < 1 && Math.abs(_p.x) < 1.2 && Math.abs(_p.y) < 1.2) list.push({ n: 'r', x0: (_p.x + 1) / 2 * W - 2, y0: (1 - _p.y) / 2 * H - 2, x1: (_p.x + 1) / 2 * W + 2, y1: (1 - _p.y) / 2 * H + 2 }); }
  return list;
}
window.dbgInfo = () => ({ lockVis: S.lock.mesh.visible, op: S.lock.mesh.material.opacity, pos: S.lock.mesh.getWorldPosition(new THREE.Vector3()).toArray(), cw: S.lock.cv.width, px: Array.from(S.lock.ctx.getImageData(270, 540, 1, 1).data) });
