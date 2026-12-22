import * as THREE from "three";
import type { Font } from "opentype.js";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { TexturePass } from "three/examples/jsm/postprocessing/TexturePass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { T } from "./timeline";
import { clamp, inCubic, inOut, lerp, outCubic, outExpo, prog, rng, smooth, spring } from "./ease";
import { fx, goldSide, gold, makeEnv, U } from "./materials";
import { flip, shapesFromPath, Text3D } from "./text3d";
import { rrect, bauble, Cartridge, Laptop, pedestal, Shield } from "./objects";
import { burst, field, logoParticles } from "./particles";

const W = 1080, H = 1920, DIST = 9.6 / Math.tan((17.5 * Math.PI) / 180);
export type Assets = { font: Font; logo: { w: number; h: number; d: string }; face: THREE.Texture; label: THREE.Texture };
type Service = { t0: number; obj: THREE.Object3D; root: THREE.Group; ped: THREE.Group; names: Text3D[]; old: Text3D; strike: THREE.Mesh; price: Text3D; b: THREE.Points };

export class Stage {
  r: THREE.WebGLRenderer; scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(35, W / H, 0.5, 200);
  rt: THREE.WebGLRenderTarget; acc: THREE.WebGLRenderTarget; comp: EffectComposer; quad: THREE.Mesh; qs = new THREE.Scene(); qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  out: ShaderPass; bg: THREE.Mesh; key: THREE.PointLight; key2: THREE.PointLight;
  logo = new THREE.Group(); logoMats: THREE.Material[] = []; lp1: THREE.Points; lp2: THREE.Points;
  tx: Record<string, Text3D> = {}; svc: Service[] = []; laptop = new Laptop(); shield = new Shield(); cart: Cartridge; mini: THREE.Group[] = []; miniL = new Laptop(); miniS = new Shield();
  fields: THREE.Points[] = []; b0 = burst(500, 5); b1 = burst(700, 6); b2 = burst(500, 8); balls: THREE.Group[] = []; toner: THREE.Points; ring: THREE.Mesh; halo: THREE.Mesh[] = []; pill!: THREE.Mesh;

