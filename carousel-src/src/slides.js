import {faceMat, THREE, C, col, mat, slab, panel, box, ball, caps, torus, group, phone, mascot, text3D, drawTex, rr, F, rnd, clamp, lerp, smooth, blob, rrPlane, px, CAM_Z} from './kit.js';
import {type, wordsUp, charsSlam, rowsSlide, textOut, img, clip, playBadge, MiniWorld, site, SITE, cup, editor, shockRing, burst, bubble, plane3D} from './parts.js';
const PI = Math.PI, sin = Math.sin, cos = Math.cos;
const v3 = (o, x, y, z) => o.position.set(x, y, z);
const S0 = 0.0001;
export const BUILD = {};

/* 1. HOOK ------------------------------------------------------------- */
BUILD[1] = async ({st, tl, dom, S}) => {
  const {scene, fx, cam, look} = st, D = S.dur, w = (2 * PI) / D;
  const clips = await Promise.all(['ride', 'portal', 'site', 'ride2', 'orbit'].map(clip));
  const scr = drawTex(560, 1200, (x, W, H, t) => {
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, C.L); g.addColorStop(0.45, C.B); g.addColorStop(1, C.O); x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(W / 2, 560, 90 + ((t * 0.8 + i / 6) % 1) * 640, 0, 7); x.lineWidth = 26; x.strokeStyle = `rgba(255,255,255,${0.38 * (1 - ((t * 0.8 + i / 6) % 1))})`; x.stroke(); }
    x.beginPath(); x.arc(W / 2, 560, 118, 0, 7); x.fillStyle = '#fff'; x.fill(); x.fillStyle = C.O; x.beginPath(); x.moveTo(W / 2 - 34, 500); x.lineTo(W / 2 + 64, 560); x.lineTo(W / 2 - 34, 620); x.fill();
    rr(x, 60, 1040, 440, 16, 8, 'rgba(255,255,255,.4)'); rr(x, 60, 1040, 440 * ((t / D) % 1), 16, 8, '#fff');
  });
  const ph = phone(scr), P = group(ph); scene.add(P); const sh = blob(6, 9, 0.55); sh.position.set(0.5, -1.6, -3); scene.add(sh);
  const s = {ry: -4.2, rz: 0.42, rx: 0.2, x: 0.2, y: -1.35, z: 0.5, sc: 0.93, out: 0, tight: 0, ring: 0, br: 0};
  const fr = clips.map((c, i) => { const p = panel(2.55, 1.62, 0.2, 0.24, c, i % 2 ? mat.candy(C.B) : mat.chrome()); const b = playBadge(0.75); b.position.set(-0.88, -0.44, 0.24); p.add(b); scene.add(p); return p; });
  const near = [[-3.3, 0.8, 1.2], [3.35, 0.95, 0.8], [-3.2, -3.3, 1.6], [3.25, -3.5, 1.3], [3.6, -1.25, -0.6]];
  const far = [[-3.95, 1.55, -1.6], [4.0, 1.6, -1.6], [-4.1, -0.75, -1.2], [4.1, -0.7, -1.2], [0, 4, -9]];
  const word = text3D('Claude-қа', {size: 2.02, depth: 0.7, bevel: 0.07, front: (st.fm = faceMat('#FF6A00', '#FFB347', 1.5)), side: mat.chrome({color: '#ffd9b8'})}); word.position.set(0, -3.05, 2.2); const wsh = blob(13, 5, 0, '#050505'); wsh.position.set(0, -3.3, 0.6); scene.add(wsh); word.scale.setScalar(Math.min(1, 7.9 / word.width)); scene.add(word);
  const ring = shockRing(); ring.position.set(0, -2.6, 1.2); const bu = burst(34, 3, [mat.candy(C.O), mat.chrome(), mat.gloss(C.L)], 5.5); bu.position.set(0, -2.8, 2); scene.add(ring, bu);
  const T = type(dom, {lines: ['Мен мұны', 'монтажерге', 'жасатқан жоқпын.'], y: 100, size: 104, fit: 900}), T2 = type(dom, {lines: ['жасаттым.'], y: 1092, size: 118, align: 'center'});
  tl.to(s, {ry: 0.34, rz: -0.07, rx: 0.02, duration: 1.15, ease: 'back.out(1.15)'}, 0).to(s, {sc: 1, duration: 0.3, ease: 'power2.inOut', yoyo: true, repeat: 1}, 0.75);
  wordsUp(tl, T, 0.18, 0.15);
  tl.to(s, {out: 1, duration: 1.25, ease: 'none'}, 1.3).to(s, {ry: -0.3, duration: 1.7, ease: 'sine.inOut'}, 1.2);
  tl.to(s, {tight: 1, duration: 0.55, ease: 'power4.in'}, 2.95).to(s, {ry: 0.15, z: -1.2, y: -0.45, sc: 0.76, rx: -0.12, duration: 0.6, ease: 'power3.inOut'}, 3.05).to(fx, {bloom: 1.1, duration: 0.5, ease: 'power3.in'}, 3.0);
  word.letters.forEach((l, i) => { const a = 3.3 + i * 0.035; tl.fromTo(l.position, {z: 17, y: 1.5}, {z: 0, y: 0, duration: 0.32, ease: 'power3.in'}, a).fromTo(l.rotation, {x: -1.6, y: (rnd(i) - 0.5) * 3}, {x: 0, y: 0, duration: 0.5, ease: 'back.out(1.6)'}, a + 0.06).fromTo(l.scale, {x: S0, y: S0, z: S0}, {x: 1, y: 1, z: 1, duration: 0.12, ease: 'none'}, a); tl.to(l.position, {y: 0.2, duration: 0.24, ease: 'sine.out', yoyo: true, repeat: 1}, 5.0 + i * 0.06); });
  tl.set(s, {tight: 2}, 3.56).set(s, {out: 0}, 3.56).to(s, {out: 1, duration: 0.9, ease: 'none'}, 3.58);
  tl.fromTo(fx, {flash: 0.05, ca: 0.022, shake: 2.4}, {flash: 0, ca: 0, shake: 0, duration: 0.55, ease: 'power2.out', immediateRender: false}, 3.56).to(fx, {bloom: 0.55, duration: 0.6}, 3.6);
  tl.to(s, {ring: 1, duration: 0.9, ease: 'none'}, 3.56).to(s, {br: 1, duration: 1.6, ease: 'none'}, 3.56);
  tl.fromTo(T2.chars, {y: 120, scaleY: 0.2, opacity: 0}, {y: 0, scaleY: 1, opacity: 1, duration: 0.55, stagger: 0.03, ease: 'elastic.out(1,.6)'}, 4.05);
  textOut(tl, T, 6.95); textOut(tl, T2, 6.95);
  tl.to(s, {out: 0, duration: 0.4, ease: 'none'}, 6.95).to(word.scale, {x: S0, y: S0, z: S0, duration: 0.35, ease: 'back.in(1.6)'}, 6.95).to(s, {ry: 2 * PI - 4.2, rz: 0.42, rx: 0.2, z: 0.5, y: -1.35, sc: 0.93, duration: 0.55, ease: 'power3.in'}, 6.95);
  return (t) => {
    scr.redraw(t); clips.forEach((c, i) => c.play && c.play(t + i * 0.4));
    P.position.set(s.x, s.y + 0.12 * sin(w * 2 * t), s.z); P.rotation.set(s.rx + 0.03 * sin(w * 2 * t), s.ry + 0.05 * sin(w * 3 * t), s.rz); P.scale.setScalar(s.sc);
    const tgt = s.tight >= 2 ? far : near;
    fr.forEach((f, i) => { const p = clamp(s.out * 1.9 - i * 0.22), e = 1 - Math.pow(1 - p, 3) + sin(p * PI) * 0.12, k = s.tight === 2 ? 0 : clamp(s.tight), q = tgt[i]; f.visible = e * (1 - k) > 0.004 && (i < 4 || s.tight < 2);
      const a = t * 0.9 + i * 1.7, r = (1 - k) * e; f.position.set(s.x + (q[0] - s.x) * r + sin(p * PI) * (i % 2 ? 1.1 : -1.1) * (1 - k), s.y + (q[1] - s.y) * r + sin(a) * 0.13 * r, s.z + 0.3 + (q[2] - s.z) * r + sin(p * PI) * 2.6);
      f.rotation.set(0.1 * sin(a) + (1 - p) * 1.4, -Math.sign(q[0]) * (0.38 + 0.08 * cos(a)) + (1 - p) * 3 + k * 4, 0.05 * sin(a * 0.8) + Math.sign(q[0]) * -0.06); f.scale.setScalar(Math.max(S0, r * (s.tight === 2 ? 0.82 : 0.95))); });
    word.rotation.set(-0.06 + 0.03 * sin(w * 2 * t), 0.09 * sin(w * 3 * t + 1), 0); ring.set(s.ring, 9); bu.set(s.br); st.fm.uniforms.s.value = lerp(-8, 8, ((t + 0.1) / 1.7) % 1) - 2; wsh.material.opacity = 0.85 * smooth(3.4, 3.6, t) * (1 - smooth(7, 7.2, t));
    cam.position.set(0.5 * sin(w * t), 0.2 * sin(w * 2 * t), CAM_Z - 1.0 * smooth(1.2, 3.3, t) + 1.0 * smooth(3.4, 3.62, t)); look.set(0, 0, 0); fx.glowY = 0.42; fx.glow = 1 + 0.15 * sin(w * 2 * t) + 1.3 * Math.max(0, sin(clamp((t - 3.5) / 0.9) * PI));
  };
};

