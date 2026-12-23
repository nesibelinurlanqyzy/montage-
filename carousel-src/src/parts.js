import {staticFile} from 'remotion';
import {THREE, C, col, mat, slab, panel, box, ball, caps, torus, group, mascot, drawTex, rr, F, rnd, clamp, lerp, smooth, rrPlane} from './kit.js';

/* ---------- kinetic text ---------- */
let mctx;
export function measure(s, size, w = 900) { mctx = mctx || document.createElement('canvas').getContext('2d'); mctx.font = F(size, w); return mctx.measureText(s).width; }
// lines: ['слово {акцент}']; fit = max width in px, size = upper bound
export function type(dom, {lines, x = 80, y, size = 100, fit = 920, color = '#fff', hot = C.B, w = 900, lh = 1.08, align = 'left', track = -0.02}) {
  const plain = lines.map((l) => l.replace(/[{}]/g, ''));
  const s = Math.min(size, ...plain.map((l) => (fit / (measure(l, 100, w) + track * 100 * l.length)) * 100));
  const el = document.createElement('div');
  Object.assign(el.style, {position: 'absolute', left: x + 'px', top: y + 'px', width: 1080 - 2 * x + 'px', fontSize: s + 'px', lineHeight: lh, fontWeight: w, color, letterSpacing: track + 'em', textAlign: align, whiteSpace: 'nowrap', transformStyle: 'preserve-3d'});
  const words = [], chars = [], inner = [], rows = [];
  lines.forEach((l) => {
    const row = document.createElement('div'); row.style.transformStyle = 'preserve-3d'; let on = false; rows.push(row);
    l.split(' ').forEach((wd, i, a) => {
      const we = document.createElement('span'); Object.assign(we.style, {display: 'inline-block', transformStyle: 'preserve-3d', transformOrigin: '0% 100%'});
      for (const ch of wd) {
        if (ch === '{') { on = true; continue; } if (ch === '}') { on = false; continue; }
        const o = document.createElement('span'), n = document.createElement('span'); o.style.display = n.style.display = 'inline-block'; n.textContent = ch; if (on) n.style.color = hot; o.appendChild(n); we.appendChild(o); chars.push(o); inner.push(n);
      }
      row.appendChild(we); words.push(we); if (i < a.length - 1) row.appendChild(document.createTextNode(' '));
    });
    el.appendChild(row);
  });
  dom.appendChild(el);
  const base = dom.getBoundingClientRect(), k = base.width / 1080 || 1;
  const homes = chars.map((c) => { const r = c.getBoundingClientRect(); return [(r.left - base.left + r.width / 2) / k, (r.top - base.top + r.height / 2) / k]; });
  return {el, words, chars, inner, rows, homes, size: s, height: s * lh * lines.length};
}
export const wordsUp = (tl, T, at, stag = 0.09) => tl.fromTo(T.words, {yPercent: 70, rotationX: -95, z: -260, opacity: 0}, {yPercent: 0, rotationX: 0, z: 0, opacity: 1, duration: 0.55, stagger: stag, ease: 'back.out(1.7)'}, at);
export const charsSlam = (tl, T, at, stag = 0.022) => tl.fromTo(T.chars, {scale: 2.6, rotation: (i) => (rnd(i) - 0.5) * 50, y: (i) => -80 - rnd(i + 9) * 90, opacity: 0}, {scale: 1, rotation: 0, y: 0, opacity: 1, duration: 0.42, stagger: stag, ease: 'power4.out'}, at);
export const rowsSlide = (tl, T, at) => tl.fromTo(T.words, {x: (i) => 160 + i * 14, skewX: -24, opacity: 0}, {x: 0, skewX: 0, opacity: 1, duration: 0.6, stagger: 0.045, ease: 'expo.out'}, at);
export const textOut = (tl, T, at) => tl.to(T.words, {yPercent: -60, rotationX: 80, z: -200, opacity: 0, duration: 0.3, stagger: 0.012, ease: 'power3.in'}, at);

