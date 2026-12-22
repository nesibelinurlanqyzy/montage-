import * as THREE from "three";
import { clamp, lerp, outExpo, prog, spring } from "./ease";
import { gold, goldSide, plastic, silver } from "./materials";

export const rrect = (w, h, r) => {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
};
const ext = (s: THREE.Shape | THREE.Shape[], d, b = 0.03, seg = 3, cs = 16) => {
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: seg, curveSegments: cs });
  g.translate(0, 0, -d / 2); return g;
};
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };

/* ───────── НОУТБУК ───────── */
export class Laptop extends THREE.Group {
  lid = new THREE.Group(); cv = document.createElement("canvas"); tex: THREE.CanvasTexture; last = "";
  constructor() {
    super();
    const al = silver({ roughness: 0.34 }), dark = plastic({ color: "#060607", roughness: 0.5 });
    const W = 6.4, D = 4.3;
    const base = mesh(ext(rrect(W, D, 0.32), 0.14, 0.05, 4), al); base.rotation.x = -Math.PI / 2; this.add(base);
    const top = 0.125;
    const well = mesh(ext(rrect(5.6, 2.15, 0.08), 0.01, 0.004, 1), plastic({ color: "#1a1b1e", roughness: 0.6, clearcoat: 0 }), 0, top, -0.62); well.rotation.x = -Math.PI / 2; this.add(well);
    const pad = mesh(ext(rrect(2.3, 1.25, 0.1), 0.01, 0.004, 1), silver({ color: "#b4b7be", roughness: 0.22 }), 0, top - 0.004, 1.25); pad.rotation.x = -Math.PI / 2; this.add(pad);
    const keyG = ext(rrect(0.355, 0.31, 0.05), 0.04, 0.015, 2, 5), keyM = plastic({ color: "#0a0a0c", roughness: 0.45 });
    const keys: number[][] = [];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 13; c++) { if (r === 4 && c > 3 && c < 9) continue; keys.push([-2.52 + c * 0.42, -1.4 + r * 0.39, 1]); }
    const im = new THREE.InstancedMesh(keyG, keyM, keys.length + 1), o = new THREE.Object3D();
    o.rotation.x = -Math.PI / 2;
    keys.forEach(([x, z], i) => { o.position.set(x, top + 0.03, z); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    o.position.set(0, top + 0.03, -1.4 + 4 * 0.39); o.scale.set(5.75, 1, 1); o.updateMatrix(); im.setMatrixAt(keys.length, o.matrix);
    im.frustumCulled = false; this.add(im);
    // қақпақ
    this.lid.position.set(0, 0.12, -D / 2 + 0.06);
    const H = 4.15;
    this.lid.add(mesh(ext(rrect(W, H, 0.28), 0.07, 0.035, 4), al, 0, H / 2, 0));
    this.lid.add(mesh(ext(rrect(W - 0.1, H - 0.1, 0.24), 0.02, 0.008, 2), dark, 0, H / 2, 0.068));
    this.cv.width = 1200; this.cv.height = 760;
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    const scr = mesh(new THREE.PlaneGeometry(W - 0.42, (W - 0.42) * 760 / 1200), new THREE.MeshBasicMaterial({ map: this.tex, toneMapped: false }), 0, H / 2 + 0.02, 0.09);
    this.lid.add(scr);
    this.lid.add(mesh(new THREE.CircleGeometry(0.035, 12), silver({ color: "#223" }), 0, H - 0.12, 0.09));
    const hinge = mesh(new THREE.CylinderGeometry(0.075, 0.075, W * 0.72, 20), plastic({ color: "#222428" }), 0, 0.1, -D / 2 + 0.03); hinge.rotation.z = Math.PI / 2;
    this.add(this.lid, hinge);
  }
  /** open: 0..1 қақпақ; p: орнату барысы 0..1; ck: құсбелгі уақыты (с) */
  set(open: number, p: number, ck: number) {
    this.lid.rotation.x = lerp(Math.PI / 2, -0.3, open);
    const key = `${p.toFixed(4)}|${ck.toFixed(4)}`; if (key === this.last) return; this.last = key;
    const c = this.cv.getContext("2d")!, W = 1200, H = 760;
    const bg = c.createLinearGradient(0, 0, W, H); bg.addColorStop(0, "#14100a"); bg.addColorStop(0.55, "#2a1d0b"); bg.addColorStop(1, "#0b0907");
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    const rr = (x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
    c.fillStyle = "#17181c"; rr(150, 90, 900, 580, 30); c.fill(); c.strokeStyle = "#5b4826"; c.lineWidth = 3; c.stroke();
    ["#e5534b", "#e3b341", "#3fb950"].forEach((q, i) => { c.fillStyle = q; c.beginPath(); c.arc(200 + i * 42, 136, 12, 0, 7); c.fill(); });
    const cx = 600, cy = 320, R = 128;
    c.lineCap = "round";
    if (ck <= 0) {
      c.lineWidth = 20; c.strokeStyle = "#34363d"; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.stroke();
      c.strokeStyle = "#f2c25f"; c.beginPath(); c.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.001, p)); c.stroke();
      const b = ((p * 5) % 1) * 26; // жүктеу көрсеткісі
      c.lineWidth = 18; c.strokeStyle = "#ffe3a3"; c.beginPath(); c.moveTo(cx, cy - 62 + b); c.lineTo(cx, cy + 22 + b); c.moveTo(cx - 36, cy - 12 + b); c.lineTo(cx, cy + 24 + b); c.lineTo(cx + 36, cy - 12 + b); c.stroke();
    } else {
      const s = spring(ck, 2, 0.5), d = clamp((ck - 0.08) / 0.3);
      c.save(); c.translate(cx, cy); c.scale(s * 1.12, s * 1.12);
      c.shadowColor = "#2dff7a"; c.shadowBlur = 60; c.fillStyle = "#1fbf5b"; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill(); c.shadowBlur = 0;
      c.strokeStyle = "#fff"; c.lineWidth = 28; c.lineJoin = "round"; c.beginPath(); c.moveTo(-58, 4);
      const a = clamp(d / 0.35), b = clamp((d - 0.35) / 0.65); c.lineTo(-58 + 42 * a, 4 + 44 * a); if (b > 0) c.lineTo(-16 + 80 * b, 48 - 94 * b); c.stroke(); c.restore();
    }
    c.fillStyle = "#34363d"; rr(270, 520, 660, 26, 13); c.fill();
    const g = c.createLinearGradient(270, 0, 930, 0); if (ck > 0) { g.addColorStop(0, "#17a34a"); g.addColorStop(1, "#4ade80"); } else { g.addColorStop(0, "#b67a1f"); g.addColorStop(1, "#ffdf8f"); }
    c.fillStyle = g; rr(270, 520, Math.max(26, 660 * p), 26, 13); c.fill();
    c.fillStyle = "#f4efe4"; c.font = "800 50px InterD"; c.textAlign = "center";
    c.fillText(ck > 0 ? "Орнатылды" : `Орнатылуда… ${Math.round(p * 100)}%`, cx, 615);
    this.tex.needsUpdate = true;
  }
}

