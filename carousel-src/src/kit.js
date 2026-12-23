import * as THREE from 'three';
import {FontLoader} from 'three/examples/jsm/loaders/FontLoader.js';
import {TextGeometry} from 'three/examples/jsm/geometries/TextGeometry.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import fontData from './geologica.json';
export {THREE};
export const C = {O: '#FF5500', B: '#FF7900', L: '#FFB347', W: '#FFFFFF', K: '#171717'};
export const col = (c) => new THREE.Color(c);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, p) => a + (b - a) * p;
export const smooth = (a, b, x) => { const p = clamp((x - a) / (b - a)); return p * p * (3 - 2 * p); };
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const px = (x, y) => [(x - 540) / 100, (675 - y) / 100]; // screen px -> world at z=0
export const W = 1080, H = 1350, CAM_Z = 6.75 / Math.tan((15 * Math.PI) / 180);
const font = new FontLoader().parse(fontData);

/* ---------- studio lighting baked to an environment map ---------- */
export function studioEnv(renderer, mode) {
  const s = new THREE.Scene();
  const base = {black: '#0b0705', orange: '#4a2412', white: '#c9c7c5'}[mode];
  s.background = col(base);
  const panel = (w, h, x, y, z, c, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: col(c).multiplyScalar(i), side: THREE.DoubleSide}));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  const k = mode === 'white' ? 0.75 : 1;
  panel(9, 3, 0, 9, 3, '#fffaf4', 7 * k);          // top softbox
  panel(1.6, 11, -9, 1, 3, '#fffaf4', 7 * k);      // left strip
  panel(1.0, 11, 9, 2, 1, '#fffaf4', 6 * k);       // right strip
  if (mode !== 'white') panel(5, 5, 7, -2, 8, C.L, 1.6);                // orange bounce
  if (mode !== 'white') panel(7, 3, -5, -7, 5, C.B, 1.8);
  panel(10, 5, 0, 2, -10, C.L, 2.2);            // rim
  panel(3, 1.2, 3, 5, 9, '#fffaf4', 4 * k);
  if (mode !== 'black') panel(12, 1.4, 0, -1.5, 10, '#111', 1); // dark flag gives chrome an edge
  const g = new THREE.PMREMGenerator(renderer);
  const t = g.fromScene(s, 0.012).texture; g.dispose();
  return t;
}