/* ---------- images / clips ---------- */
export async function img(name) {
  try { const t = await new THREE.TextureLoader().loadAsync(staticFile(name)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; } catch (e) { return null; }
}
// 5x5 sprite atlas of a real slide segment
export async function clip(name) {
  let t = await img(`clips/${name}.jpg`);
  if (!t) { t = drawTex(500, 320, (x) => { const g = x.createLinearGradient(0, 0, 500, 320); g.addColorStop(0, C.L); g.addColorStop(1, C.O); x.fillStyle = g; x.fillRect(0, 0, 500, 320); }); t.redraw(); t.play = () => {}; return t; }
  t.repeat.set(0.2, 0.2); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter;
  t.play = (s) => { const i = Math.floor(s * 12) % 24; t.offset.set((i % 5) / 5, 1 - (Math.floor(i / 5) + 1) / 5); }; return t;
}
export function playBadge(s = 1, m = mat.gloss('#fff')) {
  const sh = new THREE.Shape(); sh.moveTo(-0.16, -0.24); sh.lineTo(0.27, 0); sh.lineTo(-0.16, 0.24); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, {depth: 0.08, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 5}); g.translate(0, 0, -0.04); const x = new THREE.Mesh(g, m); x.scale.setScalar(s); x.castShadow = true; return x;
}