/* ───────── АНТИВИРУС ҚАЛҚАНЫ ───────── */
const shieldShape = (k = 1) => {
  const s = new THREE.Shape();
  s.moveTo(0, 2.75 * k); s.bezierCurveTo(0.75 * k, 2.25 * k, 1.5 * k, 2.0 * k, 2.3 * k, 1.95 * k);
  s.bezierCurveTo(2.42 * k, -0.4 * k, 1.75 * k, -1.95 * k, 0, -2.85 * k);
  s.bezierCurveTo(-1.75 * k, -1.95 * k, -2.42 * k, -0.4 * k, -2.3 * k, 1.95 * k);
  s.bezierCurveTo(-1.5 * k, 2.0 * k, -0.75 * k, 2.25 * k, 0, 2.75 * k); return s;
};
export class Shield extends THREE.Group {
  g1 = gold({ roughness: 0.2 }, -2.8, 2.8); check: THREE.Mesh; rings: THREE.Mesh[] = [];
  constructor() {
    super();
    const rim = shieldShape(1); rim.holes.push(shieldShape(0.82));
    this.add(mesh(ext(rim, 0.6, 0.12, 6, 40), this.g1));
    this.add(mesh(ext(shieldShape(0.84), 0.3, 0.05, 4, 40), new THREE.MeshPhysicalMaterial({ color: "#15110a", metalness: 0.9, roughness: 0.28, clearcoat: 1, envMapIntensity: 1.1 })));
    const inner = shieldShape(0.74); inner.holes.push(shieldShape(0.705));
    this.add(mesh(ext(inner, 0.4, 0.02, 2, 40), this.g1));
    const c = new THREE.Shape([[-1.12, 0.12], [-0.72, 0.52], [-0.26, 0.06], [0.82, 1.14], [1.22, 0.74], [-0.26, -0.74]].map(([x, y]) => new THREE.Vector2(x, y)));
    this.check = mesh(ext(c, 0.4, 0.07, 5), gold({ roughness: 0.16 }, -0.8, 1.2), 0, -0.05, 0.3); this.add(this.check);
    for (let i = 0; i < 2; i++) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(3.35 + i * 0.35, 0.028, 10, 160, Math.PI * 1.55), gold({ roughness: 0.15 }, 0, 1, 0)); this.rings.push(r); this.add(r);
    }
  }
}