/* ---------- materials ---------- */
// Lit surfaces pick up white light and drift to coral, so brand oranges are pre-shifted and get a little self-light.
const LIT = {'#FF5500': '#FF6400', '#FF7900': '#FF8A0A', '#FFB347': '#FFB740'};
const warm = (c, k = 0.16) => (LIT[c] ? {color: LIT[c], emissive: c, emissiveIntensity: k, specularColor: '#FF9A30', specularIntensity: 0.5} : /^#fff(fff)?$/i.test(c) ? {color: c, emissive: '#ffffff', emissiveIntensity: 0.2} : {color: c});
export const mat = {
  gloss: (c, o = {}) => new THREE.MeshPhysicalMaterial({...warm(c), roughness: 0.28, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.85, ...o}),
  chrome: (o = {}) => new THREE.MeshPhysicalMaterial({color: '#f1efed', roughness: 0.09, metalness: 1, envMapIntensity: 1.15, ...o}),
  candy: (c = C.O, o = {}) => new THREE.MeshPhysicalMaterial({...warm(c, 0.2), roughness: 0.2, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.1, ...o}),
  glass: (o = {}) => new THREE.MeshPhysicalMaterial({color: '#ffffff', roughness: 0.06, metalness: 0, transparent: true, opacity: 0.22, clearcoat: 1, envMapIntensity: 1.6, side: THREE.DoubleSide, depthWrite: false, ...o}),
  glow: (c, i = 2) => new THREE.MeshBasicMaterial({color: col(c).multiplyScalar(i)}),
  screen: (tex, o = {}) => new THREE.MeshBasicMaterial({map: tex, ...o}),
};

/* ---------- geometry ---------- */
export function rrShape(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, 1.5 * Math.PI);
  return s;
}
// Front face plane with 0..1 UVs (or a crop [u0,v0,u1,v1]) and rounded corners
export function rrPlane(w, h, r, crop = [0, 0, 1, 1]) {
  const g = new THREE.ShapeGeometry(rrShape(w, h, r), 12), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, lerp(crop[0], crop[2], p.getX(i) / w + 0.5), lerp(crop[1], crop[3], p.getY(i) / h + 0.5));
  return g;
}
// Rounded slab with soft bevel, centred, front face at z = d/2
export function slab(w, h, d, r, material, bevel = Math.min(0.06, d * 0.45)) {
  const g = new THREE.ExtrudeGeometry(rrShape(w - 2 * bevel, h - 2 * bevel, Math.max(0.01, r - bevel)), {depth: Math.max(0.001, d - 2 * bevel), bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 14});
  g.translate(0, 0, -(d - 2 * bevel) / 2);
  const m = new THREE.Mesh(g, material); m.castShadow = m.receiveShadow = true; return m;
}
export const box = (w, h, d, r, m) => { const x = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, r), m); x.castShadow = x.receiveShadow = true; return x; };
export const ball = (r, m) => { const x = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), m); x.castShadow = x.receiveShadow = true; return x; };
export const caps = (r, l, m) => { const x = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 10, 28), m); x.castShadow = x.receiveShadow = true; return x; };
export const torus = (R, r, m) => { const x = new THREE.Mesh(new THREE.TorusGeometry(R, r, 28, 120), m); x.castShadow = true; return x; };
export const group = (...c) => { const g = new THREE.Group(); c.forEach((x) => g.add(x)); return g; };

// Panel: slab body + textured face
export function panel(w, h, d, r, tex, body = mat.chrome(), inset = 0.05) {
  const g = group(slab(w, h, d, r, body));
  const f = new THREE.Mesh(rrPlane(w - inset * 2, h - inset * 2, Math.max(0.02, r - inset)), mat.screen(tex));
  f.position.z = d / 2 + 0.006; g.add(f); g.face = f;
  const gl = new THREE.Mesh(f.geometry, new THREE.MeshPhysicalMaterial({color: '#000', roughness: 0.05, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, clearcoat: 1, envMapIntensity: 1.6, depthWrite: false}));
  gl.position.z = d / 2 + 0.012; g.add(gl); g.gloss = gl;
  return g;
}

/* Letter faces: exact brand gradient with a travelling light streak; the bevels stay real chrome */
export const faceMat = (lo, hi, h) => new THREE.ShaderMaterial({uniforms: {lo: {value: col(lo)}, hi: {value: col(hi)}, h: {value: h}, s: {value: -9}},
  vertexShader: 'varying vec3 p; varying vec3 n; varying float ly; void main(){ ly=position.y; vec4 w=modelMatrix*vec4(position,1.); p=w.xyz; n=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }',
  fragmentShader: `varying vec3 p; varying vec3 n; varying float ly; uniform vec3 lo,hi; uniform float h,s; void main(){ float y=clamp(ly/h+.5,0.,1.); vec3 c=mix(lo,hi,smoothstep(.1,1.,y)*.85);
    float d=p.x+p.y*.45-s+n.x*5.; c+=vec3(1.,.8,.45)*(exp(-d*d*3.)*.9+exp(-(d-.75)*(d-.75)*30.)*.5); c+=vec3(1.,.6,.2)*.16*smoothstep(.0,.03,.5-abs(y-.62)*1.)*step(.62,y); c*=.55+.45*clamp(n.z,0.,1.); gl_FragColor=vec4(c,1.); }`});