/* ---------- the "footage": a hoverboard ride rendered live to a texture ---------- */
export class MiniWorld {
  constructor(st, w = 1080, h = 620) {
    this.st = st; this.asp = w / h;
    const clayM = new THREE.MeshStandardMaterial({color: '#a9a9a9', roughness: 1, metalness: 0, envMapIntensity: 0.12});
    const mk = (clay) => {
      const s = new THREE.Scene(); s.environment = st.env; const m = mascot(clay ? clayM : null); const board = slab(1.1, 3.1, 0.2, 0.5, clay ? clayM : mat.candy(C.L), 0.08); board.rotation.set(-Math.PI / 2, 0, 0); board.rotation.z = 0; board.position.y = 0.02;
      const under = new THREE.Mesh(rrPlane(0.8, 2.6, 0.38), mat.glow(C.B, clay ? 0.2 : 3)); under.rotation.x = Math.PI / 2; under.position.y = -0.12;
      const g = group(m, board, under); s.add(g); s.g = g; s.m = m;
      const l = new THREE.DirectionalLight('#fff', clay ? 1.1 : 2.4); l.position.set(-4, 7, 6); s.add(l); const a = new THREE.AmbientLight('#fff', clay ? 0.9 : 0.15); s.add(a);
      const r = new THREE.DirectionalLight(C.L, clay ? 0 : 4); r.position.set(3, 3, -6); s.add(r); return s;
    };
    this.A = mk(true); this.B = mk(false); this.A.background = col('#6f6f6f'); this.bgFlat = col('#8b8b8b');
    // world
    const w3 = this.world = new THREE.Group(); this.B.add(w3);
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), new THREE.ShaderMaterial({vertexShader: 'varying vec2 v; void main(){v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v; void main(){ vec3 a=vec3(1.,.09,0.),b=vec3(1.,.46,.07),c=vec3(.012,.008,.007); float y=v.y; vec3 k=mix(b,a,smoothstep(.44,.56,y)); k=mix(k,c,smoothstep(.53,.78,y)); gl_FragColor=vec4(k,1.);}'}));
    sky.position.set(0, 4, -45); w3.add(sky);
    this.sun = new THREE.Mesh(new THREE.CircleGeometry(7.5, 64), mat.glow('#FFD9A0', 1.9)); this.sun.position.set(0, 4.6, -44); w3.add(this.sun);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(120, 80), new THREE.MeshPhysicalMaterial({color: '#150b06', roughness: 0.22, metalness: 0.6, envMapIntensity: 0.7})); fl.rotation.x = -Math.PI / 2; fl.position.set(0, -0.9, -20); w3.add(fl);
    this.blocks = [...Array(26)].map((_, i) => { const hh = 1.5 + rnd(i) * 7, m = i % 4 === 0 ? mat.candy(C.O) : i % 4 === 1 ? mat.gloss('#201612') : i % 4 === 2 ? mat.gloss('#130d0a') : mat.chrome({color: '#c9b9ad'}); const b = box(1.6 + rnd(i + 5) * 1.6, hh, 1.8, 0.12, m); b.castShadow = false; b.userData = {x: (i % 2 ? 1 : -1) * (4.2 + rnd(i + 3) * 7), z: -i * 1.9, h: hh}; w3.add(b); return b; });
    this.lines = [...Array(12)].map((_, i) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.02, 2.4), mat.glow(C.L, 1.6)); b.userData = {x: (i % 2 ? 1 : -1) * 1.7, z: -i * 3.6}; w3.add(b); return b; });
    this.fx = new THREE.Group(); this.B.add(this.fx);
    this.parts = [...Array(46)].map((_, i) => { const b = i % 3 ? ball(0.04 + rnd(i) * 0.07, mat.glow(i % 2 ? C.L : C.B, 2.6)) : new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 1.8), mat.glow('#fff', 1.8)); b.castShadow = false; const an = rnd(i + 2) * 6.28; b.userData = {x: Math.cos(an) * (2.2 + rnd(i + 7) * 3.2), y: 2 + Math.sin(an) * (1.7 + rnd(i + 8) * 2.4), z: rnd(i + 11) * 30}; this.fx.add(b); return b; });
    this.cam = new THREE.PerspectiveCamera(36, this.asp, 0.1, 100);
    const rt = () => { const r = new THREE.WebGLRenderTarget(w, h, {type: THREE.HalfFloatType, samples: 4}); return r; };
    this.rA = rt(); this.rB = rt(); this.rC = rt();
  }
  animate(t, o = {}) {
    const s = Math.sin, sw = s(t * 3.1), {view = 0, hide = false, dur = 8.5} = o; const w = (2 * Math.PI) / dur;
    [this.A, this.B].forEach((S) => { S.g.position.set(s(t * w * 3) * 0.55, 0.15 + s(t * w * 6) * 0.13, 0); S.g.rotation.set(0.05, -0.35 + s(t * w * 3 + 0.6) * 0.3, -s(t * w * 3 + 0.4) * 0.16); S.m.pose({ty: -0.12, lean: 0.12, sq: 0.97 + 0.03 * s(t * w * 12), twist: 0.3, hy: -0.15 + 0.2 * s(t * w * 3), hz: 0.1 * sw, aL: 1.35 + 0.3 * s(t * w * 9), aR: 1.2 - 0.3 * s(t * w * 9), bL: -0.35, bR: -0.35, lL: -0.35, lR: 0.35, kL: 0.35, kR: 0.2, spread: 0.22, blink: (t % 2.1) > 0.12 ? 1 : 0.1}); S.g.visible = !hide; });
    this.blocks.forEach((b) => { const z = ((b.userData.z + t * 11.6235 + 100) % 49.4) - 40; b.position.set(b.userData.x, b.userData.h / 2 - 0.95, z); b.visible = z < 3; });
    this.lines.forEach((b) => { b.position.set(b.userData.x, -0.86, ((b.userData.z + t * 15.2471 + 86.4) % 43.2) - 36); });
    this.parts.forEach((b) => { b.position.set(b.userData.x, b.userData.y, ((b.userData.z + t * 21.1765) % 30) - 24); });
    const v = [[0.5, 2.0, 9.6, 0, 1.85], [-4.4, 1.0, 7.0, 0, 1.9], [3.2, 4.6, 7.6, 0, 1.6]][view]; this.cam.position.set(v[0] + s(t * w) * 0.5, v[1], v[2]); this.cam.lookAt(v[3], v[4], 0);
  }
  render(which, fx = 0) {
    const r = this.st.r, rt = {A: this.rA, B: this.rB, C: this.rC}[which], S = which === 'A' ? this.A : this.B; const sh = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    this.world.visible = which === 'C'; this.fx.visible = which === 'C' && fx > 0; this.fx.scale.setScalar(Math.max(0.01, fx)); if (which === 'B') this.B.background = this.bgFlat; if (which === 'C') this.B.background = null;
    r.setRenderTarget(rt); r.setClearColor(0, 1); r.clear(); r.render(S, this.cam); r.setRenderTarget(null); r.shadowMap.autoUpdate = sh; return rt.texture;
  }
}