  constructor(canvas: HTMLCanvasElement, private a: Assets) {
    const r = (this.r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" }));
    r.setPixelRatio(1); r.setSize(W, H, false); r.toneMapping = THREE.NoToneMapping; r.autoClear = true;
    this.scene.environment = makeEnv(r);
    const hf = { type: THREE.HalfFloatType };
    this.rt = new THREE.WebGLRenderTarget(W, H, { ...hf, samples: 4 }); this.acc = new THREE.WebGLRenderTarget(W, H, { ...hf, depthBuffer: false });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { t: { value: this.rt.texture }, k: { value: 1 } }, vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: "varying vec2 v;uniform sampler2D t;uniform float k;void main(){gl_FragColor=vec4(min(texture2D(t,v).rgb,vec3(12.))*k,1.);}", blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false }));
    this.qs.add(this.quad);
    this.comp = new EffectComposer(r, new THREE.WebGLRenderTarget(W, H, hf)); this.comp.setPixelRatio(1);
    this.comp.addPass(new TexturePass(this.acc.texture));
    this.comp.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), 0.26, 0.6, 1.05));
    this.out = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uFl: { value: 0 }, uFade: { value: 1 } }, vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: `varying vec2 v;uniform sampler2D tDiffuse;uniform float uT,uFl,uFade;
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+uT*7.13)*43758.5453);}
      void main(){vec2 d=(v-.5)*vec2(.0022,.0022)*dot(v-.5,v-.5)*4.; vec3 c=vec3(texture2D(tDiffuse,v+d).r,texture2D(tDiffuse,v).g,texture2D(tDiffuse,v-d).b);
      c+=vec3(1.,.78,.42)*uFl; c=aces(c*.92); c*=1.-.55*smoothstep(.35,.95,length((v-.5)*vec2(.9,1.15))); c=pow(c,vec3(1./2.2)); c+=(h(gl_FragCoord.xy)-.5)*.018; gl_FragColor=vec4(c*uFade,1.);}` });
    this.comp.addPass(this.out);

    // ФОН: қара + жылы сәулелер
    this.bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uT: { value: 0 }, uC: { value: new THREE.Vector2(0.5, 0.62) }, uG: { value: 1 } }, vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}", fragmentShader: `varying vec2 v;uniform float uT,uG;uniform vec2 uC;
      void main(){vec2 p=(v-uC)*vec2(1.,1.78); float r=length(p); vec3 c=vec3(.004,.0032,.0026)+vec3(.075,.040,.012)*exp(-r*r*6.5)*uG;
      vec2 q=v-vec2(.5,1.25); float a=atan(q.x,-q.y*1.78); float b=0.; for(int i=0;i<4;i++){float f=float(i);b+=pow(max(0.,cos((a-(sin(uT*.35+f*1.9)*.32))*7.)),24.)*(.5+.5*sin(uT*.7+f*2.));}
      c+=vec3(.075,.046,.018)*b*smoothstep(1.35,.1,length(q))*.55; gl_FragColor=vec4(c,1.);}` }));
    this.bg.frustumCulled = false; this.bg.renderOrder = -10; this.scene.add(this.bg);
    this.key = new THREE.PointLight("#ffdca0", 75, 0, 1.8); this.key2 = new THREE.PointLight("#fff2dc", 40, 0, 1.8);
    const rim = new THREE.DirectionalLight("#ffb860", 1.4); rim.position.set(-6, 8, -8);
    this.scene.add(this.key, this.key2, rim);

    // ЛОГОТИП
    const lk = 9.0 / a.logo.w, shapes = shapesFromPath(a.logo.d);
    const g = new THREE.ExtrudeGeometry(shapes, { depth: 42, bevelEnabled: true, bevelSize: 0.7, bevelOffset: -0.35, bevelThickness: 1.6, bevelSegments: 3, curveSegments: 10 });
    // түпнұсқа түс: UV = суреттегі орын
    const pos = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / a.logo.w, 1 - pos.getY(i) / a.logo.h);
    g.translate(-a.logo.w / 2, -a.logo.h / 2, -42); g.scale(lk, -lk, lk); flip(g); g.computeVertexNormals();
    const fm = fx(new THREE.MeshPhysicalMaterial({ color: "#ffe3dc", map: a.face, emissiveMap: a.face, emissive: "#ffe9e6", emissiveIntensity: 0.55, metalness: 0.85, roughness: 0.3, envMapIntensity: 0.9 })), sm = goldSide();
    this.logoMats = [fm, sm]; const lm = new THREE.Mesh(g, [fm, sm]); this.logo.add(lm); this.scene.add(this.logo);
    const fg = new THREE.ShapeGeometry(shapes, 10); fg.translate(-a.logo.w / 2, -a.logo.h / 2, 0); fg.scale(lk, -lk, lk);
    const samp = (seed) => { const q = rng(seed), s = Object.assign(new MeshSurfaceSampler(new THREE.Mesh(fg, new THREE.MeshBasicMaterial())), { randomFunction: q }).build(); const n = 9000, o = new Float32Array(n * 3), v = new THREE.Vector3(); for (let i = 0; i < n; i++) { s.sample(v); o.set([v.x, v.y, 0.12], i * 3); } return o; };
    this.lp1 = logoParticles(samp(11), 21); this.lp2 = logoParticles(samp(12), 31); this.logo.add(this.lp1, this.lp2);

    // МӘТІНДЕР
    const add = (k: string, s: string, size: number, x: number, y: number, o: any = {}) => { const t = new Text3D(a.font, s.replace(/ /g, "\u00a0"), { size, max: 8.75, ...o }); t.position.set(x, y, o.z ?? 0); this.scene.add(t); this.tx[k] = t; return t; };
    add("t1", "ЖАҢА ЖЫЛДЫҚ", 1.02, 0, -1.15); add("t2", "АКЦИЯ", 1.75, 0, -2.75);
    add("pct", "−20%", 3.15, 0, 0.9, { depth: 1.25, bevel: 0.08, track: 0.03, max: 8.7 });
    add("save", "2 300 ₸", 2.45, 0, -0.9, { depth: 0.6 }); add("saveW", "үнемдеңіз!", 1.5, 0, -2.75); add("until", "31 желтоқсанға дейін!", 0.78, 0, -4.6);
    add("w1", "САПА!", 1.2, 0, 0.0); add("w2", "СЕНІМ!", 1.2, 0, -1.4); add("w3", "КӘСІБИ ҚЫЗМЕТ!", 1.02, 0, -2.72);
    add("phone", "+7 (775) 894-64-36", 0.95, 0, -4.75, { max: 8.0, mat: fx(new THREE.MeshPhysicalMaterial({ color: "#fff3d6", metalness: 0.7, roughness: 0.3, emissive: "#ffe9bd", emissiveIntensity: 0.55 })) });
    { const o = rrect(9.0, 1.65, 0.8); o.holes.push(rrect(8.86, 1.51, 0.74)); const g = new THREE.ExtrudeGeometry(o, { depth: 0.12, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, curveSegments: 24 }); this.pill = new THREE.Mesh(g, gold({ roughness: 0.15 }, 0, 1, 0)); this.pill.position.set(0, -4.75, -0.2); this.scene.add(this.pill); }
    const greyM = () => fx(new THREE.MeshPhysicalMaterial({ color: "#d6d3cc", metalness: 0.9, roughness: 0.35, emissive: "#777", emissiveIntensity: 0.35 })), greyS = () => fx(new THREE.MeshPhysicalMaterial({ color: "#77736a", metalness: 1, roughness: 0.4 }));

    // ҮШ ҚЫЗМЕТ
    this.cart = new Cartridge(a.label); this.laptop.scale.setScalar(1); this.shield.scale.setScalar(1.05);
    const defs: [number, THREE.Object3D, [string, number, number][], string, string][] = [
      [T.s3, this.laptop, [["Бағдарлама орнату", 0.88, -1.35]], "5 000 ₸", "4 000 ₸"],
      [T.s4, this.shield, [["Антивирус (1 жылға)", 0.84, -1.35]], "5 000 ₸", "4 000 ₸"],
      [T.s5, this.cart, [["Картриджге сия құю", 0.88, -1.35]], "1 500 ₸", "1 200 ₸"],
    ];
    defs.forEach(([t0, obj, nm, o, p], i) => {
      const root = new THREE.Group(), ped = pedestal(); root.add(obj, ped); this.scene.add(root);
      const strike = new THREE.Mesh(new THREE.BoxGeometry(1, 0.13, 0.12).translate(0.5, 0, 0), new THREE.MeshPhysicalMaterial({ color: "#ff1d1d", emissive: "#ff1414", emissiveIntensity: 1.5, roughness: 0.3 })); this.scene.add(strike);
      const b = burst(420, 40 + i); this.scene.add(b);
      this.svc.push({ t0, obj, root, ped, strike, b, names: nm.map(([s, z, y], j) => add(`n${i}${j}`, s, z, 0, y)), old: add(`o${i}`, o, 1.15, 0, -3.4, { mat: greyM(), side: greyS() }), price: add(`p${i}`, p, 2.35, 0, -4.95, { depth: 0.62 }) });
    });
    // жиналатын үш белгі
    const mc = new Cartridge(a.label); [this.miniL, this.miniS, mc].forEach((o) => { const q = new THREE.Group(); q.add(o); this.mini.push(q); this.scene.add(q); });
    this.miniL.set(1, 1, 5);
    this.ring = new THREE.Mesh(new THREE.TorusGeometry(4.3, 0.035, 12, 200), gold({ roughness: 0.15 }, 0, 1, 0)); this.scene.add(this.ring);

    for (let i = 0; i < 3; i++) { const h = new THREE.Mesh(new THREE.TorusGeometry(4.6 + i * 0.55, 0.05 - i * 0.012, 12, 220, Math.PI * (1.75 - i * 0.3)), gold({ roughness: 0.14 }, 0, 1, 0)); this.halo.push(h); this.scene.add(h); }
    // АТМОСФЕРА
    this.fields = [
      field(420, 1, { box: [22, 26, 24, -6], vel: [0.25, -1.5, 0], size: [3.5, 10], col: "#8d94a8", col2: "#e4e9f5", a: 0.95 }),
      field(380, 2, { box: [18, 24, 18, 0], vel: [0.1, 0.55, 0], size: [1.5, 5.5], col: "#ff9a2e", col2: "#ffd88a", a: 0.9 }),
      field(34, 3, { box: [24, 28, 8, -14], vel: [0.1, 0.25, 0], size: [70, 190], col: "#7a4310", col2: "#a8702a", a: 0.17, soft: 1 }),
      field(12, 4, { box: [15, 24, 5, 12], vel: [0.3, -1.1, 0], size: [18, 46], col: "#9aa0b4", col2: "#c8a060", a: 0.13, soft: 0.6 }),
    ]; this.fields.forEach((f) => this.scene.add(f));
    this.scene.add(this.b0, this.b1, this.b2);
    this.toner = field(900, 9, { box: [1.1, 6.5, 1.1, 0], vel: [0, -5.5, 0], size: [3, 8], col: "#ffab40", col2: "#ffe0a0", a: 1.7, sway: 0.12 }); this.scene.add(this.toner);
    const bm = gold({ roughness: 0.12 }, -1, 1, 0.5), bk = new THREE.MeshPhysicalMaterial({ color: "#0b0908", metalness: 0.8, roughness: 0.1, clearcoat: 1 });
    ([[-4.55, 8.0, -2.5, 0.85, bm], [-3.0, 9.1, -4, 0.6, bk], [4.6, 8.2, -2.5, 0.75, bk], [3.35, 9.2, -3.5, 0.62, bm]] as any[]).forEach(([x, y, z, R, m]) => { const q = bauble(R, m); q.userData.p = [x, y, z]; this.balls.push(q); this.scene.add(q); });
  }

  /** Сахнаның t секундтағы күйі — таза функция */
  update(t: number) {
    const s = this.scene; (this.bg.material as any).uniforms.uT.value = t;
    this.fields.forEach((f) => ((f.material as any).uniforms.uT.value = t + 20));
    // камера: баяу айналма қозғалыс + соққыдағы діріл
    let shake = 0; for (const h of [T.pctHit, T.w1 + 0.12, T.w2 + 0.12, T.w3 + 0.12, T.save + 0.25, ...this.svc.map((v) => v.t0 + T.svc.price + 0.12)]) { const d = t - h; if (d > 0 && d < 0.6) shake += Math.exp(-d * 9) * (h === T.pctHit ? 0.32 : 0.12) * Math.sin(d * 70); }
    const push = [0, 3, 6, 10, 14, 18, 22].filter((x) => x <= t + 1e-6).pop()!, lt = t - push;
    const a = Math.sin(t * 0.55) * 0.055, dz = lerp(2.4, 0.6, outCubic(clamp(lt / 3.2)));
    this.cam.position.set(Math.sin(a) * DIST + shake * 0.4, Math.sin(t * 0.43) * 0.5 + shake, Math.cos(a) * DIST + dz); this.cam.lookAt(0, shake * 0.3, 0); this.cam.rotateZ(Math.sin(t * 0.7) * 0.006);
    this.key.position.set(Math.sin(t * 0.9) * 9, 7, 11); this.key2.position.set(-Math.sin(t * 0.7 + 1) * 8, -4, 12);
    this.balls.forEach((b, i) => { const [x, y, z] = b.userData.p; b.position.set(x, y + 2.5 * (1 - spring(t - 0.2 - i * 0.12, 0.9, 0.5)), z); b.rotation.set(Math.sin(t * 1.1 + i) * 0.05, t * 0.5 + i, Math.sin(t * 1.3 + i * 1.7) * 0.07); });

    // ── ЛОГОТИП (басы мен соңы)
    const L1 = t < T.pctIn + 0.6, L2 = t >= T.s7 - 0.35; this.logo.visible = L1 || L2;
    const p1 = (this.lp1.material as any).uniforms, p2 = (this.lp2.material as any).uniforms; this.lp1.visible = L1; this.lp2.visible = L2;
    const mesh = this.logo.children[0]; const rev = (k) => lerp(-6.5, 7.5, smooth(k));
    if (L1) {
      const o = prog(t, T.s1Out, 0.7), k = prog(t, T.logoSolid - 0.45, 0.65);
      this.logo.position.set(0, 2.6, 0); this.logo.rotation.set(0, lerp(-0.55, 0, spring(t - 0.55, 0.75, 0.7)) + Math.sin(t * 1.4) * 0.05, 0); this.logo.scale.setScalar(1 + 0.05 * Math.sin(clamp((t - T.logoSolid) / 0.4) * Math.PI));
      p1.uT.value = t; p1.uP.value = clamp(t / 1.15); p1.uOut.value = o; p1.uFade.value = o > 0 ? 1 - o * o : lerp(1, 0.0, prog(t, T.logoSolid - 0.1, 0.5));
      mesh.visible = k > 0 && o < 0.35; this.logoMats.forEach((m) => { U(m).uReveal.value = o > 0 ? lerp(7, -7, o / 0.35) : rev(k); U(m).uSweep.value = lerp(-9, 9, prog(t, T.logoSweep, 0.8)); });
    }
    if (L2) {
      const k = prog(t, T.finalSolid - 0.35, 0.5);
      this.logo.position.set(0, 3.7, 0); this.logo.rotation.set(0, lerp(0.6, 0, spring(t - T.s7 - 0.1, 0.9, 0.7)) + Math.sin(t * 1.4) * 0.05, 0); this.logo.scale.setScalar(1 + 0.05 * Math.sin(clamp((t - T.finalSolid) / 0.35) * Math.PI));
      p2.uT.value = t; p2.uOut.value = 0; p2.uP.value = clamp((t - T.s7 + 0.35) / 1.05); p2.uFade.value = lerp(1, 0, prog(t, T.finalSolid, 0.5));
      mesh.visible = k > 0; this.logoMats.forEach((m) => { U(m).uReveal.value = rev(k); U(m).uSweep.value = lerp(-9, 11, prog(t, T.finalSweep, 0.55)); });
    }
    const x = this.tx, sw = (k: Text3D, a0, d = 0.8, i = 2.4) => k.setSweep(lerp(-10, 11, prog(t, a0, d)), i);
    x.t1.animate(t, T.title, T.s1Out, "rise", 0.025); x.t2.animate(t, T.title + 0.25, T.s1Out, "flip", 0.05); sw(x.t1, 2.15, 0.6); sw(x.t2, 2.2, 0.6);

    // ── −20%
    x.pct.animate(t, T.pctIn, T.s2Out, "slam", 0.045); const pt = t - T.pctIn;
    x.pct.rotation.set(Math.sin(pt * 1.3) * 0.08 - 0.04, lerp(-1.5, 0, spring(pt, 0.8, 0.6)) + Math.sin(pt * 1.6) * 0.17, 0); x.pct.scale.setScalar(1 + 0.03 * pt); sw(x.pct, T.pctSweep, 0.95, 3.2);
    this.halo.forEach((h, i) => { const e = spring(pt - 0.25 - i * 0.1, 1.1, 0.6), o = inCubic(prog(t, T.s2Out, 0.35)); h.visible = pt > 0 && o < 1; h.position.set(0, 0.9, -0.6); h.scale.setScalar(Math.max(0.001, e * (1 + o * 2.5))); h.rotation.set(0.35 * Math.sin(pt * 0.9 + i * 2), 0.5 * Math.cos(pt * 0.8 + i * 1.7), pt * (i % 2 ? -1.3 : 1) + i * 2.1); });
    const B = (b: THREE.Points, a0, y, R = 7) => { const u = (b.material as any).uniforms; b.visible = t > a0 && t < a0 + 1.8; u.uA.value = t - a0; u.uR.value = R; b.position.y = y; };
    B(this.b0, T.logoSolid, 2.6, 6); B(this.b1, T.pctHit - 0.05, 0.9, 11); B(this.b2, T.save + 0.2, -0.9, 9);

    // ── ҚЫЗМЕТТЕР
    this.svc.forEach((v, i) => {
      const q = t - v.t0, c = T.svc, on = q > -0.05 && q < 4.35;
      const oA = v.t0 + c.out; v.names.forEach((n, j) => { n.animate(t, v.t0 + c.name + j * 0.16, oA, j ? "zoom" : "rise", 0.018); sw(n, v.t0 + 1.0, 0.8, 1.6); });
      const k = smooth(prog(q, c.price - 0.1, 0.35)); // ескі баға кішірейіп жоғары шегінеді
      v.old.animate(t, v.t0 + c.old, oA, "flip", 0.03); v.old.scale.setScalar(lerp(1.35, 0.9, k)); v.old.position.y = lerp(-3.7, -2.8, k);
      U(v.old.mats[0]).uSweep.value = 99; U(v.old.mats[1]).uSweep.value = 99;
      const st = outExpo(prog(q, c.strike, 0.32)), so = prog(q, c.out, 0.25), ww = (v.old.width + 0.5) * v.old.scale.x;
      v.strike.visible = on && st > 0 && so < 1; v.strike.scale.set(Math.max(0.001, ww * st * (1 - so)), v.old.scale.x, 1); v.strike.position.set(-ww / 2, v.old.position.y - 0.12, 0.32); v.strike.rotation.z = 0.05;
      v.price.animate(t, v.t0 + c.price, oA, "slam", 0.028); v.price.position.y = -4.65; v.price.scale.setScalar(1 + 0.09 * Math.exp(-Math.max(0, q - 2.45) * 6) * (q > 2.3 ? 1 : 0) + 0.02 * Math.sin(q * 3)); sw(v.price, v.t0 + c.sweep, 0.7, 2.6);
      B(v.b, v.t0 + c.price + 0.12, v.price.position.y, 7);
      v.root.visible = on; if (!on) return;
      const e = spring(q, 0.95, 0.68), o = inCubic(prog(q, c.out, 0.5));
      v.root.position.set(o * 13, 3.45 + Math.sin(q * 1.6) * 0.1, lerp(-22, 0, outExpo(clamp(q / 0.9))) + o * 5); v.root.rotation.set(0.16, o * 2.2, 0); v.root.scale.setScalar(Math.max(0.01, lerp(0.25, [0.98, 0.84, 0.95][i], e)));
      v.ped.scale.setScalar(Math.max(0.01, spring(q - 0.1, 1.2, 0.6)));
      if (i === 0) { v.ped.position.y = -1.95; v.obj.position.set(0, -1.65, 0.5); v.obj.rotation.set(0, lerp(-5.4, -0.42, outCubic(clamp(q / 1.5))) + 0.2 * Math.max(0, q - 0.6) - 0.05, 0); this.laptop.set(smooth(prog(q, 0.35, 0.8)), smooth(prog(q, 1.0, T.check - 1.05)), q - T.check); }
      if (i === 1) { v.ped.position.y = -3.0; v.obj.position.set(0, 0.35 + Math.sin(q * 2) * 0.12, 0); v.obj.rotation.set(-0.08, lerp(-7.2, -0.35, outCubic(clamp(q / 1.6))) + 0.24 * Math.max(0, q - 0.7), 0); this.shield.check.scale.setScalar(Math.max(0.01, spring(q - 1.0, 1.8, 0.45))); this.shield.rings.forEach((r, j) => r.rotation.set(1.15 + j * 0.35 + Math.sin(q) * 0.2, 0.3 * (j ? -1 : 1), q * (j ? -1.9 : 1.6))); U(this.shield.g1).uSweep.value = lerp(-8, 10, prog(q, 1.7, 0.8)); }
      if (i === 2) { v.ped.position.y = -2.3; v.obj.position.set(0, -0.25 + Math.sin(q * 2) * 0.1, 0); v.obj.rotation.set(0.42 + Math.sin(q * 1.2) * 0.08, lerp(-6.4, -0.62, outCubic(clamp(q / 1.6))) + 0.26 * Math.max(0, q - 0.7), 0); this.cart.drum.rotation.x = q * 3; this.cart.gears.forEach((g, j) => (g.rotation.z = q * (j % 2 ? -3.4 : 2.6))); }
    });
    { const q = t - T.s5; this.toner.visible = q > 0.9 && q < 3.9; this.toner.position.set(0, 7.2, -0.6); (this.toner.material as any).uniforms.uAl.value = 1.7 * smooth(prog(q, 0.9, 0.4)) * (1 - prog(q, 3.2, 0.5)); }

    // ── ҮШ БЕЛГІ БІРГЕ
    const z = t - T.s6, zo = inCubic(prog(t, T.s6Out, 0.4)); const on6 = z > 0 && zo < 1;
    this.ring.visible = on6; if (on6) { this.ring.position.set(0, 3.6, -1); this.ring.rotation.set(1.28 + Math.sin(z) * 0.06, 0.1, z); this.ring.scale.setScalar(Math.max(0.01, spring(z - 0.1, 1, 0.6) * (1 - zo))); }
    const tgt = [[-2.55, 2.0, 0.6, 0.56], [0, 5.0, -0.8, 0.66], [2.55, 2.35, 0.6, 0.6]], from = [[-14, 6, 6], [0, 16, 8], [14, 0, 6]];
    this.mini.forEach((m, i) => { m.visible = on6; if (!on6) return; const e = spring(z - i * 0.12, 0.95, 0.68), g = tgt[i];
      m.position.set(lerp(from[i][0], g[0], e) * (1 - zo), lerp(from[i][1], g[1], e) + Math.sin(z * 2 + i * 2) * 0.12 + zo * (3.7 - g[1]), lerp(from[i][2], g[2], e)); m.scale.setScalar(Math.max(0.001, g[3] * (1 - zo)));
      m.rotation.set([0.25, 0, 0.5][i], lerp([-4, 6, 5][i], [0.4, 0, -0.5][i], e) + Math.sin(z * 1.3 + i) * 0.22 + zo * 5, 0); });
    this.miniS.rings.forEach((r) => (r.visible = false));
    x.save.animate(t, T.save, T.s6Out, "slam", 0.035); x.saveW.animate(t, T.saveWord, T.s6Out, "rise", 0.025); x.until.animate(t, T.until, T.s6Out, "zoom", 0.014); sw(x.save, 20.3, 0.8, 2.6); sw(x.saveW, 20.45, 0.8); sw(x.until, 20.6, 0.8, 1.6);

    // ── ФИНАЛ
    x.w1.animate(t, T.w1, 99, "slam", 0.02); x.w2.animate(t, T.w2, 99, "slam", 0.02); x.w3.animate(t, T.w3, 99, "slam", 0.012); [x.w1, x.w2, x.w3].forEach((w, i) => sw(w, T.finalSweep + i * 0.05, 0.6));
    x.phone.animate(t, T.phone, 99, "rise", 0.014); sw(x.phone, T.finalSweep + 0.05, 0.55, 1.4);
    { const e = spring(t - T.phone, 1.4, 0.6); this.pill.visible = e > 0; this.pill.scale.set(Math.max(0.001, e), Math.max(0.001, spring(t - T.phone - 0.08, 1.6, 0.6)), 1); U(this.pill.material as THREE.Material).uSweep.value = lerp(-10, 11, prog(t, T.finalSweep + 0.05, 0.55)); }
    const dim = lerp(1, 0.25, prog(t, T.s7, 0.8)); this.key.intensity = 75 * dim; this.key2.intensity = 40 * dim;
    const fl = (h, k) => { const d = t - h; return d > 0 ? Math.exp(-d * 10) * k : 0; };
    const u = this.out.uniforms; u.uT.value = t; u.uFl.value = fl(T.pctHit, 0.022) + fl(T.logoSolid, 0.012) + fl(T.finalSolid, 0.015) + fl(T.save + 0.25, 0.01); u.uFade.value = smooth(prog(t, -0.05, 0.25));
    const c = (this.bg.material as any).uniforms; c.uG.value = 1 + fl(T.pctHit, 2.5) + 0.12 * Math.sin(t * 1.7);
    void s;
  }
  /** Обложка: логотип + ЖАҢА ЖЫЛДЫҚ АКЦИЯ + −20% */
  cover() {
    this.update(2.7); const x = this.tx, set = (k: Text3D, y, s = 1) => { k.position.y = y; k.scale.setScalar(s); k.setSweep(99); };
    this.logo.position.y = 4.9; this.logo.scale.setScalar(0.82); this.logoMats.forEach((m) => (U(m).uSweep.value = 99));
    set(x.t1, 1.75); set(x.t2, 0.05, 1.05); x.pct.animate(5, 3, 99, "slam"); x.pct.rotation.set(-0.05, 0.16, 0); set(x.pct, -3.4, 1.02); this.halo.forEach((h) => (h.visible = false));
    const c = (this.bg.material as any).uniforms; c.uC.value.set(0.5, 0.42); c.uG.value = 1.5;
    const u = (this.b1.material as any).uniforms; this.b1.visible = true; u.uA.value = 0.45; u.uR.value = 10; this.b1.position.y = -3.4;
    this.b0.visible = false; this.blit(1);
  }
  private blit(n: number) { const r = this.r; r.setRenderTarget(this.acc); r.setClearColor(0, 1); r.clear(); (this.quad.material as any).uniforms.k.value = 1 / n; r.autoClear = true; r.setRenderTarget(this.rt); r.render(this.scene, this.cam); r.autoClear = false; r.setRenderTarget(this.acc); r.render(this.qs, this.qc); r.autoClear = true; r.setRenderTarget(null); this.comp.render(1 / 30); r.getContext().finish(); }
  /** n > 1 болса — шынайы motion blur (180° shutter, қосалқы кадрлар) */
  render(t: number, fps: number, n: number) {
    const r = this.r; r.setRenderTarget(this.acc); r.setClearColor(0, 1); r.clear();
    (this.quad.material as any).uniforms.k.value = 1 / n;
    for (let i = 0; i < n; i++) {
      this.update(t + (n > 1 ? ((i + 0.5) / n - 0.5) * (0.5 / fps) : 0));
      r.autoClear = true; r.setRenderTarget(this.rt); r.render(this.scene, this.cam);
      r.autoClear = false; r.setRenderTarget(this.acc); r.render(this.qs, this.qc);
    }
    r.autoClear = true; r.setRenderTarget(null); this.comp.render(1 / fps); r.getContext().finish();
  }
}