/* 3D letters: returns group with .letters[] each pivoted at its own centre */
export function text3D(str, {size = 2, depth = 0.55, bevel = 0.05, front, side, track = -0.03} = {}) {
  const g = new THREE.Group(); g.letters = []; let x = 0; const res = fontData.resolution;
  for (const ch of str) {
    const adv = (fontData.glyphs[ch].ha / res) * size;
    if (ch !== ' ') {
      const geo = new TextGeometry(ch, {font, size, depth, curveSegments: 10, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.8, bevelOffset: -bevel * 0.4, bevelSegments: 5});
      geo.translate(-adv / 2, -size * 0.35, -depth / 2);
      const m = new THREE.Mesh(geo, [front, side]); m.castShadow = m.receiveShadow = true;
      const p = group(m); p.position.x = p.homeX = x + adv / 2; p.mesh = m; g.add(p); g.letters.push(p);
      x += adv + track * size;
    } else x += adv * 0.8;
  }
  g.width = x; g.letters.forEach((l) => { l.position.x -= x / 2; l.homeX -= x / 2; });
  return g;
}

/* ---------- hero phone ---------- */
export function phone(tex, {w = 3.5, h = 7.3} = {}) {
  const d = 0.42, g = new THREE.Group();
  g.add(slab(w, h, d, 0.62, mat.chrome({color: '#d8d3cf', roughness: 0.14}), 0.1));
  const bezel = new THREE.Mesh(rrPlane(w - 0.12, h - 0.12, 0.57), mat.gloss('#050505')); bezel.position.z = d / 2 + 0.004; g.add(bezel);
  const face = new THREE.Mesh(rrPlane(w - 0.34, h - 0.34, 0.46), mat.screen(tex)); face.position.z = d / 2 + 0.01; g.add(face); g.face = face;
  const refl = new THREE.Mesh(rrPlane(w - 0.12, h - 0.12, 0.57), new THREE.MeshPhysicalMaterial({color: '#000', roughness: 0.04, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, clearcoat: 1, envMapIntensity: 1.7, depthWrite: false}));
  refl.position.z = d / 2 + 0.018; g.add(refl);
  const isl = slab(0.95, 0.27, 0.02, 0.13, mat.gloss('#000'), 0.005); isl.position.set(0, h / 2 - 0.44, d / 2 + 0.02); g.add(isl);
  const back = new THREE.Mesh(rrPlane(w - 0.1, h - 0.1, 0.58), mat.candy(C.O)); back.rotation.y = Math.PI; back.position.z = -d / 2 - 0.004; g.add(back);
  const bump = slab(1.6, 1.7, 0.16, 0.42, mat.candy(C.O)); bump.position.set(0.72, h / 2 - 1.15, -d / 2 - 0.08); g.add(bump);
  [[0.36, 0.38], [0.36, -0.38], [-0.4, 0]].forEach(([x, y]) => {
    const ring = torus(0.27, 0.05, mat.chrome()); ring.position.set(0.72 + x, h / 2 - 1.15 + y, -d / 2 - 0.17); g.add(ring);
    const len = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.08, 40), mat.gloss('#050505')); len.rotation.x = Math.PI / 2; len.position.copy(ring.position); g.add(len);
  });
  [[0.9, 0.9], [-0.1, 0.55]].forEach(([y, l]) => { const b = slab(0.07, l, 0.13, 0.03, mat.chrome(), 0.02); b.position.set(w / 2 + 0.02, y, 0); g.add(b); });
  return g;
}