/* ---------- finished website, drawn once and cut into 3D pieces ---------- */
export const SITE = {w: 1800, h: 1320};
export function site(flat) {
  const only = flat === 'text';
  const t = drawTex(SITE.w, SITE.h, (x, w, h) => {
    if (!only) {
    x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = C.K; x.fillRect(0, 0, w, 120);
    [C.O, C.L, '#fff'].forEach((c, i) => { x.beginPath(); x.arc(64 + i * 50, 60, 16, 0, 7); x.fillStyle = c; x.fill(); }); rr(x, 260, 32, 1100, 56, 28, '#343434'); }
    x.fillStyle = C.K; x.font = F(168); x.textBaseline = 'alphabetic'; x.fillText('Таңғы', 90, 340); x.fillStyle = C.O; x.fillText('кофе', 90, 505);
    x.fillStyle = '#555'; x.font = F(46, 400); x.fillText('Күніңді хош иіспен баста', 94, 600); if (only) return;
    rr(x, 90, 660, 520, 130, 65, C.O); x.fillStyle = '#fff'; x.font = F(48, 700); x.fillText('Тапсырыс беру', 162, 742);
    const g = x.createRadialGradient(1340, 440, 40, 1340, 480, 420); g.addColorStop(0, C.L); g.addColorStop(1, C.O); rr(x, 960, 180, 760, 620, 60, g);
    if (flat === true) { x.fillStyle = C.K; x.beginPath(); x.ellipse(1330, 690, 250, 40, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(1160, 370, 330, 310, [20, 20, 150, 150]); x.fill(); x.lineWidth = 40; x.strokeStyle = '#fff'; x.beginPath(); x.arc(1500, 490, 70, -1.5, 1.6); x.stroke(); }
    [['Капучино', C.L, C.K], ['Латте', C.K, '#fff'], ['Раф', C.O, '#fff']].forEach(([n, b, f], i) => {
      const X = 90 + i * 556, Y = 880; rr(x, X, Y, 518, 370, 46, b); x.fillStyle = f; x.font = F(58, 900); x.fillText(n, X + 44, Y + 316);
      x.save(); x.translate(X + 259, Y + 130); x.fillStyle = f; x.beginPath(); x.roundRect(-80, -50, 160, 120, [14, 14, 60, 60]); x.fill(); x.lineWidth = 18; x.strokeStyle = f; x.beginPath(); x.arc(82, -2, 32, -1.4, 1.5); x.stroke(); x.restore();
    });
  }); t.redraw(); return t;
}
export function cup() {
  const o = mat.candy('#ffffff', {metalness: 0.05}), pts = [[0, -0.75], [0.52, -0.75], [0.62, -0.68], [0.86, 0.1], [0.95, 0.7], [0.9, 0.74], [0.84, 0.7], [0.78, 0.3]].map((p) => new THREE.Vector2(...p));
  const c = new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(50), 64), o); c.castShadow = true;
  const cof = new THREE.Mesh(new THREE.CircleGeometry(0.85, 48), mat.gloss('#5a2108')); cof.rotation.x = -Math.PI / 2; cof.position.y = 0.52;
  const hd = torus(0.36, 0.1, o); hd.position.set(1.05, 0.05, 0); hd.scale.y = 1.15;
  const sau = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.0, 0.13, 64), mat.gloss('#171717')); sau.position.y = -0.82; sau.castShadow = true;
  const rim = torus(1.34, 0.045, mat.chrome()); rim.rotation.x = Math.PI / 2; rim.position.y = -0.76;
  return group(c, cof, hd, sau, rim);
}
/* editor preview, drawn live */
export const editor = () => drawTex(900, 590, (x, w, h, t, im) => {
  x.fillStyle = '#111'; x.fillRect(0, 0, w, h); const g = x.createLinearGradient(0, 30, 0, 330); g.addColorStop(0, C.O); g.addColorStop(1, C.L); rr(x, 200, 30, 500, 300, 22, g);
  { const bx = 450 + 40 * Math.sin(t * 2.2), by = 180 + 10 * Math.sin(t * 4.4); x.fillStyle = '#fff'; x.beginPath(); x.arc(450, 180, 128, 0, 7); x.globalAlpha = 0.35; x.fill(); x.globalAlpha = 1; rr(x, bx - 95, by - 70, 190, 140, 60, '#fff'); rr(x, bx - 76, by - 46, 152, 92, 44, '#111'); x.fillStyle = C.L; [-32, 32].forEach((q) => { x.beginPath(); x.ellipse(bx + q, by, 11, 20, 0, 0, 7); x.fill(); }); rr(x, bx - 5, by - 104, 10, 36, 5, '#111'); x.beginPath(); x.arc(bx, by - 108, 13, 0, 7); x.fillStyle = C.O; x.fill(); }
  if (im) { x.save(); rr(x, 200, 30, 500, 300, 22); x.clip(); im(x); x.restore(); }
  rr(x, 30, 30, 140, 300, 18, '#242424'); rr(x, 730, 30, 140, 300, 18, '#242424'); for (let i = 0; i < 3; i++) { rr(x, 50, 52 + i * 90, 100, 70, 12, [C.L, '#444', C.O][i]); rr(x, 750, 66 + i * 80, 100, 10, 5, '#555'); x.beginPath(); x.arc(770 + 60 * (0.5 + 0.5 * Math.sin(t * 2 + i * 2)), 71 + i * 80, 14, 0, 7); x.fillStyle = C.B; x.fill(); }
  const tr = [[0, 330, C.O], [340, 220, C.L], [570, 270, C.B]], T = [[70, 200, '#fff'], [300, 330, '#777'], [660, 180, '#fff']], U = [[0, 480, '#3a3a3a'], [500, 340, '#3a3a3a']];
  [tr, T, U].forEach((L, k) => L.forEach(([a, b, c]) => rr(x, 30 + a, 360 + k * 70, b - 10, 56, 14, c)));
  x.fillStyle = C.L; for (let i = 0; i < 84; i++) { const a = 6 + 34 * Math.abs(Math.sin(i * 0.9) * Math.sin(i * 0.23)); x.fillRect(44 + i * 9.6, 528 - a / 2, 5, a); }
  const X = 40 + ((t * 0.16) % 1) * 820; x.fillStyle = '#fff'; x.fillRect(X - 3, 346, 6, 226); x.beginPath(); x.moveTo(X - 16, 340); x.lineTo(X + 16, 340); x.lineTo(X, 364); x.fill();
});
export function shockRing(c = C.L) { const m = new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 96), new THREE.MeshBasicMaterial({color: col(c).multiplyScalar(1.05), transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false})); m.set = (p, R) => { m.visible = p > 0 && p < 1; m.scale.setScalar(Math.max(0.01, R * (1 - Math.pow(1 - clamp(p), 3)))); m.material.opacity = Math.pow(1 - clamp(p), 1.5); }; return m; }
export function burst(n, seed, mats, R = 5) {
  const g = new THREE.Group(); const it = [...Array(n)].map((_, i) => { const m = mats[i % mats.length], s = 0.07 + rnd(seed + i) * 0.13; const b = i % 3 === 0 ? ball(s, m) : i % 3 === 1 ? box(s * 1.8, s * 1.8, s * 1.8, s * 0.35, m) : torus(s * 1.2, s * 0.4, m); const a = rnd(seed + i + 50) * 6.283; b.userData = [Math.cos(a), Math.sin(a), 0.4 + rnd(seed + i + 90) * 0.8, rnd(seed + i + 20) - 0.3]; b.castShadow = false; g.add(b); return b; });
  g.set = (p, grav = 1.6) => { g.visible = p > 0 && p < 1; if (!g.visible) return; const e = 1 - Math.pow(1 - p, 3.2); it.forEach((b, i) => { const [x, y, v, z] = b.userData; b.position.set(x * v * R * e, y * v * R * e - grav * p * p, z * 5 * e); b.rotation.set(p * 9 * v, p * 7, i); b.scale.setScalar(Math.max(0.001, 1 - Math.pow(p, 3))); }); }; return g;
}
export function bubble(m, heart = false) {
  const s = new THREE.Shape();
  if (heart) { s.moveTo(0, -0.45); s.bezierCurveTo(-0.9, 0.1, -0.55, 0.75, 0, 0.3); s.bezierCurveTo(0.55, 0.75, 0.9, 0.1, 0, -0.45); }
  else { s.absarc(0, 0, 0.5, -1.9, 4.05, false); s.lineTo(-0.52, -0.66); s.closePath(); }
  const g = new THREE.ExtrudeGeometry(s, {depth: 0.16, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.09, bevelSegments: 6, curveSegments: 24}); g.translate(0, 0, -0.08); const x = new THREE.Mesh(g, m); x.castShadow = true; return x;
}
export function plane3D(m) {
  const s = new THREE.Shape(); s.moveTo(-0.42, 0.42); s.lineTo(0.55, 0); s.lineTo(-0.42, -0.42); s.lineTo(-0.26, -0.07); s.lineTo(0.12, 0); s.lineTo(-0.26, 0.07); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {depth: 0.1, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.06, bevelSegments: 5}); g.translate(0, 0, -0.05); const x = new THREE.Mesh(g, m); x.castShadow = true; return x;
}