/* 2. EDITING ----------------------------------------------------------- */
BUILD[2] = async ({st, tl, dom, S}) => {
  const {scene, fx, cam} = st, D = S.dur, w = (2 * PI) / D, mw = new MiniWorld(st);
  const over = drawTex(1080, 620, (x, W, H, p, t) => {
    x.clearRect(0, 0, W, H); if (p <= 0) return; const e = (d) => { const q = clamp((p - d) * 2.2); return 1 - Math.pow(1 - q, 3); };
    x.lineCap = 'round'; x.strokeStyle = '#fff'; x.lineWidth = 12;[[70, 70, 1, 1], [W - 70, 70, -1, 1], [70, H - 70, 1, -1], [W - 70, H - 70, -1, -1]].forEach(([X, Y, a, b]) => { const l = 80 * e(0); x.beginPath(); x.moveTo(X, Y + b * l); x.lineTo(X, Y); x.lineTo(X + a * l, Y); x.stroke(); });
    [[190, 200, C.L], [W - 180, 250, '#fff']].forEach(([X, Y, c], i) => { x.save(); x.translate(X, Y); x.rotate(t * (i ? -0.7 : 0.7)); x.scale(e(0.15 + i * 0.1), e(0.15 + i * 0.1)); x.fillStyle = c; x.beginPath(); for (let k = 0; k < 24; k++) { const r = k % 2 ? 46 : 78; x.lineTo(cos((k / 24) * 2 * PI) * r, sin((k / 24) * 2 * PI) * r); } x.fill(); x.fillStyle = C.O; x.beginPath(); x.arc(0, 0, 24, 0, 7); x.fill(); x.restore(); });
    const g = e(0.3); for (let i = 0; i < 5; i++) { x.save(); x.translate(130 + i * 44, H - 130); x.globalAlpha = 0.35 + 0.65 * (0.5 + 0.5 * sin(t * 7 - i)); x.beginPath(); x.moveTo(-14, -26 * g); x.lineTo(12, 0); x.lineTo(-14, 26 * g); x.strokeStyle = C.L; x.lineWidth = 14; x.stroke(); x.restore(); }
    for (let i = 0; i < 7; i++) { const hh = (24 + 70 * Math.abs(sin(t * 5 + i * 1.3))) * g; rr(x, W - 330 + i * 32, H - 110 - hh, 20, hh, 8, i % 2 ? '#fff' : C.O); }
  });
  const u = {A: {value: null}, B: {value: null}, C: {value: null}, G: {value: over}, w1: {value: 0}, w2: {value: 0}, g: {value: 0}, f: {value: 0}};
  const scrM = new THREE.ShaderMaterial({uniforms: u, vertexShader: 'varying vec2 v; void main(){v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v; uniform sampler2D A,B,C,G; uniform float w1,w2,g,f;
    void main(){ float sl=v.x+(v.y-.5)*.16; float a=step(sl,w1*1.24-.1), b=step(sl,w2*1.24-.1); vec3 c=mix(texture2D(A,v).rgb,texture2D(B,v).rgb,a); c=mix(c,texture2D(C,v).rgb,b);
    float l=0.; if(w1>.001&&w1<.999) l+=exp(-pow((sl-(w1*1.24-.1))*70.,2.)); if(w2>.001&&w2<.999) l+=exp(-pow((sl-(w2*1.24-.1))*70.,2.)); c+=l*vec3(5.,3.2,1.6); vec4 o=texture2D(G,v); c=mix(c,o.rgb,o.a*g); gl_FragColor=vec4(c+f*vec3(1.,.6,.3),1.);}`});
  const M = new THREE.Group(); M.add(slab(9.0, 5.35, 0.42, 0.42, mat.gloss('#0c0c0c', {roughness: 0.14}), 0.1)); const rim = slab(9.14, 5.49, 0.24, 0.48, mat.chrome(), 0.08); rim.position.z = -0.05; M.add(rim);
  const face = new THREE.Mesh(rrPlane(8.6, 4.94, 0.26), scrM); face.position.z = 0.225; M.add(face); const back = slab(3, 2, 0.2, 0.3, mat.candy(C.O)); back.position.z = -0.3; M.add(back); scene.add(M);
  const hero = mascot(), board = slab(1.1, 3.1, 0.2, 0.5, mat.candy(C.L), 0.08); board.rotation.x = -PI / 2; const H = group(hero, board); scene.add(H);
  const TL = new THREE.Group(); TL.position.set(0, -3.66, 1.1); TL.rotation.x = -0.22; scene.add(TL); TL.add(slab(9.0, 1.72, 0.22, 0.3, mat.gloss('#101010', {roughness: 0.16}), 0.06));
  [-0.48, 0, 0.48].forEach((y) => { const l = slab(8.5, 0.36, 0.03, 0.12, mat.gloss('#262626'), 0.01); l.position.set(0, y, 0.115); TL.add(l); });
  const cl = [[-2.55, 0.48, 3.2, '#ffffff', -9, 3], [0.55, 0.48, 2.7, C.L, 9, 5], [3.1, 0.48, 2.1, C.B, -3, 9]].map(([x, y, W, c, fx0, fy]) => { const b = slab(W, 0.38, 0.2, 0.12, mat.gloss(c), 0.06); TL.add(b); b.u = [x, y, fx0, fy]; return b; });
  const lay = [[-2.7, 0, 2.2, C.O], [-0.5, -0.48, 2.6, '#fff'], [1.3, 0, 2.4, C.L], [3.2, -0.48, 1.9, C.O]].map(([x, y, W, c]) => { const b = slab(W, 0.34, 0.16, 0.11, mat.candy(c, {metalness: 0.1}), 0.05); b.position.set(x, y, 0.2); TL.add(b); return b; });
  const head = group(caps(0.035, 1.62, mat.chrome()), (() => { const b = ball(0.16, mat.candy(C.O)); b.position.y = 0.96; return b; })()); TL.add(head);
  const ring = shockRing(C.L), bu = burst(40, 11, [mat.gloss('#fff'), mat.gloss('#171717'), mat.chrome(), mat.gloss(C.L)], 6); bu.position.set(0, 0.2, 1.4); ring.position.set(0, 0, 1); scene.add(ring, bu); const sh = blob(12, 8, 0.35, '#5a1400'); sh.position.set(0, -0.9, -1.6); scene.add(sh);
  const s = {w1: 0, w2: 0, g: 0, e: 0, head: -4.2, pop: 0, ring: 0, b: 0, rx: 0, y: -0.25, sc: 1, cl: [0, 0, 0].map(() => ({p: 0})), l: [0, 0, 0, 0].map(() => ({p: 0})), out: 0};
  const T = type(dom, {lines: ['{Монтажды}', '{меңгермей-ақ,}', 'монтаж жаса.'], y: 80, size: 98, hot: C.K}), T2 = type(dom, {lines: ['Идея сенен. Қозғалыс, графика,', 'эффектілер — {Claude-тан.}'], y: 1158, size: 56, w: 700, lh: 1.14, color: C.K, hot: '#fff'});
  rowsSlide(tl, T, 0.12); s.cl.forEach((c, i) => tl.to(c, {p: 1, duration: 0.65, ease: 'power3.inOut'}, 1.3 + i * 0.2));
  tl.to(s, {head: 4.2, duration: 2.6, ease: 'none'}, 2.55);
  [2.8, 3.4, 4.0, 4.6].forEach((a, i) => tl.to(s.l[i], {p: 1, duration: 0.4, ease: 'back.out(2.2)'}, a - 0.05));
  tl.to(s, {w1: 1, duration: 0.55, ease: 'power2.inOut'}, 2.8).to(s, {w2: 1, duration: 0.6, ease: 'power2.inOut'}, 3.4).to(s, {g: 1, duration: 0.7, ease: 'none'}, 4.0).to(s, {e: 1, duration: 0.5, ease: 'power2.out'}, 4.6);
  rowsSlide(tl, T2, 2.7);
  tl.to(s, {pop: 1, duration: 0.6, ease: 'back.out(1.5)'}, 5.06).fromTo(fx, {flash: 0.07, ca: 0.018, shake: 1.8}, {flash: 0, ca: 0, shake: 0, duration: 0.5, immediateRender: false}, 5.1).to(s, {ring: 1, duration: 0.8, ease: 'none'}, 5.1).to(s, {b: 1, duration: 1.7, ease: 'none'}, 5.1);
  textOut(tl, T, 7.98); textOut(tl, T2, 7.98); tl.to(s, {pop: 0, duration: 0.3, ease: 'power3.in'}, 7.9).to(s, {rx: 2 * PI, duration: 0.55, ease: 'power2.inOut'}, 7.94); s.cl.concat(s.l).forEach((c, i) => tl.to(c, {p: 0, duration: 0.3, ease: 'power2.in'}, 7.95 + i * 0.02)); tl.to(s, {head: -4.2, duration: 0.45, ease: 'power2.inOut'}, 8.0).set(s, {w1: 0, w2: 0, g: 0, e: 0}, 8.21);
  return (t) => {
    const pop = s.pop; mw.animate(t, {hide: pop > 0.02, dur: D}); if (s.w1 < 1) u.A.value = mw.render('A'); if (s.w1 > 0 && s.w2 < 1) u.B.value = mw.render('B'); if (s.w2 > 0) u.C.value = mw.render('C', s.e); over.redraw(s.g, t); u.w1.value = s.w1; u.w2.value = s.w2; u.g.value = s.g > 0 ? 1 : 0;
    u.A.value ||= mw.rA.texture; u.B.value ||= mw.rB.texture; u.C.value ||= mw.rC.texture;
    M.position.set(0, s.y + 0.06 * sin(w * 2 * t), 0); M.rotation.set(-0.03 + s.rx + 0.02 * sin(w * 2 * t), 0.13 * sin(w * t + 0.4), 0);
    cl.forEach((b, i) => { const p = s.cl[i].p, [x, y, fx0, fy] = b.u; b.visible = p > 0.001; b.position.set(lerp(fx0, x, p), lerp(fy, y, p), 0.21 + sin(p * PI) * 4.5); b.rotation.set((1 - p) * 2.2, (1 - p) * -2.5, (1 - p) * (i - 1.4)); b.scale.setScalar(lerp(1.7, 1, p)); });
    lay.forEach((b, i) => { b.visible = s.l[i].p > 0.01; b.scale.set(Math.max(S0, s.l[i].p), 1, 1); }); head.position.set(s.head, 0, 0.42);
    H.visible = pop > 0.02; H.position.set(0.1 + sin(w * 3 * t) * 0.35, lerp(-1.4, -2.05, pop) + sin(w * 6 * t) * 0.09, lerp(0.2, 2.6, pop)); H.scale.setScalar(Math.max(S0, lerp(0.62, 0.98, pop))); H.rotation.set(0.12, -0.3 + sin(w * 3 * t + 0.6) * 0.3, -sin(w * 3 * t + 0.4) * 0.14);
    hero.pose({ty: -0.12, lean: 0.12, twist: 0.3, hy: -0.1 + 0.2 * sin(w * 3 * t), hz: 0.1 * sin(w * 4 * t), aL: 1.5 + 0.35 * sin(w * 9 * t), aR: 1.4 - 0.35 * sin(w * 9 * t), bL: -0.4, bR: -0.4, lL: -0.35, lR: 0.35, kL: 0.35, kR: 0.2, spread: 0.22, blink: (t % 2.1) > 0.12 ? 1 : 0.1});
    ring.set(s.ring, 8); bu.set(s.b); fx.bloom = 0.5; cam.position.set(0.7 * sin(w * t), 0.25 * sin(w * 2 * t), CAM_Z); fx.glowY = 0.5;
  };
};

/* 3. ANIMATION --------------------------------------------------------- */
BUILD[3] = async ({st, tl, dom, S}) => {
  const {scene, fx, cam, look} = st, D = S.dur, w = (2 * PI) / D; st.key.position.set(-5, 9, 12);
  const G = new THREE.Group(); st.rim.intensity = 0.7; G.position.set(0.55, -0.5, -1.6); scene.add(G);
  const pm = new THREE.ShaderMaterial({uniforms: {t: {value: 0}, k: {value: 1}}, vertexShader: 'varying vec2 v; void main(){v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v; uniform float t,k; void main(){ float r=length(v), a=atan(v.y,v.x);
     float s=.5+.5*sin(a*3.+log(r+.06)*7.+t*6.); float q=.5+.5*sin(a*7.-log(r+.05)*11.+t*12.); vec3 c=mix(vec3(.10,.008,0.),vec3(1.,.09,0.),s); c=mix(c,vec3(1.,.46,.07),pow(q,3.)*s); c*=.75; c+=vec3(1.,.42,.1)*exp(-r*5.)*k; c+=vec3(1.7,.5,.06)*smoothstep(.86,1.,r); gl_FragColor=vec4(c,1.);}`});
  const disc = new THREE.Mesh(new THREE.CircleGeometry(2.85, 96), pm); G.add(disc); const R1 = torus(2.98, 0.2, mat.chrome()), R2 = torus(3.32, 0.07, mat.candy(C.O)); G.add(R1, R2);
  const nubs = [...Array(12)].map((_, i) => { const b = box(0.34, 0.5, 0.42, 0.1, i % 3 ? mat.chrome() : mat.candy(C.B)); const a = (i / 12) * 2 * PI; b.position.set(cos(a) * 3.0, sin(a) * 3.0, 0); b.rotation.z = a - PI / 2; return b; }); const NR = group(...nubs); G.add(NR);
  const pod = new THREE.Group(); pod.position.set(0, -3.66, 1.6); const cyl = (r, h, m) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 96), m); c.receiveShadow = c.castShadow = true; return c; }; const top = cyl(1.85, 0.3, mat.gloss('#111', {roughness: 0.12})); pod.add(top); const pr = torus(1.86, 0.06, mat.glow(C.B, 1.3)); pr.rotation.x = PI / 2; pod.add(pr); const low = cyl(2.15, 0.22, mat.chrome()); low.position.y = -0.26; pod.add(low); scene.add(pod);
  const m = mascot(), MG = group(m); scene.add(MG);
  const mats = [mat.candy(C.O), mat.chrome({roughness: 0.42, envMapIntensity: 0.6, clearcoat: 0}), mat.gloss('#fff'), mat.candy(C.L)];
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.05, 64), mats[3]); cone.castShadow = true;
  const ob = [[ball(0.6, mats[0]), -3.75, 0.7, 1.2], [box(0.95, 0.95, 0.95, 0.17, mats[1]), 3.95, 1.2, 1.0], [torus(0.45, 0.2, mats[2]), -3.85, -2.35, 2.0], [cone, 3.75, -2.75, 1.8]].map(([o, x, y, z]) => { const g = group(o); scene.add(g); g.u = [x, y, z]; return g; });
  const kick = ball(0.42, mat.candy(C.O)); const band = torus(0.42, 0.045, mat.chrome()); const K = group(kick, band); scene.add(K);
  const ring = shockRing(C.B); ring.rotation.x = -PI / 2; ring.position.set(0, -3.46, 1.6); scene.add(ring); const bu = burst(26, 7, [mat.glow(C.B, 2), mat.chrome(), mat.gloss('#fff')], 3.6); bu.position.set(0, -3.4, 1.8); scene.add(bu);
  const s = {por: 0.62, spin: 0, mz: -4.5, mx: 0.55, my: -2.4, msc: 0.55, land: 0, sq: 1, air: 0, ring: 0, b: 0, com: -0.1, ob: [0, 0, 0, 0].map(() => ({p: 0})), kick: 0, wave: 0, yaw: 0};
  const T = type(dom, {lines: ['Қиялыңдағы', 'әлемді {қозғалысқа}', 'келтір.'], y: 92, size: 104, fit: 900}), T2 = type(dom, {lines: ['2D және 3D анимациялар. Кәдімгі', 'идеядан ерекше видеоға дейін.'], y: 1152, size: 52, w: 700, lh: 1.16, fit: 900});
  // flat hand-drawn layer
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 1080 1350'); Object.assign(svg.style, {position: 'absolute', inset: 0, width: '1080px', height: '1350px'}); dom.appendChild(svg);
  tl.to(s, {por: 1, duration: 0.8, ease: 'back.out(1.8)'}, 0.05).to(s, {spin: 1, duration: 2.2, ease: 'power2.out'}, 0);
  T.chars.forEach((c, i) => { const [hx, hy] = T.homes[i]; tl.fromTo(c, {x: 595 - hx, y: 745 - hy, scale: 0, rotation: 260 * (rnd(i) - 0.5) * 2, opacity: 0}, {x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, duration: 0.62, ease: 'power3.out'}, 0.3 + i * 0.019); });
  tl.to(s, {mz: 1.6, mx: 0, msc: 1.16, duration: 0.85, ease: 'power1.in'}, 1.25).to(s, {my: 0.1, duration: 0.42, ease: 'power2.out'}, 1.25).to(s, {my: -3.5, duration: 0.43, ease: 'power2.in'}, 1.67).to(s, {air: 1, duration: 0.3}, 1.25).to(s, {air: 0, duration: 0.25}, 2.0);
  tl.to(s, {sq: 0.68, duration: 0.09, ease: 'power2.out'}, 2.1).to(s, {sq: 1, duration: 0.7, ease: 'elastic.out(1.1,.4)'}, 2.19).to(s, {ring: 1, duration: 0.8, ease: 'none'}, 2.1).to(s, {b: 1, duration: 1.1, ease: 'none'}, 2.1).fromTo(fx, {shake: 2, ca: 0.012}, {shake: 0, ca: 0, duration: 0.45, immediateRender: false}, 2.1);
  tl.to(s, {com: 1.15, duration: 1.25, ease: 'none'}, 2.65).to(s, {yaw: 1, duration: 1.2, ease: 'sine.inOut', yoyo: true, repeat: 1}, 2.6);
  rowsSlide(tl, T2, 2.9); s.ob.forEach((o, i) => tl.to(o, {p: 1, duration: 0.7, ease: 'back.out(2)'}, [4.3, 4.75, 5.2, 5.2][i] - 0.08));
  tl.to(s, {kick: 1, duration: 1.7, ease: 'none'}, 4.9).to(s, {wave: 1, duration: 0.3}, 5.3).to(s, {wave: 0, duration: 0.3}, 7.5);
  textOut(tl, T, 7.95); textOut(tl, T2, 7.95); s.ob.forEach((o, i) => tl.to(o, {p: 0, duration: 0.3, ease: 'power3.in'}, 7.85 + i * 0.03));
  tl.to(s, {air: 1, duration: 0.15}, 7.85).to(s, {my: 0.1, duration: 0.25, ease: 'power2.out'}, 7.88).to(s, {my: -2.4, duration: 0.27, ease: 'power2.in'}, 8.13).to(s, {mz: -4.5, mx: 0.55, msc: 0.55, duration: 0.5, ease: 'power1.inOut'}, 7.9).to(s, {por: 0.62, duration: 0.3, ease: 'power2.in'}, 8.18);
  const wob = (k, i) => (rnd(Math.floor(k * 12) * 13 + i) - 0.5) * 7;
  return (t) => {
    pm.uniforms.t.value = (t / D) * 2 * PI * 1; G.scale.setScalar(s.por); R1.rotation.z = t; NR.rotation.z = w * t * 1 + s.spin * PI * 2; R2.rotation.set(0.25 * sin(w * 2 * t), 0.25 * cos(w * 2 * t), 0); G.rotation.set(0, -0.12 + 0.12 * sin(w * t), 0);
    MG.position.set(s.mx, s.my, s.mz); MG.scale.setScalar(s.msc); const a = s.air, W2 = s.wave, b = sin(w * 8 * t), gr = (1 - a);
    MG.rotation.y = 0.12 * sin(w * 2 * t) + a * sin(t * 7) * 0.3;
    m.pose({sq: s.sq * (1 + 0.018 * b * gr), ty: -0.02 * b * gr - (1 - s.sq) * 0.5, lean: a * 0.25, hz: 0.1 * sin(w * 4 * t), hy: 0.35 * sin(w * 2 * t) + (t > 2.6 && t < 3.9 ? lerp(-0.6, 0.6, (t - 2.6) / 1.3) : 0), hx: t > 2.6 && t < 3.9 ? -0.35 * sin(((t - 2.6) / 1.3) * PI) : 0.04 * b,
      aL: lerp(0.45 + 0.1 * b, 2.3, a), aR: lerp(lerp(0.45 + 0.1 * b, 2.3, a), 2.45, W2), bL: lerp(0.35, 0.1, a), bR: lerp(0.35, 0.35 + 0.55 * sin(t * 11), W2), lL: -0.9 * a, lR: 0.7 * a, kL: 1.1 * a, kR: 0.9 * a, spread: 0.08 + 0.12 * a, blink: (t % 1.9) > 0.11 ? 1 : 0.1, wob: 0.2 * sin(t * 9) * (1 - s.sq + 0.2)});
    ob.forEach((o, i) => { const p = s.ob[i].p, [x, y, z] = o.u; o.visible = p > 0.005; o.position.set(lerp(0, x, p), lerp(-1.5, y, p) + 0.16 * sin(w * 3 * t + i * 1.6), lerp(0, z, p)); o.rotation.set(t * 0.6 + i, t * 0.8 + (1 - p) * 4, 0.2 * i); o.scale.setScalar(Math.max(S0, p)); });
    // ball: enters from the right, hits «келтір.», falls beside the podium and rolls out
    const kp = s.kick; K.visible = kp > 0 && kp < 1; let hit = 0; { const [ex, ey] = px(T.homes[T.homes.length - 1][0] + 78, T.homes[T.homes.length - 1][1]); const c = 0.28; if (kp < c) { const p = kp / c; K.position.set(lerp(8, ex, p), ey + 1.1 * sin(p * PI) * 0.8, 0.2); } else { const p = (kp - c) / (1 - c); hit = p; K.position.set(ex + 1.9 * p + 5.2 * p * p * p, ey + 2.2 * p - 15 * p * p + (p > 0.85 ? 0 : 0), 0.2 + 3.2 * p); } K.rotation.set(t * 3, t * 5, 0); }
    // letters react to comet and ball
    const cx = lerp(-160, 1240, s.com), cy = 235 + 95 * sin(s.com * 6.5);
    T.inner.forEach((e, i) => { const [hx, hy] = T.homes[i], d2 = ((hx - cx) / 105) ** 2 + ((hy - cy) / 120) ** 2, trail = smooth(0, 60, cx - hx) * Math.exp(-(cx - hx) / 170) * Math.exp(-(((hy - cy) / 170) ** 2)); let y = -46 * Math.exp(-d2) * Math.sign(cy - hy || 1) + 16 * trail * sin((cx - hx) / 24), r = 20 * Math.exp(-d2), x = 0; if (s.com <= -0.09 || s.com >= 1.14) { y = 0; r = 0; }
      if (i >= T.inner.length - 7 && hit > 0) { const q = i - (T.inner.length - 7), dl = hit - (6 - q) * 0.03; if (dl > 0) { x = -34 * Math.exp(-dl * 7) * cos(dl * 26) * (0.4 + q / 9); r += (q % 2 ? 9 : -9) * Math.exp(-dl * 7) * cos(dl * 24); } }
      e.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${r.toFixed(2)}deg)`; });
    let h = ''; if (s.com > -0.1 && s.com < 1.14) { const pts = [...Array(9)].map((_, i) => { const q = s.com - i * 0.022; return [lerp(-160, 1240, q), 235 + 95 * sin(q * 6.5)]; }); const up = pts.map(([X, Y], i) => [X + wob(t, i), Y - (30 - i * 3.4) + wob(t, i + 20)]), dn = pts.map(([X, Y], i) => [X + wob(t, i + 40), Y + (30 - i * 3.4) + wob(t, i + 60)]).reverse(); h += `<path d="M${up.concat(dn).map((p) => p.map((q) => q.toFixed(1)).join(' ')).join('L')}Z" fill="${C.B}" stroke="#171717" stroke-width="7" stroke-linejoin="round"/>`; const [X, Y] = pts[0], ro = Math.floor(t * 12) * 24; h += `<path transform="translate(${X} ${Y}) rotate(${ro})" d="${star(58, 27, t)}" fill="#fff" stroke="#171717" stroke-width="8" stroke-linejoin="round"/>`; }
    // flat 2D doodles around the character
    [[170, 455, 0, 2.95], [985, 800, 1, 3.25], [985, 415, 2, 3.55]].forEach(([X, Y, k, at]) => { const p = clamp((t - at) / 0.35), o = 1 - clamp((t - 7.85) / 0.25), e = (1 - Math.pow(1 - p, 3) + 0.35 * sin(p * PI)) * o; if (e <= 0.01) return; const st12 = Math.floor(t * 12) / 12, rot = (k === 1 ? -1 : 1) * 8 * sin(st12 * 4 + k) ; const d = [`<path d="M-70 10C-50-40-30-40-15 5S20 45 38 0S62-35 80-5" fill="none" stroke="${C.L}" stroke-width="15" stroke-linecap="round"/>`, `<path d="M12-72L-40 12H-4L-16 72L42-18H6Z" fill="${C.L}" stroke="#171717" stroke-width="7" stroke-linejoin="round"/>`, `<path d="${star(46, 20, t)}" fill="#fff" stroke="#171717" stroke-width="6" stroke-linejoin="round"/>`][k]; h += `<g transform="translate(${X} ${Y}) rotate(${rot}) scale(${e.toFixed(3)})">${d}</g>`; });
    svg.innerHTML = h; ring.set(s.ring, 4.5); bu.set(s.b, 0.2);
    cam.position.set(2.6 * sin(s.yaw * PI * 0.5) * (t < 3.8 ? 1 : 1) - 1.8 * smooth(4.2, 6, t) * (1 - smooth(6, 7.9, t)), 0.5 * sin(w * t), CAM_Z - 0.6 * sin((PI * t) / D)); look.set(0, 0, 0); fx.bloom = 0.42; fx.glowX = 0.53; fx.glowY = 0.44; fx.glow = 0.85 + 0.12 * s.por;
  };
};
const star = (R, r, t) => { let d = ''; for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * PI - PI / 2, q = (i % 2 ? r : R) + (rnd(Math.floor(t * 12) * 7 + i) - 0.5) * 5; d += `${i ? 'L' : 'M'}${(cos(a) * q).toFixed(1)} ${(sin(a) * q).toFixed(1)}`; } return d + 'Z'; };

/* 4. WEBSITE ----------------------------------------------------------- */
BUILD[4] = async ({st, tl, dom, S}) => {
  const {scene, fx, cam} = st, D = S.dur, w = (2 * PI) / D, tex = site(), txt = site('text'), PROMPT = 'Кофехана сайтын жаса';
  const G = new THREE.Group(); G.position.set(0, -0.35, 0); scene.add(G); const sh = blob(13, 10.5, 0.42, '#6b2a08'); scene.add(sh);
  const pt = drawTex(1600, 300, (x, W, H, n, caret) => { x.clearRect(0, 0, W, H); x.font = F(88, 600); x.textBaseline = 'middle'; x.fillStyle = '#fff'; const s = PROMPT.slice(0, n); x.fillText(s, 90, 156); if (caret) { x.fillStyle = C.B; x.fillRect(100 + x.measureText(s).width, 96, 10, 112); } });
  const bar = new THREE.Group(); bar.add(slab(9, 1.7, 0.5, 0.62, mat.gloss('#0a0a0a', {roughness: 0.3, envMapIntensity: 0.5}), 0.12)); const bf = new THREE.Mesh(rrPlane(7.4, 1.38, 0.4), mat.screen(pt, {transparent: true})); bf.position.set(-0.62, 0, 0.256); bar.add(bf); const bo = slab(9.12, 1.82, 0.3, 0.68, mat.chrome(), 0.1); bo.position.z = -0.06; bar.add(bo);
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.34, 64), mat.candy(C.O)); btn.rotation.x = PI / 2; const arrow = plane3D(mat.gloss('#fff')); arrow.scale.setScalar(0.62); const BT = group(btn, arrow); arrow.position.z = 0.24; BT.position.set(3.72, 0, 0.36); bar.add(BT); G.add(bar);
  const BW = 9, BH = 6.6, base = slab(BW, BH, 0.34, 0.36, mat.gloss('#ffffff', {roughness: 0.35, envMapIntensity: 0.5, emissive: '#ffffff', emissiveIntensity: 0.32}), 0.08), edge = slab(BW + 0.12, BH + 0.12, 0.2, 0.42, mat.chrome(), 0.07); edge.position.z = -0.08; const B = group(base, edge); G.add(B);
  // pieces: real crops of the finished page [x,y,w,h] in site px
  const k = BW / SITE.w, defs = [[0, 0, 1800, 120, C.K, [0, 7, 6]], [70, 190, 800, 430, '#ffffff', [-9, 2, 8]], [90, 660, 520, 130, C.O, [-10, 0, 5]], [960, 180, 760, 620, C.B, [9, 3, 7]], [90, 880, 518, 370, C.L, [-10, 1, 6]], [646, 880, 518, 370, '#171717', [1, 9, 9]], [1202, 880, 518, 370, C.O, [10, 1, 6]]];
  const pcs = defs.map(([x, y, W, H, c, from], i) => { const pw = W * k, ph = H * k, r = i === 0 ? 0.3 : i === 1 ? 0.12 : i === 2 ? 0.36 : 0.26, g = new THREE.Group(); const flat = i === 1; if (!flat) g.add(slab(pw, ph, 0.2, Math.min(r, ph / 2 - 0.01), mat.gloss(c), 0.05));  const f = new THREE.Mesh(rrPlane(pw - 0.04, ph - 0.04, Math.min(r, ph / 2 - 0.03), [x / SITE.w, 1 - (y + H) / SITE.h, (x + W) / SITE.w, 1 - y / SITE.h]), mat.screen(flat ? txt : tex, {transparent: flat})); f.position.z = flat ? 0.055 : 0.105; g.add(f); g.u = {x: (x + W / 2 - SITE.w / 2) * k, y: (SITE.h / 2 - y - H / 2) * k, from}; B.add(g); return g; });
  const cp = cup(); cp.position.set(pcs[3].u.x, pcs[3].u.y - 0.1, 1.15); B.add(cp); const steam = [0, 1, 2].map((i) => { const b = blob(0.7, 1.3, 0.5, '#fff'); B.add(b); return b; });
  const ring = shockRing(C.O), bu = burst(36, 21, [mat.candy(C.O), mat.gloss('#171717'), mat.chrome(), mat.gloss(C.L)], 6.5); scene.add(ring, bu); ring.position.set(3.7, -0.35, 1); bu.position.set(0, -0.3, 1);
  const s = {n: 0, press: 0, bar: 1, br: 0, p: defs.map(() => ({p: 0})), cup: 0, ring: 0, b: 0, tilt: 0, hot: 0};
  const T = type(dom, {lines: ['Кодты білмеу —', '{енді кедергі емес.}'], y: 100, size: 96, color: C.K, hot: C.O, fit: 900}), T2 = type(dom, {lines: ['Сайтыңды сипатта.', '{Claude} оны құрастырсын.'], y: 1108, size: 66, w: 700, color: C.K, hot: C.O, fit: 900, lh: 1.12});
  charsSlam(tl, T, 0.1); tl.to(s, {n: PROMPT.length, duration: 1.35, ease: 'none'}, 0.9).to(s, {press: 1, duration: 0.1, ease: 'power2.in'}, 2.45).to(s, {press: 0, duration: 0.35, ease: 'back.out(3)'}, 2.55).to(s, {ring: 1, duration: 0.8, ease: 'none'}, 2.56);
  wordsUp(tl, T2, 1.0, 0.1);
  tl.to(s, {bar: 0, duration: 0.45, ease: 'power3.inOut'}, 2.65).to(s, {br: 1, duration: 0.6, ease: 'back.out(1.3)'}, 2.75);
  [2.6, 2.85, 3.1, 3.3, 3.45, 3.6, 3.75].forEach((a, i) => tl.to(s.p[i], {p: 1, duration: 0.62, ease: 'power3.inOut'}, a));
  tl.to(s, {cup: 1, duration: 0.7, ease: 'elastic.out(1,.65)'}, 4.6).to(s, {b: 1, duration: 1.8, ease: 'none'}, 4.7).fromTo(fx, {shake: 1.4, ca: 0.012}, {shake: 0, ca: 0, duration: 0.4, immediateRender: false}, 4.7).to(s, {tilt: 1, duration: 1.4, ease: 'power2.inOut'}, 4.9).to(s, {hot: 1, duration: 2.4, ease: 'none'}, 5.3).to(s, {tilt: 0, duration: 0.5, ease: 'power2.inOut'}, 7.55);
  textOut(tl, T, 7.98); textOut(tl, T2, 7.98); tl.to(s, {cup: 0, duration: 0.25, ease: 'power2.in'}, 7.9); s.p.forEach((p, i) => tl.to(p, {p: 0, duration: 0.35, ease: 'power2.in'}, 7.92 + i * 0.02)); tl.to(s, {br: 0, duration: 0.25, ease: 'power2.in'}, 8.15).set(s, {n: 0}, 7.6).to(s, {bar: 1, duration: 0.28, ease: 'back.out(1.4)'}, 8.2);
  return (t) => {
    pt.redraw(Math.floor(s.n + 0.001), (t * 2) % 1 < 0.6 || (t > 0.9 && t < 2.3)); BT.position.z = 0.36 - 0.2 * s.press + 0.02; BT.scale.setScalar(1 - 0.1 * s.press);
    bar.visible = s.bar > 0.01; bar.scale.set(lerp(0.9, 1, s.bar), Math.max(S0, s.bar), Math.max(S0, s.bar)); bar.position.z = 0.8 - 0.25 * s.press; bar.rotation.x = 0.04 * sin(w * 2 * t);
    B.visible = s.br > 0.01; B.scale.set(lerp(0.86, 1, s.br), Math.max(S0, s.br), 1);
    pcs.forEach((g, i) => { const p = s.p[i].p, u = g.u, f = u.from; g.visible = p > 0.003; const hov = i > 3 ? 0.42 * Math.max(0, sin(clamp(s.hot * 3 - (i - 4) * 0.7) * PI)) : i === 2 ? 0.12 * sin(t * 4) * s.tilt + 0.1 * s.tilt : 0; g.position.set(lerp(f[0], u.x, p), lerp(f[1], u.y, p), 0.19 + (i === 1 ? -0.03 : 0.08) + (1 - p) * f[2] + sin(p * PI) * 1.4 + hov + s.tilt * (i === 1 ? 0.06 : 0.16)); g.rotation.set((1 - p) * (i % 2 ? 2.2 : -1.9), (1 - p) * (i % 3 ? -2.4 : 2), (1 - p) * (i - 3) * 0.4); });
    cp.scale.setScalar(Math.max(S0, s.cup * 1.02)); cp.visible = s.cup > 0.01; cp.rotation.set(0.5, -0.5 + 0.3 * sin(w * 3 * t), 0.07 * sin(w * 4 * t)); cp.position.z = 1.2 + 0.4 * s.tilt; steam.forEach((b, i) => { const p = (t * 0.6 + i / 3) % 1; b.position.set(cp.position.x + (i - 1) * 0.28 + 0.12 * sin(p * 6 + i), cp.position.y + 0.8 + p * 1.0, 1.7 + 0.4 * s.tilt); b.material.opacity = 0.55 * sin(p * PI) * clamp(s.cup); });
    const tt = s.tilt; G.rotation.set(-0.1 * tt + 0.02 * sin(w * 2 * t), (-0.30 * tt) * cos(clamp((t - 5.2) / 2.4) * PI) + 0.03 * sin(w * t), 0.015 * tt); G.position.y = -0.35 + 0.05 * sin(w * 2 * t); G.scale.setScalar(1 - 0.02 * tt);
    sh.position.set(0.2, lerp(-1.0, -1.1, s.br), -1.6); sh.scale.set(1, lerp(0.32, 1, s.br), 1); ring.set(s.ring, 4); bu.set(s.b); fx.bloom = 0; cam.position.set(0.4 * sin(w * t), 0, CAM_Z);
  };
};

/* 5. MOBILE ------------------------------------------------------------ */
BUILD[5] = async ({st, tl, dom, S}) => {
  const {scene, fx, cam} = st, D = S.dur, w = (2 * PI) / D, mw = new MiniWorld(st, 720, 470), ed = editor(), si = site(true);
  const scr = drawTex(560, 1200, (x, W, H, t, act) => { x.fillStyle = '#121212'; x.fillRect(0, 0, W, H);
    const ic = (X, Y, sz, bg, fn, k) => { const z = 1 + 0.12 * Math.max(0, 1 - Math.abs(act - k) * 3); x.save(); x.translate(X + sz / 2, Y + sz / 2); x.scale(z, z); rr(x, -sz / 2, -sz / 2, sz, sz, sz * 0.24, bg); fn(); x.restore(); };
    const play = (c) => { x.fillStyle = c; x.beginPath(); x.moveTo(-26, -40); x.lineTo(44, 0); x.lineTo(-26, 40); x.fill(); };
    const face = () => { x.fillStyle = '#111'; rr(x, -58, -34, 116, 68, 34, '#111'); x.fillStyle = C.L; [-24, 24].forEach((q) => { x.beginPath(); x.ellipse(q, 0, 9, 16, 0, 0, 7); x.fill(); }); };
    const web = () => { rr(x, -56, -44, 112, 88, 14, '#fff'); rr(x, -56, -44, 112, 24, 10, '#111'); rr(x, -44, -10, 48, 12, 6, '#111'); rr(x, -44, 14, 34, 16, 8, C.O); rr(x, 14, -10, 32, 42, 8, C.B); };
    ic(60, 170, 200, C.O, () => play('#fff'), 0); ic(300, 170, 200, C.L, face, 1); ic(60, 420, 200, C.B, web, 2);
    ic(300, 420, 200, '#fff', () => { x.lineWidth = 20; x.lineCap = 'round'; x.strokeStyle = C.O; x.beginPath(); x.moveTo(-44, 0); x.lineTo(44, 0); x.moveTo(0, -44); x.lineTo(0, 44); x.stroke(); }, 9);
    rr(x, 60, 690, 440, 250, 44, '#222'); for (let i = 0; i < 15; i++) { const h = 30 + 130 * Math.abs(sin(w * 6 * t + i * 0.6)); rr(x, 90 + i * 26, 815 - h / 2, 14, h, 7, i % 3 ? C.B : '#fff'); }
    rr(x, 60, 990, 440, 110, 55, C.O); rr(x, 100, 1035, 360, 20, 10, 'rgba(255,255,255,.35)'); rr(x, 100, 1035, 360 * ((t / D) % 1), 20, 10, '#fff'); });
  const ph = phone(scr), P = group(ph); scene.add(P); const sh = blob(6.2, 8.8, 0.45, '#5a1400'); sh.position.set(0.3, -1.9, -4.2); scene.add(sh);
  const pn = [panel(3.35, 2.2, 0.24, 0.3, ed, mat.gloss('#101010')), panel(3.35, 2.2, 0.24, 0.3, mw.rC.texture, mat.chrome()), panel(3.35, 2.46, 0.24, 0.3, si, mat.gloss('#fff'))]; pn.forEach((p) => { p.gloss.material.opacity = 0.1; scene.add(p); });
  const orb = torus(3.95, 0.035, mat.chrome()); orb.rotation.x = PI / 2; const OG = group(orb); scene.add(OG);
  const s = {ry: -2.3, rz: 0.3, y: -1.1, z: 0, em: [0, 0, 0].map(() => ({p: 0})), orb: 0, act: -1, spin: 0};
  const T = type(dom, {lines: ['Студияң', '{қалтаңда.}'], y: 72, size: 178, fit: 920, hot: C.K, lh: 1.02}), T2 = type(dom, {lines: ['Телефоныңнан-ақ шығармашылық', 'жобаларыңды бастай аласың.'], y: 1148, size: 54, w: 700, fit: 910, lh: 1.16, color: C.K});
  tl.to(s, {ry: 0, rz: 0.03, duration: 0.95, ease: 'back.out(1.4)'}, 0).to(s, {z: 0.9, duration: 0.25, ease: 'power2.out', yoyo: true, repeat: 1}, 0.45);
  tl.fromTo(T.rows, {scaleY: 0, transformOrigin: '0% 100%'}, {scaleY: 1, duration: 0.7, stagger: 0.14, ease: 'elastic.out(1,.7)'}, 0.1).fromTo(T.chars, {y: 90, rotation: 14}, {y: 0, rotation: 0, duration: 0.5, stagger: 0.03, ease: 'back.out(2)'}, 0.1);
  wordsUp(tl, T2, 0.9, 0.1); [1.35, 1.75, 2.15].forEach((a, i) => tl.to(s, {act: i, duration: 0.12}, a - 0.15).to(s.em[i], {p: 1, duration: 0.85, ease: 'power2.out'}, a)); tl.to(s, {act: 9, duration: 0.2}, 2.6).to(s, {orb: 1, duration: 0.7, ease: 'power3.out'}, 2.0).to(s, {spin: 1, duration: 6.1, ease: 'none'}, 1.35);
  s.em.forEach((e, i) => tl.to(e, {p: 0, duration: 0.4, ease: 'power3.in'}, 7.35 + i * 0.04)); tl.to(s, {orb: 0, duration: 0.3}, 7.4).to(T.rows, {scaleY: 0, duration: 0.25, stagger: 0.04, ease: 'power3.in'}, 7.55); textOut(tl, T2, 7.45); tl.to(s, {ry: 2 * PI - 2.3, rz: 0.3, duration: 0.55, ease: 'power2.in'}, 7.45).set(s, {act: -1}, 7.9);
  return (t) => {
    mw.animate(t, {view: 0, dur: D}); mw.render('C', 1); ed.redraw(t); scr.redraw(t, s.act);
    P.position.set(0, s.y + 0.1 * sin(w * 2 * t), s.z); P.rotation.set(0.05 * sin(w * 2 * t), s.ry + 0.16 * sin(w * 2 * t) * clamp(t), s.rz); P.scale.setScalar(0.86);
    const tilt = 0.17; OG.position.set(0, -1.15, 0); OG.rotation.set(0.24, 0, tilt * 0.6); OG.scale.setScalar(Math.max(S0, s.orb));
    pn.forEach((p, i) => { const e = s.em[i].p, a = s.spin * 2 * PI * 0.92 + [PI * 1.02, 0.3 * PI, -0.38 * PI][i] - 0.2, x = 3.5 * cos(a), z = 3.4 * sin(a), y = -1.15 - 0.24 * z * 1.0 + 0.1 * x + 0.1 * sin(w * 3 * t + i * 2); p.visible = e > 0.004; p.position.set(x * e, lerp(s.y, y, e), lerp(0.35, z, e) + sin(e * PI) * 2.2); p.rotation.set(-0.08, 0.34 * cos(a) * -1 + (1 - e) * 2.4, 0.04 * sin(w * 2 * t + i)); p.scale.setScalar(Math.max(S0, e * (0.86 + 0.06 * sin(a)))); });
    fx.bloom = 0.35; fx.glowY = 0.42; cam.position.set(0.5 * sin(w * t), 0.2 * sin(w * 2 * t), CAM_Z);
  };
};

/* 6. OFFER ------------------------------------------------------------- */
BUILD[6] = async ({st, tl, dom, S}) => {
  const {scene, fx, cam} = st, D = S.dur, w = (2 * PI) / D;
  const mk = (body, i) => { const g = new THREE.Group(); g.add(slab(3.15, 4.2, 0.3, 0.42, body, 0.1)); const b = slab(3.27, 4.32, 0.16, 0.47, mat.chrome(), 0.06); g.add(b); const inn = slab(2.65, 3.7, 0.04, 0.3, i === 2 ? mat.gloss('#e9e5e2') : mat.gloss(i ? '#d94600' : '#151515', {roughness: 0.16}), 0.015); inn.position.z = 0.16; g.add(inn); return g; };
  const c0 = mk(mat.gloss('#0e0e0e', {roughness: 0.12}), 0), c1 = mk(mat.candy(C.O), 1), c2 = mk(mat.gloss('#fff'), 2);
  { const p = playBadge(3.0, mat.candy(C.O)); p.position.set(-0.05, 0.35, 0.42); c0.add(p); c0.ic = p; [[1.9, C.O], [1.2, '#fff']].forEach(([W, c], i) => { const l = slab(W, 0.2, 0.1, 0.1, mat.gloss(c), 0.03); l.position.set(-(1.9 - W) / 2, -1.05 - i * 0.36, 0.24); c0.add(l); }); }
  const m1 = mascot(); m1.scale.setScalar(0.78); m1.position.set(0, -1.75, 0.55); c1.add(m1);
  { const f = new THREE.Group(); f.add(slab(2.1, 1.65, 0.16, 0.18, mat.gloss('#171717'), 0.05)); const a = slab(1.94, 1.22, 0.06, 0.12, mat.gloss('#fff'), 0.02); a.position.set(0, -0.13, 0.1); f.add(a); const b = slab(0.8, 0.8, 0.14, 0.14, mat.candy(C.B), 0.04); b.position.set(0.46, -0.13, 0.18); f.add(b); [[0.8, 0.12, C.K], [0.6, -0.12, C.K], [0.5, -0.42, C.O]].forEach(([W, y, c]) => { const l = slab(W, 0.14, 0.08, 0.06, mat.gloss(c), 0.02); l.position.set(-0.85 + W / 2, y, 0.17); f.add(l); });[C.O, C.L, '#fff'].forEach((c, i) => { const b2 = ball(0.06, mat.gloss(c)); b2.position.set(-0.86 + i * 0.2, 0.65, 0.1); f.add(b2); }); f.position.set(0, 0.45, 0.42); c2.add(f); c2.ic = f; [[1.9, C.K], [1.2, C.O]].forEach(([W, c], i) => { const l = slab(W, 0.2, 0.1, 0.1, mat.gloss(c), 0.03); l.position.set(-(1.9 - W) / 2, -1.05 - i * 0.36, 0.24); c2.add(l); }); }
  const cards = [c0, c1, c2]; scene.add(...cards);
  const ringA = torus(4.15, 0.1, mat.chrome()), ringB = torus(3.7, 0.045, mat.glow(C.B, 2.4)); const RG = group(ringA, ringB); RG.position.set(0, -1.2, -3.4); scene.add(RG);
  const price = text3D('3 990 ₸', {size: 2.75, depth: 0.85, bevel: 0.09, front: (st.fm = faceMat('#FF6A00', '#FFB347', 2.0)), side: mat.chrome({color: '#ffd2a6'}), track: -0.035}); const PS = 7.55 / price.width; price.scale.setScalar(PS); price.position.set(0, -4.05, 3.0); scene.add(price);
  const ring = shockRing(C.L), bu = burst(46, 31, [mat.candy(C.O), mat.chrome(), mat.gloss(C.L), mat.gloss('#fff')], 6.5); ring.position.set(0, -3.9, 2); bu.position.copy(ring.position); scene.add(ring, bu); const lamp = new THREE.PointLight('#fff', 0, 14, 1.2); scene.add(lamp);
  const s = {c: [0, 0, 0].map(() => ({p: 0})), rec: 0, ring: 0, b: 0, pz: 0, sw: 0, rs: 0.8};
  const T = type(dom, {lines: ['ЖИ-мен сөйлесуді емес,', '{ЖИ-мен жасауды үйрен.}'], y: 92, size: 84, fit: 920, lh: 1.12}), T2 = type(dom, {lines: ['Практикалық қазақша', 'Claude курсы.'], y: 278, size: 62, w: 700, fit: 900, color: '#fff', lh: 1.12});
  wordsUp(tl, {words: T.words.slice(0, 3)}, 0.08, 0.1); charsSlam(tl, {chars: T.chars.slice(20)}, 0.72, 0.016); rowsSlide(tl, T2, 1.15);
  tl.to(s, {rs: 1, duration: 1, ease: 'back.out(1.6)'}, 0); s.c.forEach((c, i) => tl.to(c, {p: 1, duration: 0.7, ease: 'power3.out'}, 1.6 + i * 0.35));
  price.letters.forEach((l, i) => { const a = 3.62 + i * 0.045; tl.fromTo(l.position, {z: 14, y: 2.5}, {z: 0, y: 0, duration: 0.3, ease: 'power3.in'}, a).fromTo(l.scale, {x: S0, y: S0, z: S0}, {x: 1, y: 1, z: 1, duration: 0.14, ease: 'none'}, a).fromTo(l.rotation, {y: 2.4, x: -0.8}, {y: 0, x: 0, duration: 0.75, ease: 'back.out(1.8)'}, a + 0.02).to(l.scale, {x: 1.1, y: 0.86, duration: 0.07, ease: 'power2.out'}, a + 0.3).to(l.scale, {x: 1, y: 1, duration: 0.6, ease: 'elastic.out(1,.4)'}, a + 0.37); });
  tl.to(s, {rec: 1, duration: 0.6, ease: 'back.out(2)'}, 3.92).to(s, {ring: 1, duration: 0.95, ease: 'none'}, 3.92).to(s, {b: 1, duration: 1.9, ease: 'none'}, 3.92).fromTo(fx, {flash: 0.04, ca: 0.022, shake: 2.6}, {flash: 0, ca: 0, shake: 0, duration: 0.6, ease: 'power2.out', immediateRender: false}, 3.92).to(s, {sw: 1, duration: 1.5, ease: 'sine.inOut'}, 4.5).to(s, {sw: 0, duration: 1.4, ease: 'sine.inOut'}, 6.3);
  textOut(tl, T, 7.98); textOut(tl, T2, 7.98); price.letters.forEach((l, i) => tl.to(l.scale, {x: S0, y: S0, z: S0, duration: 0.28, ease: 'back.in(1.8)'}, 7.95 + i * 0.02)); s.c.forEach((c, i) => tl.to(c, {p: 0, duration: 0.4, ease: 'power3.in'}, 7.95 + (2 - i) * 0.04)); tl.to(s, {rec: 0, rs: 0.8, duration: 0.45, ease: 'power2.in'}, 8.0);
  const pos = [[-2.85, -0.4, -0.7, 0.2], [2.85, -0.4, -0.7, -0.2], [0, -0.05, 0.35, 0]], order = [c0, c2, c1];
  return (t) => {
    order.forEach((c, i) => { const p = s.c[i].p, [x, y, z, r] = pos[i], f = 0.1 * sin(w * 2 * t + i * 2); c.visible = p > 0.004; const r2 = s.rec; c.position.set(lerp(i === 1 ? 9 : i ? 0 : -9, x, p), lerp(i === 2 ? -8 : 2, y + 0.16 * r2, p) + f, lerp(6, z - 0.5 * r2, p)); c.rotation.set((1 - p) * (i === 2 ? 5 : 0.6) - 0.08 * r2, (1 - p) * (i === 1 ? -7 : i ? 0 : 7) + (i === 0 ? 0.24 : i === 1 ? -0.24 : 0) + 0.1 * sin(w * 2 * t + i), r + 0.05 * r2 * Math.sign(r)); c.scale.setScalar(0.88); });
    c0.ic.rotation.y = 0.35 * sin(w * 3 * t); c2.ic.rotation.y = 0.18 * sin(w * 3 * t + 2); m1.pose({aL: 0.5, aR: 2.4, bR: 0.4 + 0.5 * sin(w * 14 * t), hz: 0.12 * sin(w * 4 * t), hy: 0.25 * sin(w * 2 * t), sq: 1 + 0.02 * sin(w * 8 * t), blink: (t % 2.2) > 0.12 ? 1 : 0.1});
    RG.rotation.set(0.35 * sin(w * t), 0.45 * cos(w * t), t * 0.2); RG.scale.setScalar(s.rs); price.rotation.set(-0.1 + 0.02 * sin(w * 2 * t), 0.13 * sin(w * 2 * t + 0.5), 0); price.scale.setScalar(PS * (1 + 0.012 * sin(w * 4 * t)));
    st.fm.uniforms.s.value = lerp(-9, 9, ((t + 0.4) / 1.9) % 1) - 2; lamp.position.set(lerp(-6, 6, s.sw), -3.6, 6); lamp.intensity = 22 * sin(s.sw * PI); ring.set(s.ring, 10); bu.set(s.b); fx.bloom = 0.42; fx.glowY = 0.4; fx.glow = 0.9 + 0.3 * s.rec + 1.2 * Math.max(0, sin(clamp((t - 3.9) / 0.9) * PI)); cam.position.set(0.7 * sin(w * t), 0.2 * sin(w * 2 * t), CAM_Z);
  };
};

/* 7. CTA --------------------------------------------------------------- */
BUILD[7] = async ({st, tl, dom, S}) => {
  const {scene, fx, cam} = st, D = S.dur, w = (2 * PI) / D;
  const tx = await Promise.all([1, 2, 3, 4, 5, 6].map((i) => img(`stills/${i}.jpg`))); const ph = drawTex(8, 10, (x) => { x.fillStyle = '#171717'; x.fillRect(0, 0, 8, 10); }); ph.redraw();
  const pn = tx.map((t, i) => { const p = panel(3.7, 4.62, 0.28, 0.34, t || ph, i % 2 ? mat.chrome() : mat.gloss('#111')); p.gloss.material.opacity = 0.1; scene.add(p); return p; });
  const ft = drawTex(1500, 300, (x, W, H, n, caret) => { x.clearRect(0, 0, W, H); x.font = F(150, 700); x.textBaseline = 'middle'; x.fillStyle = C.K; const q = 'Claude'.slice(0, n); x.fillText(q, 70, 160); if (caret) { x.fillStyle = C.O; x.fillRect(84 + x.measureText(q).width, 76, 12, 158); } });
  const FD = new THREE.Group(), o1 = slab(9.0, 1.85, 0.5, 0.9, mat.gloss('#fff', {roughness: 0.14}), 0.14), o2 = slab(9.18, 2.03, 0.3, 0.98, mat.chrome(), 0.1); o2.position.z = -0.08; const tf = new THREE.Mesh(rrPlane(6.6, 1.32, 0.5), mat.screen(ft, {transparent: true})); tf.position.set(-0.75, 0, 0.257); FD.add(o1, o2, tf); scene.add(FD);
  const cy = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.42, 72), mat.candy(C.O)); cy.rotation.x = PI / 2; cy.castShadow = true; const cr = torus(0.76, 0.075, mat.chrome()); cr.position.z = 0.2; const pl = plane3D(mat.gloss('#fff')); pl.position.set(-0.03, 0, 0.36); const SB = group(cy, cr, pl); FD.add(SB); const sbs = blob(3, 3, 0.45, '#000'); FD.add(sbs);
  const ring = shockRing(C.L), ring2 = shockRing(C.L), bu = burst(40, 41, [mat.gloss('#fff'), mat.gloss('#171717'), mat.chrome(), mat.gloss(C.L)], 5); scene.add(ring, ring2, bu);
  const bb = [[-3.75, 1.9, 2.4, 0, '#fff'], [3.75, 0.7, 2.2, 1, '#fff'], [1.5, -2.35, 2.0, 0, C.L], [3.3, -2.3, 2.2, 1, '#171717']].map(([x, y, z, h, c]) => { const b = bubble(mat.gloss(c), !!h); scene.add(b); b.u = [x, y, z]; return b; });
  const s = {off: 0, back: 0, f: 0, n: 0, fw: 0, pr: 0, ring: 0, r2: 0, b: 0, bb: [0, 0, 0, 0].map(() => ({p: 0}))};
  const T = type(dom, {lines: ['Келесі осындай', 'карусель {сенің}', '{парақшаңда} болсын.'], y: 84, size: 92, fit: 910, hot: C.K}), T2 = type(dom, {lines: ['Пікірге {Claude}', 'деп жаз.'], y: 772, size: 114, fit: 900, hot: C.K, lh: 1.02});
  wordsUp(tl, T, 0.1, 0.11);[0.55, 1.35, 2.15].forEach((a, i) => tl.to(s, {off: i + 1, duration: 0.6, ease: 'power3.inOut'}, a));
  tl.to(s, {back: 1, duration: 0.7, ease: 'power3.inOut'}, 2.65).to(s, {f: 1, duration: 0.75, ease: 'back.out(1.5)'}, 2.7); charsSlam(tl, T2, 2.95, 0.028);
  [3.55, 3.72, 3.89, 4.06, 4.23, 4.40].forEach((a, i) => tl.set(s, {n: i + 1}, a));
  tl.to(s, {fw: 1, duration: 0.42, ease: 'back.out(1.8)'}, 4.75).to(s, {pr: 1, duration: 0.09, ease: 'power3.in'}, 5.17).to(s, {pr: 0, duration: 0.5, ease: 'elastic.out(1,.45)'}, 5.27).to(s, {fw: 0.35, duration: 0.6, ease: 'power2.out'}, 5.4).to(s, {ring: 1, duration: 0.8, ease: 'none'}, 5.25).to(s, {r2: 1, duration: 0.9, ease: 'none'}, 5.36).to(s, {b: 1, duration: 1.6, ease: 'none'}, 5.25).fromTo(fx, {flash: 0.05, shake: 1.6, ca: 0.012}, {flash: 0, shake: 0, ca: 0, duration: 0.45, immediateRender: false}, 5.25);
  s.bb.forEach((b, i) => tl.to(b, {p: 1, duration: 0.75, ease: 'back.out(2.2)'}, 5.35 + i * 0.13)); tl.to(s, {fw: 0.6, duration: 0.5, ease: 'sine.inOut', yoyo: true, repeat: 1}, 6.5);
  textOut(tl, T, 7.98); textOut(tl, T2, 7.93); s.bb.forEach((b) => tl.to(b, {p: 0, duration: 0.28, ease: 'back.in(2)'}, 7.95)); tl.to(s, {f: 0, duration: 0.38, ease: 'power3.in'}, 7.95).to(s, {back: 0, off: 6, duration: 0.55, ease: 'power2.inOut'}, 7.94);
  return (t) => {
    ft.redraw(s.n, t < 3.5 ? (t * 2) % 1 < 0.6 : t < 4.8 || (t * 2) % 1 < 0.55); const k = s.back;
    pn.forEach((p, i) => { let d = ((i - s.off - 1 + 9 + 60) % 6) - 3 + 0.0; const a = d * 0.62, R = 5.7; p.position.set(sin(a) * R * 1.12 * lerp(1, 0.86, k), lerp(-1.15, 1.0, k) + 0.07 * sin(w * 2 * t + i) + 0.0 * d, (cos(a) - 1) * R - lerp(0, 3.2, k)); p.rotation.set(0.02, a * 0.72, -0.02 * d); p.scale.setScalar(lerp(1.12, 0.88, k)); p.visible = Math.abs(d) < 2.6; });
    FD.position.set(0, lerp(-9.5, -4.5, s.f), 1.0); FD.rotation.set(lerp(-1.2, -0.05, s.f) + 0.015 * sin(w * 2 * t), 0.05 * sin(w * 2 * t), 0); FD.scale.setScalar(0.94);
    SB.position.set(3.55, 0.0 + 0.1 * s.fw, 0.42 + 2.1 * s.fw - 1.2 * s.pr); SB.scale.setScalar((0.92 + 0.22 * s.fw) * (1 - 0.13 * s.pr)); SB.rotation.set(-0.16 * s.fw, -0.35 * s.fw * (1 - s.pr), 0); pl.position.x = -0.03; sbs.position.set(3.4 - 0.25 * s.fw, -0.15 - 0.3 * s.fw, 0.262); sbs.material.opacity = 0.35 * clamp(s.fw * 2); ring.position.set(3.35, -4.45, 2.2); ring2.position.copy(ring.position); bu.position.copy(ring.position); ring.set(s.ring, 5); ring2.set(s.r2, 8); bu.set(s.b);
    bb.forEach((b, i) => { const p = s.bb[i].p, [x, y, z] = b.u; b.visible = p > 0.01; b.position.set(lerp(3.3, x, p), lerp(-4.4, y, p) + 0.14 * sin(w * 4 * t + i * 1.5), z); b.rotation.set(0.1 * sin(w * 3 * t), 0.45 * sin(w * 3 * t + i) + (1 - p) * 5, 0.12 * sin(w * 2 * t + i)); b.scale.setScalar(Math.max(S0, 0.82 * p)); });
    fx.bloom = 0.3; fx.glowY = 0.5; cam.position.set(0.4 * sin(w * t), 0, CAM_Z);
  };
};