/* ---------- character ---------- */
export function mascot(clay = null) {
  const m = (x) => clay || x;
  const or = m(mat.gloss(C.O, {roughness: 0.22})), br = m(mat.gloss(C.B, {roughness: 0.2})), ch = m(mat.chrome()), bk = m(mat.gloss('#0a0a0a', {roughness: 0.35, clearcoat: 0.35, clearcoatRoughness: 0.18, envMapIntensity: 0.55})), wh = m(mat.gloss('#fff'));
  const eyeM = clay ? new THREE.MeshStandardMaterial({color: '#777'}) : mat.glow(C.L, 2.1);
  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group(); root.add(body);
  const torso = caps(0.52, 0.42, or); torso.scale.set(1, 1, 0.86); torso.position.y = 1.35; body.add(torso);
  const belt = torus(0.5, 0.06, ch); belt.rotation.x = Math.PI / 2; belt.scale.set(1.02, 0.88, 1); belt.position.y = 1.08; body.add(belt);
  const badge = ball(0.17, wh); badge.scale.z = 0.4; badge.position.set(0, 1.55, 0.43); body.add(badge);
  head.position.y = 2.12; body.add(head);
  const skull = box(1.75, 1.3, 1.3, 0.56, br); skull.position.y = 0.62; head.add(skull);
  const visor = box(1.38, 0.82, 0.3, 0.148, bk); visor.position.set(0, 0.6, 0.57); head.add(visor);
  const visorB = slab(1.38, 0.82, 0.16, 0.38, bk, 0.06); visorB.position.set(0, 0.6, 0.67); head.remove(visor); head.add(visorB);
  const rim = slab(1.5, 0.94, 0.1, 0.44, ch, 0.04); rim.position.set(0, 0.6, 0.63); head.add(rim);
  const eyes = [-0.29, 0.29].map((x) => { const e = new THREE.Mesh(rrPlane(0.2, 0.36, 0.099), eyeM); e.position.set(x, 0.62, 0.762); head.add(e); return e; });
  [-1, 1].forEach((s) => { const e = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.16, 40), ch); e.rotation.z = Math.PI / 2; e.position.set(s * 0.92, 0.6, 0); e.castShadow = true; head.add(e); const c = ball(0.15, or); c.scale.x = 0.5; c.position.set(s * 1.01, 0.6, 0); head.add(c); });
  const ant = new THREE.Group(); ant.position.y = 1.24; head.add(ant); const st = caps(0.035, 0.3, ch); st.position.y = 0.18; ant.add(st); const tip = ball(0.12, clay ? or : mat.glow(C.B, 1.7)); tip.position.y = 0.44; ant.add(tip);
  const limb = (x, y, up, lo, r, end) => {
    const a = new THREE.Group(); a.position.set(x, y, 0); const u = caps(r, up, ch); u.position.y = -up / 2; a.add(u);
    const b = new THREE.Group(); b.position.y = -up - 0.05; const l = caps(r * 0.95, lo, ch); l.position.y = -lo / 2; b.add(l); a.add(b); end.position.y = -lo - 0.12; b.add(end); a.j = b; body.add(a); return a;
  };
  const arms = [-1, 1].map((s) => { const a = limb(s * 0.56, 1.72, 0.36, 0.34, 0.1, ball(0.2, or)); const sh = ball(0.19, br); a.add(sh); return a; });
  const legs = [-1, 1].map((s) => { const f = box(0.42, 0.26, 0.62, 0.12, or); const l = limb(s * 0.27, 0.86, 0.28, 0.26, 0.12, f); f.position.z = 0.1; return l; });
  // pose: z-rotations for arms (side), x for swing
  root.pose = (p) => {
    const d = {ty: 0, lean: 0, twist: 0, hx: 0, hy: 0, hz: 0, aL: 0.35, aR: 0.35, bL: 0.4, bR: 0.4, sL: 0, sR: 0, lL: 0, lR: 0, kL: 0, kR: 0, blink: 1, sq: 1, spread: 0.06, ...p};
    body.position.y = d.ty; body.rotation.set(d.lean, d.twist, 0); body.scale.set(1 / Math.sqrt(d.sq), d.sq, 1 / Math.sqrt(d.sq));
    head.rotation.set(d.hx, d.hy, d.hz); ant.rotation.z = -d.hz * 1.6 + (d.wob || 0);
    arms[0].rotation.set(d.sL, 0, -d.aL); arms[1].rotation.set(d.sR, 0, d.aR);
    arms[0].j.rotation.set(d.eL || 0, 0, -d.bL); arms[1].j.rotation.set(d.eR || 0, 0, d.bR);
    legs[0].rotation.set(d.lL, 0, -d.spread); legs[1].rotation.set(d.lR, 0, d.spread); legs[0].j.rotation.x = d.kL; legs[1].j.rotation.x = d.kR;
    eyes.forEach((e) => { e.scale.y = Math.max(0.08, d.blink); });
  };
  root.head = head; root.pose({}); return root;
}