/* ───────── ЛАЗЕРЛІК КАРТРИДЖ ───────── */
export class Cartridge extends THREE.Group {
  drum: THREE.Mesh; gears: THREE.Mesh[] = [];
  constructor(labelTex: THREE.Texture) {
    super();
    const L = 6.0, blk = plastic({ color: "#060607", roughness: 0.42, clearcoat: 0.12, envMapIntensity: 0.3, specularIntensity: 0.55 }), blk2 = plastic({ color: "#0b0b0d", roughness: 0.5, clearcoat: 0.1, envMapIntensity: 0.35, specularIntensity: 0.6 }), gloss = plastic({ color: "#08080a", roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.15 });
    const prof = (pts: number[][]) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
    const bar = (s, len, m, x = 0, b = 0.05) => { const o = mesh(ext(s, len, b, 4, 24), m); o.rotation.y = Math.PI / 2; o.position.x = x; this.add(o); return o; };
    // тонер бункері (z — тереңдік, y — биіктік); extrude осі x-ке бұрылады, profile x → -z
    bar(prof([[-0.2, -0.55], [1.65, -0.45], [1.95, -0.1], [1.9, 0.62], [1.5, 0.95], [0.1, 0.95], [-0.2, 0.7]]), L - 0.35, blk);
    // барабан бөлігінің корпусы
    bar(prof([[-1.55, 0.1], [-0.1, -0.1], [-0.1, 0.82], [-1.0, 0.86], [-1.6, 0.6]]), L - 0.35, blk2);
    // бүйір қақпақтар
    for (const s of [-1, 1]) {
      bar(prof([[-1.75, -0.35], [-1.35, -0.72], [1.7, -0.62], [2.05, -0.15], [2.0, 0.7], [1.55, 1.05], [-1.05, 1.02], [-1.75, 0.65]]), 0.2, blk, s * (L / 2), 0.05);
      const a = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.28, 24), silver(), s * (L / 2 + 0.2), -0.2, 1.05); a.rotation.z = Math.PI / 2; this.add(a);
    }
    // фотобарабан
    this.drum = mesh(new THREE.CylinderGeometry(0.42, 0.42, L - 0.3, 64).rotateZ(Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: "#1c7f86", metalness: 0.75, roughness: 0.16, clearcoat: 1, envMapIntensity: 1.3 }), 0, -0.22, 1.05); this.add(this.drum);
    // барабан үстіндегі роликтер
    const rol = mesh(new THREE.CylinderGeometry(0.13, 0.13, L - 0.4, 24), silver({ color: "#8e9198" }), 0, 0.12, 1.58); rol.rotation.z = Math.PI / 2; this.add(rol);
    // бункер үстіндегі қырлар
    for (let i = 0; i < 17; i++) this.add(mesh(new THREE.BoxGeometry(0.05, 0.05, 0.5), blk2, -2.4 + i * 0.3, 0.98, -1.2));
    // тұтқа
    const h = new THREE.Shape(); h.moveTo(-1.1, 0); h.lineTo(1.1, 0); h.lineTo(0.9, 0.42); h.lineTo(-0.9, 0.42); h.closePath();
    const hh = new THREE.Path(); hh.moveTo(-0.82, 0.1); hh.lineTo(0.82, 0.1); hh.lineTo(0.72, 0.3); hh.lineTo(-0.72, 0.3); hh.closePath(); h.holes.push(hh);
    const hm = mesh(ext(h, 0.14, 0.03, 3), gloss, 0, 0.75, -1.75); hm.rotation.x = -0.75; this.add(hm);
    // тісті доңғалақтар
    const gear = (R, n, m) => { const s = new THREE.Shape(); for (let i = 0; i < n * 4; i++) { const a = (i / (n * 4)) * Math.PI * 2, r = i % 4 < 2 ? R : R * 0.84; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(r, 0); } const q = new THREE.Path(); q.absarc(0, 0, R * 0.28, 0, 7); s.holes.push(q); return new THREE.Mesh(ext(s, 0.14, 0.015, 1), m); };
    [[0.46, 22, "#e9e6de", -0.22, 1.05], [0.33, 16, "#d8d4ca", 0.42, 0.55], [0.4, 18, "#e9e6de", 0.1, -0.2]].forEach(([R, n, c, y, z]: any) => {
      const g = gear(R, n, new THREE.MeshPhysicalMaterial({ color: new THREE.Color(c).multiplyScalar(0.42), roughness: 0.55, envMapIntensity: 0.5 })); g.rotation.y = Math.PI / 2; g.position.set(L / 2 + 0.24, y, z); this.gears.push(g); this.add(g);
    });
    // жапсырма
    const lb = mesh(new THREE.PlaneGeometry(2.9, 0.92), new THREE.MeshPhysicalMaterial({ map: labelTex, roughness: 0.4, metalness: 0.2 }), 0, 1.012, -0.42); lb.rotation.x = -Math.PI / 2; this.add(lb);
    // алтын чип
    this.add(mesh(new THREE.BoxGeometry(0.42, 0.03, 0.3), gold({}, 0, 1, 0), 2.45, 0.985, -0.35));
  }
}