/* ---------- canvas texture that redraws per frame ---------- */
export function drawTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const ctx = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.redraw = (...a) => { ctx.save(); draw(ctx, w, h, ...a); ctx.restore(); t.needsUpdate = true; }; return t;
}
export const F = (px, w = 900) => `${w} ${px}px Geologica`;
export const rr = (x, X, Y, w, h, r, f) => { x.beginPath(); x.roundRect(X, Y, w, h, r); if (f) { x.fillStyle = f; x.fill(); } };

/* soft blob shadow */
let blobT; export function blob(w, h, o = 0.5, c = '#000') {
  if (!blobT) { blobT = drawTex(256, 256, (x) => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, `rgba(255,255,255,${Math.pow(1 - i / 10, 2) * 1})`); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }); blobT.redraw(); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: c, map: blobT, transparent: true, opacity: o, depthWrite: false})); return m;
}

/* ---------- renderer: background + ribbon layer, main scene, motion blur, bloom, grade ---------- */
const VS = 'varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}';
const fsq = (fs, uniforms, o = {}) => new THREE.ShaderMaterial({vertexShader: VS, fragmentShader: 'varying vec2 vUv;' + fs, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...o});
export class Stage {
  constructor(canvas, mode) {
    const r = this.r = new THREE.WebGLRenderer({canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
    r.setPixelRatio(1); r.setSize(W, H, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping; r.autoClear = false;
    r.outputColorSpace = THREE.LinearSRGBColorSpace; // final pass does the sRGB encode
    this.mode = mode; this.scene = new THREE.Scene(); this.env = this.scene.environment = studioEnv(r, mode);
    this.cam = new THREE.PerspectiveCamera(30, W / H, 0.5, 120); this.cam.position.set(0, 0, CAM_Z);
    this.look = new THREE.Vector3(0, 0, 0); this.fx = {bloom: 0.4, ca: 0, flash: 0, glowX: 0.5, glowY: 0.45, glow: 1, shake: 0, roll: 0};
    const key = this.key = new THREE.DirectionalLight('#fff3e2', mode === 'white' ? 1.5 : 1.7); key.position.set(-5, 9, 11); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 5; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
    Object.assign(key.shadow.camera, {left: -8, right: 8, top: 9, bottom: -9, near: 1, far: 40}); this.scene.add(key, key.target);
    const rim = this.rim = new THREE.DirectionalLight(C.B, mode === 'white' ? 0 : 1.6); rim.position.set(7, 3, -6); this.scene.add(rim);
    // backdrop + continuous ribbon in screen space
    this.bgS = new THREE.Scene(); this.bgS.environment = this.env; this.bgC = new THREE.OrthographicCamera(-5.4, 5.4, 6.75, -6.75, -20, 20);
    const base = {black: ['#171717', '#3a1503', '#0c0c0c'], orange: ['#FF5500', '#FF7900', '#E64600'], white: ['#FFFFFF', '#FFFFFF', '#ECE7E3']}[mode];
    this.bgM = fsq(`uniform vec3 a,b,c; uniform vec3 g; uniform float t;
      void main(){ vec2 p=(vUv-vec2(g.x,g.y))*vec2(.8,1.); float d=length(p); vec3 k=mix(b,a,smoothstep(0.,.55,d/g.z));
      k=mix(k,c,smoothstep(.45,1.05,d)); gl_FragColor=vec4(k,1.); }`, {a: {value: col(base[0])}, b: {value: col(base[1])}, c: {value: col(base[2])}, g: {value: new THREE.Vector3(0.5, 0.45, 1)}, t: {value: 0}});
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.bgM); q.frustumCulled = false; q.renderOrder = -10; this.bgS.add(q);
    const l = new THREE.DirectionalLight('#fff', 1.5); l.position.set(-3, 6, 8); this.bgS.add(l);
    this.rib = [new THREE.Mesh(new THREE.BufferGeometry(), mode === 'orange' ? mat.gloss('#1a1a1a', {roughness: 0.15}) : mat.candy(C.O)), new THREE.Mesh(new THREE.BufferGeometry(), mat.chrome())];
    this.bgS.add(...this.rib);
    this.beads = [0, 1, 2].map(() => { const b = torus(0.36, 0.085, mat.chrome()); this.bgS.add(b); return b; });
    const rt = (w, h, s = 0) => new THREE.WebGLRenderTarget(w, h, {type: THREE.HalfFloatType, samples: s, depthBuffer: s > 0});
    this.rt = rt(W, H, 4); this.acc = rt(W, H); this.b = [rt(W / 4, H / 4 | 0), rt(W / 4, H / 4 | 0), rt(W / 10, H / 10), rt(W / 10, H / 10)];
    this.qs = new THREE.Scene(); this.qm = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.qm.frustumCulled = false; this.qs.add(this.qm); this.qc = new THREE.Camera();
    this.mAdd = fsq('uniform sampler2D m; uniform float k; void main(){gl_FragColor=min(texture2D(m,vUv),vec4(3.))*k;}', {m: {value: null}, k: {value: 1}}, {blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, transparent: true});
    this.mBr = fsq('uniform sampler2D m; void main(){vec3 c=vec3(0.); for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,mod(float(i),2.)*2.-1.)/vec2(1080.,1350.); c+=min(texture2D(m,vUv+o).rgb,vec3(6.));} c*=.25; float p=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(1.02,1.7,p),1.);}', {m: {value: null}});
    this.mBl = fsq('uniform sampler2D m; uniform vec2 d; void main(){vec4 s=vec4(0.); float w=0.; for(int i=-6;i<=6;i++){float k=exp(-float(i*i)/16.); s+=texture2D(m,vUv+d*float(i))*k; w+=k;} gl_FragColor=s/w;}', {m: {value: null}, d: {value: new THREE.Vector2()}});
    this.mOut = fsq(`uniform sampler2D m,b0,b1; uniform float bl,ca,fl,seed,vig;
      float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z);}
      void main(){ vec2 d=vUv-.5; vec3 c; if(ca>.0001){c=vec3(texture2D(m,vUv+d*ca).r,texture2D(m,vUv).g,texture2D(m,vUv-d*ca).b);} else c=texture2D(m,vUv).rgb;
      c+=(texture2D(b0,vUv).rgb*.6+texture2D(b1,vUv).rgb)*bl; c+=fl*vec3(1.,.55,.25);
      c*=1.-vig*smoothstep(.45,.95,length(d*vec2(.9,1.)));
      float p=max(c.r,max(c.g,c.b)); if(p>1.){ c/=p; float w=1.-1./(.22*(p-1.)+1.); c+=w*(vec3(1.)-c)*vec3(1.,.85,.5+.5*smoothstep(.5,.9,c.b));} 
      c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(vec3(.0031308),c));
      c+=(h(gl_FragCoord.xy+seed)-.5)*.018; gl_FragColor=vec4(c,1.);}`, {m: {value: null}, b0: {value: null}, b1: {value: null}, bl: {value: 0.5}, ca: {value: 0}, fl: {value: 0}, seed: {value: 0}, vig: {value: mode === 'black' ? 0.35 : 0}});
  }
  ribbon(t, dur, slide) {
    const am = [0, 0.3, 0.8, 0.9, 0.35, 0.4, 0.8, 0.14][slide];
    // Both ends are pinned to the same height and slope on every slide, so the ribbon stays continuous while swiping.
    const w = (2 * Math.PI * t) / dur, y0 = -3.3, make = (off, amp, ph) => {
      const pts = [];
      for (let i = 0; i <= 26; i++) { const u = i / 26, x = -6 + 12 * u, e = Math.pow(Math.sin(Math.PI * clamp((x + 5.4) / 10.8)), 1.4); pts.push(new THREE.Vector3(x, y0 + off + e * amp * (Math.sin(u * 7 + ph + Math.sin(w) * 0.55) + 0.5 * Math.sin(u * 13 - ph + w)), -6 + e * Math.cos(u * 6 + ph + w) * 1.2)); }
      return new THREE.CatmullRomCurve3(pts);
    };
    const c0 = make(0, 1.25 * am, slide * 1.3), c1 = make(-0.55, 0.9 * am, slide * 1.3 + 1.1);
    this.rib[0].geometry.dispose(); this.rib[0].geometry = new THREE.TubeGeometry(c0, 160, 0.27, 24);
    this.rib[1].geometry.dispose(); this.rib[1].geometry = new THREE.TubeGeometry(c1, 160, 0.065, 14);
    this.beads.forEach((b, i) => { const u = (t / dur + i / 3) % 1; const p = c0.getPointAt(u), g = c0.getTangentAt(u); b.position.copy(p); b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), g); });
  }
  quad(m, target) { this.qm.material = m; this.r.setRenderTarget(target); this.r.render(this.qs, this.qc); }
  // seek(t) positions everything; samples > 1 integrates a 180-degree shutter
  // Every sample is also shifted by a sub-pixel, which smooths HDR chrome edges that MSAA alone leaves jagged.
  render(t, seek, samples = 1, fps = 30, blur = true) {
    const r = this.r; r.setRenderTarget(this.acc); r.setClearColor(0, 1); r.clear();
    for (let i = 0; i < samples; i++) {
      seek(blur ? t + ((i + 0.5) / samples - 0.5) * (0.6 / fps) : t);
      const jx = ((i + 0.5) / samples - 0.5), jy = ((i * 0.618034 + 0.3) % 1) - 0.5; this.cam.setViewOffset(W, H, jx, jy, W, H); this.bgC.setViewOffset(W, H, jx, jy, W, H);
      const f = this.fx, sh = f.shake;
      this.cam.lookAt(this.look); if (sh) { this.cam.rotateX(Math.sin(t * 91) * sh * 0.01); this.cam.rotateY(Math.cos(t * 77) * sh * 0.01); } this.cam.rotateZ(f.roll);
      this.bgM.uniforms.g.value.set(f.glowX, f.glowY, Math.max(0.05, f.glow));
      r.setRenderTarget(this.rt); r.setClearColor(0, 1); r.clear(); r.render(this.bgS, this.bgC); r.clearDepth(); r.render(this.scene, this.cam);
      this.mAdd.uniforms.m.value = this.rt.texture; this.mAdd.uniforms.k.value = 1 / samples; this.quad(this.mAdd, this.acc);
    }
    const f = this.fx, [a, b, c, d] = this.b; this.mBr.uniforms.m.value = this.acc.texture; this.quad(this.mBr, a);
    const bl = (s, o, x, y) => { this.mBl.uniforms.m.value = s.texture; this.mBl.uniforms.d.value.set(x, y); this.quad(this.mBl, o); };
    bl(a, b, 4 / W, 0); bl(b, a, 0, 4 / H); bl(a, c, 14 / W, 0); bl(c, d, 0, 14 / H); bl(d, c, 22 / W, 0); bl(c, d, 0, 22 / H);
    Object.entries({m: this.acc.texture, b0: a.texture, b1: d.texture, bl: f.bloom, ca: f.ca, fl: f.flash, seed: (t * 61) % 50}).forEach(([k, v]) => { this.mOut.uniforms[k].value = v; });
    this.quad(this.mOut, null); r.setRenderTarget(null);
  }
}