/* ───────── ТҰҒЫР ───────── */
export const pedestal = () => {
  const g = new THREE.Group();
  const top = mesh(new THREE.CylinderGeometry(4.1, 4.1, 0.22, 128), new THREE.MeshPhysicalMaterial({ color: "#050505", metalness: 0.6, roughness: 0.12, clearcoat: 1, envMapIntensity: 0.8 }));
  const r1 = mesh(new THREE.TorusGeometry(4.12, 0.045, 12, 160), gold({ roughness: 0.15 }, 0, 1, 0), 0, 0.1, 0); r1.rotation.x = Math.PI / 2;
  const b = mesh(new THREE.CylinderGeometry(4.5, 4.55, 0.26, 128), new THREE.MeshPhysicalMaterial({ color: "#070605", metalness: 0.7, roughness: 0.25 }), 0, -0.24, 0);
  const r2 = mesh(new THREE.TorusGeometry(4.53, 0.03, 12, 160), gold({ roughness: 0.2 }, 0, 1, 0), 0, -0.13, 0); r2.rotation.x = Math.PI / 2;
  g.add(top, r1, b, r2); return g;
};
/* ───────── ЖАҢА ЖЫЛДЫҚ ШАР ───────── */
export const bauble = (R: number, m: THREE.Material) => {
  const g = new THREE.Group();
  g.add(mesh(new THREE.SphereGeometry(R, 48, 32), m));
  g.add(mesh(new THREE.CylinderGeometry(R * 0.2, R * 0.22, R * 0.24, 24), goldSide(), 0, R * 1.05, 0));
  const t = mesh(new THREE.TorusGeometry(R * 0.11, R * 0.025, 8, 24), goldSide(), 0, R * 1.24, 0); g.add(t);
  g.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 14, 6), goldSide(), 0, R * 1.3 + 7, 0));
  return g;
};
