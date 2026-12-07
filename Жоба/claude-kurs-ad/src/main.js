import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { W, H, C, clamp, lerp, pr, eo3, eo5, eio3, eoExpo, eiExpo, eioExpo, eoBack, hash, rr, txt, kword, extrude, starburst, icon, glass, mkCanvas, measure, font } from './draw.js';
import { drawScreen, SW, SH } from './screens.js';

await Promise.all([500, 600, 700, 800, 900].map(w => document.fonts.load(`${w} 40px Montserrat`, 'ӘҒҚҢӨҰҮІҺәғқңөұүіһ₸ Claude 0123')));
await document.fonts.ready;
export const DUR = 47.0, FPS = 30;
const CX = 472.5;
// Сцены [начало, конец] — по таймингам озвучки
const SC = [[0, 2.5], [2.5, 3.76], [3.76, 6.8], [6.8, 10.8], [10.8, 13.82], [13.82, 15.36], [15.36, 17.0], [17.0, 19.2], [19.2, 23.2], [23.2, 27.56], [27.56, 33.5], [33.5, 37.2], [37.2, 42.3], [42.3, DUR]];
// Субтитры (правильная орфография; тайминги слов — из распознавания озвучки)
const SUBS = [
  [0.88, [['Үйде', 0], ['отырып', .44]]], [2.42, [['ақша', .88], ['тапқың', 1.3], ['келе', 1.52], ['ме?', 1.9]]],
  [3.72, [['Студентсің', 2.56], ['бе?', 3.18]]], [4.94, [['Әлде', 3.8], ['қосымша', 4.4]]],
  [6.7, [['табыс', 4.94], ['көзін', 5.36], ['іздеп', 5.55], ['жүрсің', 5.78], ['бе?', 6.12]]],
  [8.4, [['Онда', 6.86], ['саған', 7.26], ['жасанды', 7.74]]], [9.68, [['интеллекттің', 8.4], ['мүмкіндіктерін', 8.98]]], [10.64, [['көрсетейін.', 9.68]]],
  [12.54, [['Claude', 10.86], ['арқылы', 11.06], ['өз', 11.54], ['телефоныңмен', 11.86]]], [13.64, [['ерекше', 12.54], ['монтаж,', 13.02]]],
  [15.28, [['анимациялық', 13.88], ['видеолар,', 14.58]]], [17.02, [['субтитрлер,', 15.42], ['эффектілер,', 16.36]]],
  [19.1, [['тіпті', 17.02], ['сайттар', 17.64], ['жасай', 18.16], ['аласың.', 18.5]]],
  [20.76, [['Осы', 19.24], ['дағдыларды', 19.56], ['меңгеріп,', 20.06]]], [22.34, [['өз', 20.76], ['қызметіңді', 21.08], ['клиенттерге', 21.64]]], [23.24, [['ұсына', 22.34], ['аласың.', 22.6]]],
  [24.86, [['Мен', 23.24], ['өзім', 23.62], ['Claude', 24.02], ['арқылы', 24.4]]], [25.82, [['үйде', 24.86], ['отырып', 25.2]]], [27.44, [['500 000', 25.82], ['теңге', 26.24], ['таптым!', 26.74]]],
  [28.9, [['Ал', 27.64], ['осының', 27.8], ['барлығын', 28.2]]], [30.6, [['нөлден', 28.9], ['бастап', 29.34], ['меңгеруге', 29.7], ['арналған', 30.06]]],
  [32.22, [['сабақтарды', 30.6], ['бір', 31.38], ['қазақша', 31.78]]], [33.42, [['курсқа', 32.22], ['жинақтадым.', 32.62]]],
  [35.3, [['Курстың', 33.62], ['бағасы', 34.06], ['небәрі', 34.64]]], [36.94, [['3 990', 35.3], ['теңге!', 36.52]]],
  [38.58, [['Ал', 37.32], ['500 000', 37.52], ['теңгені', 37.94]]], [39.72, [['қалай', 38.58], ['тапқаным', 38.86], ['туралы', 39.3]]],
  [41.18, [['жеке', 39.72], ['гайдымды', 40.36], ['саған', 40.82]]], [42.12, [['сыйлыққа', 41.18], ['беремін.', 41.68]]],
];
const NO_SUB = new Set([0, 1, 6, 13]);

// ---------------- 3D ----------------
const glc = document.getElementById('gl'), ovc = document.getElementById('ov'), ctx = ovc.getContext('2d');
const renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x080808);
const cam = new THREE.PerspectiveCamera(32, W / H, 0.02, 200);
cam.setViewOffset(W, H, W / 2 - CX, 0, W, H); // центр кадра → центр safe zone (x=472.5)
scene.add(cam);

// окружение для отражений: тёмная комната с красными и белыми софтбоксами
{
  const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene();
  es.add(new THREE.Mesh(new THREE.BoxGeometry(30, 30, 30), new THREE.MeshBasicMaterial({ color: 0x030303, side: THREE.BackSide })));
  const panel = (w, h, col, k, p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); es.add(m); };
  panel(2.5, 14, 0xE50914, 6, [-7, 0, 2]); panel(2.5, 14, 0xE50914, 4, [7, 1, -1]); panel(14, 1.2, 0xffffff, 3, [0, 8, 3]);
  panel(5, 0.8, 0xffffff, 2, [3, -2, 9]); panel(6, 9, 0x780B14, 4, [0, 0, -9]); panel(1, 8, 0xffffff, 2.5, [-4, 2, 8]);
  scene.environment = pm.fromScene(es, 0.03).texture;
}
scene.add(new THREE.AmbientLight(0xffffff, 0.06));
const redL = new THREE.PointLight(0xE50914, 14, 12, 2); redL.position.set(-2.2, 1.2, 1.4); scene.add(redL);
const redR = new THREE.PointLight(0xff1020, 10, 12, 2); redR.position.set(2.4, -1.2, -0.6); scene.add(redR);
const key = new THREE.DirectionalLight(0xffffff, 0.7); key.position.set(1, 3, 4); scene.add(key);

// фон: объёмный красный свет + лучи (полноэкранный шейдер)
const bgMat = new THREE.ShaderMaterial({
  uniforms: { uT: { value: 0 }, uInt: { value: 1 }, uDark: { value: 0 }, uC: { value: new THREE.Vector2(0.4375, 0.5) }, uBeam: { value: 1 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.9999,1.0);} `,
  fragmentShader: `varying vec2 vUv; uniform float uT,uInt,uDark,uBeam; uniform vec2 uC;
  void main(){ vec2 p=vUv-uC; p.x*=0.5625; float g=exp(-dot(p,p)*7.0);
    float b=0.0; for(int i=0;i<5;i++){ float fi=float(i); float x=uC.x+0.42*sin(uT*0.23+fi*1.9); float d=abs(vUv.x-x-(vUv.y-0.5)*0.35*sin(fi*2.1+uT*0.1)); b+=smoothstep(0.05,0.0,d)*(0.25+0.75*vUv.y);}
    vec3 red=vec3(0.9,0.035,0.078), bord=vec3(0.47,0.043,0.078);
    vec3 c=vec3(0.006)+bord*g*0.55*uInt+red*b*0.05*uInt*uBeam+red*g*g*0.25*uInt;
    float v=smoothstep(1.1,0.3,length((vUv-0.5)*vec2(1.0,1.5))); c*=mix(0.35,1.0,v); c*=(1.0-uDark)*0.045;
    gl_FragColor=vec4(c,1.0);
    #include <colorspace_fragment>
  }`, depthWrite: false, depthTest: false
});
const bgQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgMat); bgQuad.frustumCulled = false; bgQuad.renderOrder = -10; scene.add(bgQuad);

// частицы
const NP = 1400;
const pGeo = new THREE.BufferGeometry(); { const pos = new Float32Array(NP * 3), sz = new Float32Array(NP), sd = new Float32Array(NP); for (let i = 0; i < NP; i++) { pos[i * 3] = (hash(i) - .5) * 14; pos[i * 3 + 1] = (hash(i + 1e3) - .5) * 16; pos[i * 3 + 2] = -9 + hash(i + 2e3) * 12; sz[i] = 0.4 + Math.pow(hash(i + 3e3), 3) * 3.2; sd[i] = hash(i + 4e3); } pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pGeo.setAttribute('aS', new THREE.BufferAttribute(sz, 1)); pGeo.setAttribute('aD', new THREE.BufferAttribute(sd, 1)); }
const pMat = new THREE.ShaderMaterial({
  uniforms: { uT: { value: 0 }, uOp: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `attribute float aS,aD; uniform float uT; varying float vD; void main(){ vec3 p=position; p.y=mod(p.y+uT*(0.08+aD*0.25)+8.0,16.0)-8.0; p.x+=sin(uT*0.4+aD*30.0)*0.25; vD=aD; vec4 mv=modelViewMatrix*vec4(p,1.0); gl_PointSize=aS*(150.0/-mv.z); gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform float uOp; varying float vD; void main(){ float d=length(gl_PointCoord-0.5); float a=smoothstep(0.5,0.0,d); vec3 c=mix(vec3(1.0,0.06,0.1),vec3(1.0,0.85,0.85),step(0.85,vD)); gl_FragColor=vec4(c*a*uOp*0.25,a*uOp); }`
});
const points = new THREE.Points(pGeo, pMat); points.frustumCulled = false; scene.add(points);

// туннель (внутри смартфона)
const tunnel = new THREE.Group(); cam.add(tunnel);
const tMat = new THREE.ShaderMaterial({
  uniforms: { uT: { value: 0 }, uWarp: { value: 1 }, uOp: { value: 1 } }, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
  vertexShader: `attribute float aE,aL,aZ,aSp; uniform float uT,uWarp; varying float vA; void main(){ vec3 p=position; float z=mod(aZ+uT*aSp*(1.0+uWarp*3.0),40.0)-42.0; z+=aE*aL*(1.0+uWarp*4.0); p.z=z; vA=smoothstep(-42.0,-20.0,z)*smoothstep(0.5,-3.0,z)*(0.4+0.6*aE); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);} `,
  fragmentShader: `uniform float uOp; varying float vA; void main(){ gl_FragColor=vec4(vec3(1.0,0.08,0.12)*vA*uOp*1.6, vA*uOp);} `
});
{
  const N = 700, pos = [], aE = [], aL = [], aZ = [], aSp = [];
  for (let i = 0; i < N; i++) { const a = hash(i * 3.1) * Math.PI * 2, r = 1.3 + hash(i * 7.7) * 3.5, z = hash(i * 1.3) * 40, L = 0.3 + hash(i * 9.1) * 1.6, sp = 4 + hash(i * 5.5) * 6; for (let e = 0; e < 2; e++) { pos.push(Math.cos(a) * r, Math.sin(a) * r, 0); aE.push(e); aL.push(L); aZ.push(z); aSp.push(sp); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aE', new THREE.Float32BufferAttribute(aE, 1)); g.setAttribute('aL', new THREE.Float32BufferAttribute(aL, 1)); g.setAttribute('aZ', new THREE.Float32BufferAttribute(aZ, 1)); g.setAttribute('aSp', new THREE.Float32BufferAttribute(aSp, 1));
  const ls = new THREE.LineSegments(g, tMat); ls.frustumCulled = false; tunnel.add(ls);
  // кольца-интерфейсы
  for (let k = 0; k < 6; k++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(2.2 + k * 0.15, 0.008, 6, 120), new THREE.MeshBasicMaterial({ color: 0xff2030, transparent: true, blending: THREE.AdditiveBlending, depthTest: false })); ring.userData.k = k; tunnel.add(ring); }
}

// ---- смартфон
const PW = 0.76, PH = 1.58, PD = 0.085;
function rrShape(w, h, r) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
function uvFit(g, w, h) { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); uv.needsUpdate = true; return g; }
const phoneRoot = new THREE.Group(); scene.add(phoneRoot);
const phone = new THREE.Group(); phoneRoot.add(phone);
{
  const bev = 0.022;
  const g = new THREE.ExtrudeGeometry(rrShape(PW - bev * 2, PH - bev * 2, 0.1), { depth: PD - bev * 2, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 8, curveSegments: 24 }); g.center();
  phone.add(new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: 0x2b2b30, metalness: 1, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.06 })));
  const glassM = new THREE.Mesh(new THREE.ShapeGeometry(rrShape(PW - 0.02, PH - 0.02, 0.105), 24), new THREE.MeshPhysicalMaterial({ color: 0x020202, roughness: 0.04, metalness: 0.2, clearcoat: 1 }));
  glassM.position.z = PD / 2 + 0.001; phone.add(glassM);
  // задняя камера
  const bump = new THREE.Mesh(new THREE.ExtrudeGeometry(rrShape(0.3, 0.3, 0.07), { depth: 0.015, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 3 }), new THREE.MeshPhysicalMaterial({ color: 0x1c1c20, metalness: 0.9, roughness: 0.3, clearcoat: 1 }));
  bump.rotation.y = Math.PI; bump.position.set(0.17, 0.56, -PD / 2 + 0.001); phone.add(bump);
  const lensM = new THREE.MeshPhysicalMaterial({ color: 0x050505, metalness: 0.5, roughness: 0.05, clearcoat: 1 });
  [[0.1, 0.63], [0.1, 0.49], [0.24, 0.56]].forEach(([x, y]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.056, 0.03, 32), lensM); l.rotation.x = Math.PI / 2; l.position.set(x, y, -PD / 2 - 0.03); phone.add(l); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.008, 8, 32), new THREE.MeshPhysicalMaterial({ color: 0x888890, metalness: 1, roughness: 0.15 })); ring.position.set(x, y, -PD / 2 - 0.045); phone.add(ring); });
  // кнопки
  const btnM = new THREE.MeshPhysicalMaterial({ color: 0x3a3a40, metalness: 1, roughness: 0.25 });
  [[0.25, 0.16], [0.05, 0.16], [0.35, 0.08]].forEach(([y, h], i) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.012, h, 0.03), btnM); b.position.set(i < 2 ? -PW / 2 - 0.004 : PW / 2 + 0.004, i < 2 ? y : 0.2, 0); phone.add(b); });
}
const screenCv = mkCanvas(SW, SH), sctx = screenCv.getContext('2d');
const screenTex = new THREE.CanvasTexture(screenCv); screenTex.colorSpace = THREE.SRGBColorSpace; screenTex.anisotropy = 8;
const SCW = PW - 0.05, SCH = PH - 0.05;
const screenMesh = new THREE.Mesh(uvFit(new THREE.ShapeGeometry(rrShape(SCW, SCH, 0.085), 24), SCW, SCH), new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false, transparent: true }));
screenMesh.position.z = PD / 2 + 0.002; phone.add(screenMesh);
// блик на стекле
const glareMat = new THREE.ShaderMaterial({ uniforms: { uX: { value: -1 }, uOp: { value: 0.35 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
  fragmentShader: `varying vec2 vUv; uniform float uX,uOp; void main(){ float d=(vUv.x+vUv.y*0.5)-uX; float a=exp(-d*d*60.0)*uOp + 0.06*smoothstep(0.4,1.0,vUv.y)*uOp; gl_FragColor=vec4(vec3(a),a);} ` });
const glare = new THREE.Mesh(uvFit(new THREE.ShapeGeometry(rrShape(SCW, SCH, 0.085), 24), SCW, SCH), glareMat); glare.position.z = PD / 2 + 0.003; phone.add(glare);
// аура позади телефона
function radialTex(inner = 'rgba(229,9,20,1)', size = 256) { const cv = mkCanvas(size, size), c = cv.getContext('2d'); const g = c.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); g.addColorStop(0, inner); g.addColorStop(0.35, 'rgba(160,6,16,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, size, size); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }
const aura = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 4.6), new THREE.MeshBasicMaterial({ map: radialTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.12 }));
aura.position.z = -0.6; phoneRoot.add(aura);

// ---- карточки (плоскости с canvas-текстурой)
function card(w, h, draw, ppu = 520) {
  const cv = mkCanvas(Math.round(w * ppu), Math.round(h * ppu)), c = cv.getContext('2d'); draw(c, cv.width, cv.height);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, side: THREE.DoubleSide, depthWrite: false }));
  return m;
}
const iconCard = (name, title, sub) => (c, w, h) => { glass(c, 6, 6, w - 12, h - 12, 40, { lw: 5 }); icon(c, name, h * 0.5, h * 0.5, h * 0.42); if (title) txt(c, title, h * 0.95, sub ? h * 0.4 : h * 0.5, { size: h * 0.2, weight: 800, align: 'left', maxW: w - h * 1.05 }); if (sub) txt(c, sub, h * 0.95, h * 0.66, { size: h * 0.13, weight: 600, align: 'left', color: 'rgba(255,255,255,0.55)', maxW: w - h * 1.05 }); };
const squareCard = (name) => (c, w, h) => { glass(c, 6, 6, w - 12, h - 12, 46, { lw: 5 }); icon(c, name, w / 2, h / 2, w * 0.55); };
const groups = {};
function G(name) { const g = new THREE.Group(); g.visible = false; scene.add(g); groups[name] = g; return g; }
// сцена 2: учёба
const gStud = G('stud');
[['cap', -0.82, 0.55, 0.5, 0.46], ['cal', 0.95, 0.45, 0.4, 0.44], ['note', -0.9, -0.45, 0.3, 0.42], ['book', 0.92, -0.55, 0.6, 0.46]].forEach(([n, x, y, z, s], i) => { const m = card(s, s, squareCard(n)); m.userData = { x, y, z, i }; gStud.add(m); });
// сцена 3: тенге + фриланс
const gInc = G('inc');
const metalRed = new THREE.MeshPhysicalMaterial({ color: 0xE50914, metalness: 0.85, roughness: 0.22, clearcoat: 1, emissive: 0x1a0002 });
const tengeShapes = [[-0.5, 0.36, 1, 0.14], [-0.5, 0.12, 1, 0.14], [-0.075, -0.55, 0.15, 0.67]].map(([x, y, w, h]) => { const s = new THREE.Shape(); s.moveTo(x, y); s.lineTo(x + w, y); s.lineTo(x + w, y + h); s.lineTo(x, y + h); s.closePath(); return s; });
const tenge = new THREE.Mesh(new THREE.ExtrudeGeometry(tengeShapes, { depth: 0.16, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4 }), metalRed); tenge.geometry.center(); gInc.add(tenge);
const incCards = [card(1.0, 0.36, iconCard('chart', 'Табыс көзі', 'Фриланс')), card(0.9, 0.32, iconCard('film', 'Монтаж', 'Жоба')), card(0.9, 0.32, iconCard('globe', 'Сайт', 'Жоба'))];
incCards.forEach(m => gInc.add(m));
// сцена 5: таймлайн из клипов
const gEdit = G('edit');
const clipCards = []; for (let i = 0; i < 14; i++) { const m = card(0.62, 0.36, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, i % 3 === 0 ? '#E50914' : i % 3 === 1 ? '#2c2c31' : '#780B14'); g.addColorStop(1, '#0c0c0e'); rr(c, 4, 4, w - 8, h - 8, 22); c.fillStyle = g; c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,0.25)'; c.stroke(); for (let k = 0; k < 8; k++) { rr(c, 18 + k * (w - 36) / 8, 10, 18, 12, 3); c.fillStyle = 'rgba(0,0,0,0.5)'; c.fill(); rr(c, 18 + k * (w - 36) / 8, h - 22, 18, 12, 3); c.fill(); } icon(c, ['play', 'film', 'spark'][i % 3], w / 2, h / 2, h * 0.38, '#fff'); }); m.userData.i = i; clipCards.push(m); gEdit.add(m); }
// сцена 6: 3D-фигуры
const gAnim = G('anim');
const morphGeo = new THREE.BoxGeometry(1, 1, 1, 18, 18, 18); const boxPos = morphGeo.attributes.position.array.slice(); const sphPos = boxPos.slice(); for (let i = 0; i < sphPos.length; i += 3) { const v = new THREE.Vector3(sphPos[i], sphPos[i + 1], sphPos[i + 2]).normalize().multiplyScalar(0.62); sphPos[i] = v.x; sphPos[i + 1] = v.y; sphPos[i + 2] = v.z; }
const morph = new THREE.Mesh(morphGeo, metalRed); gAnim.add(morph);
const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.28, 0.09, 160, 20), new THREE.MeshPhysicalMaterial({ color: 0x1a1a1e, metalness: 1, roughness: 0.15, clearcoat: 1 })); gAnim.add(knot);
const ico = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 0), new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.3, roughness: 0.1, transmission: 0, clearcoat: 1, emissive: 0x220000 })); gAnim.add(ico);
const icoW = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.4, 0)), new THREE.LineBasicMaterial({ color: 0xff2030 })); gAnim.add(icoW);
const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 24, 80), metalRed); gAnim.add(ring);
// сцена 8: мокапы сайтов
const gSite = G('site');
const siteMock = (variant) => (c, w, h) => {
  rr(c, 6, 6, w - 12, h - 12, 50); c.fillStyle = '#0d0d0f'; c.fill(); c.lineWidth = 8; c.strokeStyle = '#2e2e33'; c.stroke();
  c.save(); rr(c, 14, 14, w - 28, h - 28, 44); c.clip();
  const g = c.createLinearGradient(0, 0, w, h * 0.45); g.addColorStop(0, variant ? '#191919' : '#E50914'); g.addColorStop(1, variant ? '#780B14' : '#2a0307'); c.fillStyle = g; c.fillRect(0, 0, w, h * 0.45);
  txt(c, variant ? 'PORTFOLIO' : 'COFFEE', 50, h * 0.1, { size: w * 0.08, weight: 900, align: 'left' });
  txt(c, variant ? 'Креатив' : 'Жаңа дәм', 50, h * 0.3, { size: w * 0.11, weight: 900, align: 'left' });
  rr(c, 50, h * 0.36, w * 0.4, h * 0.045, 20); c.fillStyle = '#fff'; c.fill();
  for (let i = 0; i < 4; i++) { rr(c, 40 + (i % 2) * (w / 2 - 20), h * 0.5 + Math.floor(i / 2) * h * 0.2, w / 2 - 60, h * 0.17, 24); c.fillStyle = i % 2 ? '#1f1f23' : (variant ? '#3a0a0f' : '#2a2a2f'); c.fill(); }
  rr(c, 40, h * 0.9, w - 80, h * 0.06, 30); c.fillStyle = C.red; c.fill();
  c.restore();
};
const site1 = card(0.62, 1.3, siteMock(0), 400), site2 = card(0.62, 1.3, siteMock(1), 400); gSite.add(site1, site2);
// сцена 9: услуги
const gServ = G('serv');
const servCards = [['film', 'Видеомонтаж'], ['cube', 'Анимация'], ['globe', 'Сайт жасау'], ['pen', 'Контент жасау']].map(([n, s]) => card(0.78, 0.3, iconCard(n, s), 560));
servCards.forEach(m => gServ.add(m));
// сцена 11: уроки
const gCourse = G('course');
const lessonCards = ['Видеомонтаж', 'Анимация', 'Субтитрлер', 'Эффектілер', 'Сайт жасау', 'Клиенттер'].map((s, i) => card(0.5, 0.2, (c, w, h) => { glass(c, 4, 4, w - 8, h - 8, 26, { lw: 4 }); txt(c, String(i + 1).padStart(2, '0'), 26, h / 2, { size: h * 0.3, weight: 900, align: 'left', color: C.red }); txt(c, s, 26 + h * 0.62, h / 2, { size: h * 0.26, weight: 800, align: 'left', maxW: w - h * 0.9 }); }, 620));
lessonCards.forEach(m => gCourse.add(m));
// сцена 12: кольца
const gPrice = G('price');
const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.035, 24, 160), metalRed), ringB = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.01, 12, 160), new THREE.MeshBasicMaterial({ color: 0xff3040 })), ringC = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.012, 12, 160), new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 1, roughness: 0.1 }));
gPrice.add(ringA, ringB, ringC);
// сцена 13: подарок + гайд
const gGift = G('gift');
const giftMat = new THREE.MeshPhysicalMaterial({ color: 0xB00812, metalness: 0.4, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.1 });
const ribMat = new THREE.MeshPhysicalMaterial({ color: 0x111114, metalness: 0.9, roughness: 0.2, clearcoat: 1 });
const box = new THREE.Group(); gGift.add(box);
box.add(new THREE.Mesh(new THREE.BoxGeometry(1, 0.66, 1), giftMat));
box.add(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.67, 1.01), ribMat), new THREE.Mesh(new THREE.BoxGeometry(1.01, 0.67, 0.16), ribMat));
const lidPivot = new THREE.Group(); lidPivot.position.set(0, 0.33, -0.54); box.add(lidPivot);
const lid = new THREE.Group(); lid.position.set(0, 0.08, 0.54); lidPivot.add(lid);
lid.add(new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.16, 1.08), giftMat), new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.165, 1.09), ribMat), new THREE.Mesh(new THREE.BoxGeometry(1.09, 0.165, 0.17), ribMat));
[-1, 1].forEach(s => { const b = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.035, 12, 32), ribMat); b.position.set(s * 0.11, 0.16, 0); b.rotation.set(0, s * 0.6, 0); b.scale.set(1, 0.7, 1); lid.add(b); });
const coverCv = mkCanvas(640, 880); {
  const c = coverCv.getContext('2d'); const g = c.createLinearGradient(0, 0, 640, 880); g.addColorStop(0, '#1a1a1d'); g.addColorStop(0.5, '#0a0a0b'); g.addColorStop(1, '#3a0509'); c.fillStyle = g; c.fillRect(0, 0, 640, 880);
  const rg = c.createRadialGradient(320, 470, 10, 320, 470, 360); rg.addColorStop(0, 'rgba(229,9,20,0.55)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = rg; c.fillRect(0, 0, 640, 880);
  c.fillStyle = C.red; c.fillRect(0, 0, 640, 14); c.fillRect(0, 866, 640, 14);
  txt(c, 'ЖЕКЕ ГАЙД', 320, 90, { size: 30, weight: 800, ls: 8, color: 'rgba(255,255,255,0.7)', maxW: 560 });
  starburst(c, 320, 210, 58, 0, 1, C.red, 20);
  txt(c, 'CLAUDE АРҚЫЛЫ', 320, 360, { size: 56, weight: 900, maxW: 560 });
  txt(c, '500 000 ₸', 320, 490, { size: 110, weight: 900, color: C.red, maxW: 580, glow: 30 });
  txt(c, 'ҚАЛАЙ ТАПТЫМ?', 320, 620, { size: 62, weight: 900, maxW: 560 });
  c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(220, 720, 200, 3);
  txt(c, 'Курсқа сыйлық', 320, 780, { size: 30, weight: 700, color: 'rgba(255,255,255,0.75)' });
}
const coverTex = new THREE.CanvasTexture(coverCv); coverTex.colorSpace = THREE.SRGBColorSpace; coverTex.anisotropy = 8;
const pageMat = new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.8 });
const book = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.1, 0.09), [pageMat, new THREE.MeshPhysicalMaterial({ color: 0x780B14, roughness: 0.4, clearcoat: 1 }), pageMat, pageMat, new THREE.MeshPhysicalMaterial({ map: coverTex, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.08 }), new THREE.MeshStandardMaterial({ color: 0x111111 })]);
gGift.add(book);
const giftAura = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.MeshBasicMaterial({ map: radialTex('rgba(255,60,70,1)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); gGift.add(giftAura);

// пост-обработка: bloom
const composer = new EffectComposer(renderer); composer.setPixelRatio(1); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, cam));
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.5, 0.55, 0.88); composer.addPass(bloom);
composer.addPass(new OutputPass());

// ---------------- хелперы сцены ----------------
const tgt = new THREE.Vector3();
function camAt(x, y, z, tx = 0, ty = 0, tz = 0, fov = 32) { cam.position.set(x, y, z); tgt.set(tx, ty, tz); cam.lookAt(tgt); if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); } }
function phoneAt(x, y, z, rx, ry, rz, s = 1) { phoneRoot.visible = true; phoneRoot.position.set(x, y, z); phone.rotation.set(rx, ry, rz); phone.scale.setScalar(s); aura.scale.setScalar(s); }
const v3 = new THREE.Vector3();
function toScreen(obj, off = [0, 0, 0]) { v3.set(...off); obj.localToWorld(v3); v3.project(cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H]; }
const float = (t, i, a = 0.04) => Math.sin(t * 1.3 + i * 1.7) * a;

// ---------------- оверлей ----------------
const grainCv = mkCanvas(256, 256); { const c = grainCv.getContext('2d'), d = c.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = Math.floor(hash(i * 0.37) * 255); d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } c.putImageData(d, 0, 0); }
const grainPat = ctx.createPattern(grainCv, 'repeat');

function subtitle(c, T) {
  let s = null; for (const it of SUBS) { if (T >= it[1][0][1] - 0.02 && T < it[0] + 0.12) { s = it; } }
  if (!s) return;
  const words = s[1], t0 = words[0][1], p = eoBack(clamp((T - t0) / 0.22), 1.2), out = clamp((T - s[0]) / 0.12);
  const size = 46, gap = 16; font(c, size, 800);
  const ws = words.map(w => measure(c, w[0], size, 800));
  let total = ws.reduce((a, b) => a + b, 0) + gap * (words.length - 1);
  const k = total > 760 ? 760 / total : 1;
  const y = 1452;
  c.save(); c.globalAlpha = clamp(p) * (1 - out); c.translate(CX, y + (1 - p) * 20); c.scale(k * (0.92 + 0.08 * p), k * (0.92 + 0.08 * p));
  rr(c, -total / 2 - 28, -40, total + 56, 80, 22); c.fillStyle = 'rgba(8,8,8,0.72)'; c.fill(); c.strokeStyle = 'rgba(229,9,20,0.35)'; c.lineWidth = 2; c.stroke();
  let x = -total / 2;
  words.forEach((w, i) => {
    const on = T >= w[1] - 0.03, active = on && (i === words.length - 1 || T < words[i + 1][1]);
    if (active) { rr(c, x - 8, -30, ws[i] + 16, 60, 12); c.fillStyle = C.red; c.fill(); }
    txt(c, w[0], x + ws[i] / 2, 2, { size, weight: 800, maxW: 2000, color: on ? '#fff' : 'rgba(255,255,255,0.45)' });
    x += ws[i] + gap;
  });
  c.restore();
}

function flash(c, T) {
  let a = 0; for (let i = 1; i < SC.length; i++) { const d = T - SC[i][0]; if (d > -0.06 && d < 0.22) a = Math.max(a, d < 0 ? (1 + d / 0.06) * 0.25 : Math.pow(1 - d / 0.22, 2) * 0.45); }
  return a;
}
function zoomBlur(c, k) { if (k <= 0.01) return; c.save(); for (let i = 1; i <= 4; i++) { const s = 1 + i * 0.025 * k; c.globalAlpha = 0.16 * k; c.translate(CX, 960); c.scale(s, s); c.translate(-CX, -960); c.drawImage(glc, 0, 0); c.setTransform(1, 0, 0, 1, 0, 0); } c.restore(); }
function rays(c, x, y, R, a, n = 24, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const an = i / n * Math.PI * 2, w = 0.04 + hash(i) * 0.05, L = R * (0.6 + hash(i + 7) * 0.6); const g = c.createLinearGradient(0, 0, Math.cos(an) * L, Math.sin(an) * L); g.addColorStop(0, `rgba(255,40,50,${a})`); g.addColorStop(1, 'rgba(255,0,0,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, L, an - w, an + w); c.closePath(); c.fill(); } c.restore(); }
function sparks(c, x, y, t, t0, n = 40, R = 420) { const p = (t - t0); if (p < 0 || p > 1) return; c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const an = hash(i * 3) * 6.283, sp = 0.4 + hash(i * 5) * 0.6, d = eo3(p) * R * sp, px = x + Math.cos(an) * d, py = y + Math.sin(an) * d + p * p * 120, a = (1 - p) * (0.6 + 0.4 * hash(i)); c.fillStyle = hash(i * 9) > 0.7 ? `rgba(255,230,230,${a})` : `rgba(255,30,45,${a})`; c.beginPath(); c.arc(px, py, 2 + hash(i * 2) * 4, 0, 7); c.fill(); } c.restore(); }
function chip(c, s, x, y, a, o = {}) { if (a <= 0) return; const size = o.size || 32; const w = measure(c, s, size, 800) + 56; c.save(); c.globalAlpha = clamp(a); c.translate(x, y); const sc = 0.85 + 0.15 * eoBack(clamp(a), 1.2); c.scale(sc, sc); glass(c, -w / 2, -34, w, 68, 34, { lw: 2.5 }); if (o.icon) icon(c, o.icon, -w / 2 + 34, 0, 30); txt(c, s, o.icon ? 18 : 0, 2, { size, weight: 800, maxW: 1000 }); c.restore(); }

// ---------------- сцены ----------------
const SCN = [];
// 1. Хук
SCN[0] = { screen: 0, set(t, lt) {
  const k = eoExpo(pr(lt, 0, 1.0));
  phoneAt(0, -0.35, 0, 0.14 - 0.05 * k, lerp(-1.0, -0.3, eo3(pr(lt, 0, 2.5))), 0.05);
  camAt(lerp(-0.6, 0.15, k), lerp(-0.4, 0.05, k), lerp(16, 7.6, k) - lt * 0.35, 0, -0.15, 0);
  bgMat.uniforms.uInt.value = 0.2 + 0.8 * k;
}, ov(c, t, lt) {
  kword(c, 'ҮЙДЕ ОТЫРЫП', CX, 360, t, 0.02, { size: 104, shadow: 30 });
  kword(c, 'АҚША ТАПҚЫҢ', CX, 485, t, 0.88, { size: 104, color: C.red, glow: 45, shadow: 30 });
  kword(c, 'КЕЛЕ МЕ?', CX, 610, t, 1.52, { size: 104, shadow: 30 });
  rays(c, CX, 960, 900, 0.12 * Math.max(0, 1 - lt / 0.6), 30, lt * 0.2);
  sparks(c, CX, 485, t, 0.95, 36, 500);
} };
// 2. Студент
SCN[1] = { screen: 1, set(t, lt) {
  const p = eio3(pr(lt, 0, 1.26));
  phoneAt(0, -0.25, 0, -0.06, lerp(0.75, 0.3, p), -0.04, 0.95);
  camAt(lerp(2.2, 0.8, eo3(pr(lt, 0, 1))), 0.4, 7.2, 0, -0.1, 0);
  gStud.visible = true;
  gStud.children.forEach(m => { const { x, y, z, i } = m.userData; const q = eoBack(pr(lt, 0.05 + i * 0.09, 0.5 + i * 0.09), 1.3); m.position.set(x * (0.3 + 0.7 * q) * 1.0, y - 0.25 + float(t, i), z + (1 - q) * 3); m.rotation.set(float(t, i + 2, 0.15), lerp(1.5, -0.25 * Math.sign(x), q), float(t, i, 0.12)); m.scale.setScalar(Math.max(0.01, q)); });
}, ov(c, t) {
  kword(c, 'СТУДЕНТСІҢ', CX, 360, t, 2.56, { size: 112, shadow: 30 });
  kword(c, 'БЕ?', CX, 490, t, 3.18, { size: 112, color: C.red, glow: 40, shadow: 30 });
} };
// 3. Доп. заработок
SCN[2] = { screen: 2, set(t, lt) {
  const p = eio3(pr(lt, 0, 3.04));
  phoneAt(0, -0.2, 0, 0.18, lerp(-0.5, -0.12, p), 0.06, 0.95);
  camAt(lerp(-1.2, -0.3, p), lerp(-1.8, -0.9, p), lerp(6.6, 7.4, p), 0, 0.05, 0);
  gInc.visible = true;
  const q = eoBack(pr(t, 4.94, 5.5), 1.4);
  tenge.position.set(0.62, 0.72 + float(t, 1, 0.05), 0.7); tenge.rotation.set(0.15, t * 1.6, 0.1); tenge.scale.setScalar(Math.max(0.01, q * 0.42));
  incCards.forEach((m, i) => { const qq = eo5(pr(t, 4.3 + i * 0.25, 4.9 + i * 0.25)); const pos = [[-0.62, 0.1, 0.9], [-0.35, -0.85, 0.6], [0.55, -0.5, 0.8]][i]; m.position.set(pos[0] - (1 - qq) * 2.5 * (i === 2 ? -1 : 1), pos[1] + float(t, i), pos[2]); m.rotation.set(0.1, (i === 2 ? -0.35 : 0.35) + (1 - qq) * 1.2, float(t, i, 0.05)); m.scale.setScalar(Math.max(0.01, qq) * 0.85); });
}, ov(c, t) {
  kword(c, 'ӘЛДЕ', CX, 300, t, 3.8, { size: 54, weight: 800, color: 'rgba(255,255,255,0.75)', ls: 10 });
  kword(c, 'ҚОСЫМША', CX, 395, t, 4.4, { size: 118, shadow: 30 });
  kword(c, 'ТАБЫС', CX, 520, t, 4.94, { size: 130, color: C.red, glow: 45, shadow: 30 });
  sparks(c, CX, 520, t, 5.0, 40, 480);
} };
// 4. ИИ: погружение в экран → туннель → логотип
SCN[3] = { screen: 3, set(t, lt) {
  bgMat.uniforms.uBeam.value = 1.0;
  if (lt < 1.25) {
    const p = eiExpo(pr(lt, 0, 1.25));
    phoneAt(0, -0.1, 0, lerp(0.08, 0, p), lerp(-0.25, 0, eo3(pr(lt, 0, 0.8))), 0, 1);
    camAt(0, lerp(0.2, 0, p), lerp(7.0, 0.3, p), 0, 0, 0);
    tunnel.visible = false;
  } else {
    phoneRoot.visible = false; tunnel.visible = true;
    camAt(Math.sin(lt) * 0.2, Math.cos(lt * 0.7) * 0.15, 6, 0, 0, -10, 40);
    const w = 1 - eo3(pr(lt, 1.25, 2.6));
    tMat.uniforms.uWarp.value = 0.15 + w * 1.4; tMat.uniforms.uOp.value = 1;
    tunnel.children.forEach(r => { if (r.userData.k !== undefined) { const k = r.userData.k; r.position.set(0, 0.25, -6 - k * 1.2 + ((lt * 2 + k) % 2)); r.rotation.z = lt * (0.3 + k * 0.1) * (k % 2 ? 1 : -1); r.material.opacity = 0.25 + 0.5 * eo3(pr(lt, 2.0, 2.6)); } });
  }
}, ov(c, t, lt) {
  if (lt < 1.25) return;
  const lp = pr(t, 8.75, 9.6), cy = 840;
  const g = c.createRadialGradient(CX, cy, 0, CX, cy, 520); g.addColorStop(0, `rgba(229,9,20,${0.35 * lp})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (t > 9.68) rays(c, CX, cy, 1100, 0.22 * (1 - pr(t, 9.68, 10.6)), 36, t * 0.1);
  if (lp > 0) starburst(c, CX, cy, 175 * (0.9 + 0.1 * eoBack(lp)), t * 0.25, lp, '#ff2a33', 60);
  if (lp > 0) starburst(c, CX, cy, 175 * (0.9 + 0.1 * eoBack(lp)), t * 0.25, lp, '#ffd6d8', 0), starburst(c, CX, cy, 150 * (0.9 + 0.1 * eoBack(lp)), t * 0.25, lp, C.red, 0);
  kword(c, 'ЖАСАНДЫ ИНТЕЛЛЕКТ', CX, 330, t, 7.74, { size: 66, weight: 900, ls: 6, color: '#fff', glow: 20 });
  kword(c, 'МҮМКІНДІКТЕРІ', CX, 420, t, 8.98, { size: 60, weight: 900, color: C.red, glow: 30 });
  kword(c, 'Claude', CX, 1130, t, 9.35, { size: 150, weight: 700, glow: 40, ls: -3 });
  sparks(c, CX, cy, t, 9.68, 60, 650);
} };
// 5. Видеомонтаж
SCN[4] = { screen: 4, set(t, lt) {
  const p = eio3(pr(lt, 0, 3.02));
  phoneAt(0, -0.12, 0, -0.1, lerp(0.62, 0.3, p), -0.06, 1);
  camAt(lerp(1.4, 0.4, p), lerp(0.5, 0.1, p), lerp(5.8, 6.9, p), 0, -0.1, 0);
  gEdit.visible = true;
  clipCards.forEach(m => { const i = m.userData.i, row = i % 2, n = Math.floor(i / 2); const sp = row ? -0.7 : 0.9; let x = ((n * 0.7 + lt * sp) % 4.9 + 4.9) % 4.9 - 2.45; const q = eo3(pr(lt, 0.05 + n * 0.04, 0.6 + n * 0.04)); m.position.set(x, row ? 0.95 : -1.02, row ? -1.2 : 0.75 - (1 - q) * 3); m.rotation.set(row ? 0.1 : -0.25, row ? 0.25 : -0.15, 0); m.scale.setScalar(Math.max(0.01, q)); m.material.opacity = row ? 0.6 : 1; });
}, ov(c, t) {
  kword(c, 'Claude арқылы', CX, 300, t, 10.86, { size: 62, weight: 700, out: 12.45, glow: 16 });
  kword(c, 'ӨЗ ТЕЛЕФОНЫҢМЕН', CX, 395, t, 11.54, { size: 84, out: 12.45, shadow: 30 });
  kword(c, 'ВИДЕОМОНТАЖ', CX, 360, t, 12.54, { size: 112, glow: 40, glowColor: C.red, shadow: 20 });
  if (t > 12.54) { const p = pr(t, 12.54, 13.0); c.fillStyle = C.red; c.fillRect(CX - 300 * eo3(p), 440, 600 * eo3(p), 8); }
} };
// 6. Анимация
SCN[5] = { screen: 5, set(t, lt) {
  const p = eio3(pr(lt, 0, 1.54));
  phoneAt(0, -0.85, 0, -1.05, lerp(-0.35, 0.15, p), 0, 1);
  camAt(lerp(-0.8, 0.3, p), lerp(1.6, 1.1, p), lerp(5.6, 6.2, p), 0, 0, 0);
  gAnim.visible = true;
  const e = (d) => eoBack(pr(lt, d, d + 0.45), 1.5);
  const m = 0.5 + 0.5 * Math.sin(lt * 4), arr = morphGeo.attributes.position.array; for (let i = 0; i < arr.length; i++) arr[i] = boxPos[i] + (sphPos[i] - boxPos[i]) * m; morphGeo.attributes.position.needsUpdate = true; morphGeo.computeVertexNormals();
  const q0 = e(0.05); morph.position.set(0, lerp(-0.9, 0.15, q0), 0.2); morph.scale.setScalar(Math.max(.01, q0) * 0.55); morph.rotation.set(lt * 1.2, lt * 1.6, 0);
  const q1 = e(0.2); knot.position.set(-0.55, lerp(-0.8, 0.6, q1), 0.1); knot.scale.setScalar(Math.max(.01, q1)); knot.rotation.set(lt * 2, lt, 0);
  const q2 = e(0.35); ico.position.set(0.72, lerp(-0.8, 0.75, q2), 0); icoW.position.copy(ico.position); ico.scale.setScalar(Math.max(.01, q2) * 0.8); icoW.scale.setScalar(Math.max(.01, q2) * 0.8); ico.rotation.set(lt, lt * 1.4, 0); icoW.rotation.set(-lt * 0.7, lt, 0);
  const q3 = e(0.5); ring.position.set(0.1, lerp(-0.8, 1.15, q3), -0.3); ring.scale.setScalar(Math.max(.01, q3)); ring.rotation.set(lt * 1.5, lt * 0.8, 0);
}, ov(c, t) { kword(c, 'АНИМАЦИЯ', CX, 330, t, 13.88, { size: 124, glow: 40, shadow: 20 }); kword(c, '3D · MOTION · MORPH', CX, 440, t, 14.3, { size: 34, weight: 700, ls: 6, color: C.red }); } };
// 7. Субтитры и эффекты
SCN[6] = { screen: 6, set(t, lt) {
  const p = eio3(pr(lt, 0, 1.64));
  phoneAt(0, -0.05, 0, 0.04, lerp(0.18, -0.1, p), lerp(0.04, -0.02, p), 1);
  camAt(0, 0.0, lerp(5.6, 5.0, p), 0, -0.05, 0);
  glareMat.uniforms.uX.value = lerp(-0.5, 2.0, pr(t, 16.3, 16.9)); glareMat.uniforms.uOp.value = 0.35;
}, ov(c, t) {
  kword(c, 'СУБТИТРЛЕР', CX, 330, t, 15.42, { size: 112, shadow: 40 });
  kword(c, 'ЭФФЕКТІЛЕР', CX, 1440, t, 16.36, { size: 112, color: C.red, glow: 50, shadow: 30 });
  sparks(c, CX, 960, t, 16.36, 70, 650);
  if (t > 16.36) rays(c, CX, 960, 1000, 0.18 * (1 - pr(t, 16.36, 16.9)), 30, 0);
} };
// 8. Сайт
SCN[7] = { screen: 7, set(t, lt) {
  const p = eio3(pr(lt, 0, 2.2));
  phoneAt(0, -0.12, 0.2, 0.05, lerp(-0.45, -0.18, p), 0.03, 1);
  camAt(lerp(-0.9, -0.2, p), 0.25, lerp(6.4, 7.0, p), 0, -0.1, 0);
  gSite.visible = true;
  const q1 = eo5(pr(t, 17.6, 18.2)), q2 = eo5(pr(t, 17.9, 18.5));
  site1.position.set(lerp(-3.5, -1.05, q1), -0.05 + float(t, 1), -1.1); site1.rotation.set(0, 0.55, 0.02); site1.material.opacity = q1 * 0.9;
  site2.position.set(lerp(3.5, 1.05, q2), 0.0 + float(t, 2), -1.2); site2.rotation.set(0, -0.55, -0.02); site2.material.opacity = q2 * 0.9;
}, ov(c, t) { kword(c, 'САЙТ', CX, 330, t, 17.64, { size: 120, shadow: 30 }); kword(c, 'ЖАСАУ', CX, 455, t, 18.16, { size: 120, color: C.red, glow: 45, shadow: 30 }); } };
// 9. Клиенты
SCN[8] = { screen: 8, set(t, lt) {
  const p = eio3(pr(lt, 0, 4));
  phoneAt(0, 0.0, -0.4, 0.06, lerp(-0.3, 0.25, p), 0, 0.92);
  camAt(lerp(0.5, -0.3, p), 0.2, lerp(7.6, 6.9, p), 0, -0.05, 0);
  gServ.visible = true;
  const slots = [[-0.43, 0.02], [0.43, 0.02], [-0.43, -0.36], [0.43, -0.36]];
  servCards.forEach((m, i) => { const q = eo5(pr(t, 19.45 + i * 0.22, 20.25 + i * 0.22)); const a = (1 - q) * 2.6 + i * 1.57; const ox = Math.cos(a) * 2.2 * (1 - q), oz = Math.sin(a) * 1.5 * (1 - q); m.position.set(slots[i][0] + ox, slots[i][1] + float(t, i, 0.02), 0.55 + oz); m.rotation.set(0, (1 - q) * 1.4 + (i % 2 ? -0.12 : 0.12), 0); m.scale.setScalar(0.5 + 0.5 * q); m.material.opacity = clamp(q * 1.5); });
}, ov(c, t) { kword(c, 'ӨЗ ҚЫЗМЕТІҢДІ', CX, 320, t, 20.76, { size: 92, shadow: 30 }); kword(c, 'КЛИЕНТТЕРГЕ ҰСЫН', CX, 430, t, 21.64, { size: 92, color: C.red, glow: 40, shadow: 30 }); } };
// 10. 500 000 ₸
SCN[9] = { screen: 9, set(t, lt) {
  const d = eo3(pr(lt, 0, 0.8));
  bgMat.uniforms.uDark.value = 0.75 * d; pMat.uniforms.uOp.value = 1 - 0.5 * d;
  phoneAt(0, lerp(-0.1, 0.2, d), lerp(0, -4, eo3(pr(lt, 0, 1.4))), 0.1, lt * 0.35, 0, 1);
  camAt(0, 0, lerp(7, 5.6, eio3(pr(lt, 0, 4.36))), 0, 0, -2);
}, ov(c, t, lt) {
  kword(c, 'Мен өзім Claude арқылы', CX, 470, t, 23.24, { size: 54, weight: 700, color: 'rgba(255,255,255,0.9)' });
  kword(c, 'үйде отырып', CX, 545, t, 24.86, { size: 54, weight: 700, color: 'rgba(255,255,255,0.9)' });
  const t0 = 25.82, land = 26.3;
  if (t > t0) {
    const p = pr(t, t0, land); const fr = Math.floor(t * 30);
    let s = '500 000 ₸'.split('').map((ch, i) => (ch >= '0' && ch <= '9' && t < t0 + 0.08 * i + 0.12) ? String(Math.floor(hash(fr * 13 + i) * 10)) : ch).join('');
    const imp = pr(t, land, land + 0.5);
    rays(c, CX, 790, 950, 0.25 * clamp(p) * (1 - 0.6 * imp), 40, t * 0.15);
    const g = c.createRadialGradient(CX, 790, 0, CX, 790, 500); g.addColorStop(0, `rgba(229,9,20,${0.35 * clamp(p)})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    extrude(c, s, CX, 790, { size: 190, maxW: 770, depth: 16, face: 'metal', alpha: clamp(p * 2), scale: 0.8 + 0.2 * eoBack(p, 1.3) + 0.03 * Math.sin(imp * Math.PI), sweep: pr(t, 26.5, 27.3), glow: 50 + 40 * (1 - imp) });
    sparks(c, CX, 790, t, land, 80, 700);
  }
  kword(c, 'Claude арқылы тапқан', CX, 975, t, 26.5, { size: 46, weight: 700 });
  kword(c, 'жеке табысым', CX, 1035, t, 26.6, { size: 46, weight: 800, color: C.red });
  if (t > 26.8) txt(c, '*Автордың жеке нәтижесі. Табысқа кепілдік берілмейді.', CX, 1360, { size: 24, weight: 600, color: 'rgba(255,255,255,0.45)', alpha: pr(t, 26.8, 27.2) });
} };
// 11. Курс
SCN[10] = { screen: 10, set(t, lt) {
  const p = eio3(pr(lt, 0, 5.94));
  bgMat.uniforms.uDark.value = 0.75 * (1 - eo3(pr(lt, 0, 0.6)));
  phoneAt(0, -0.18, 0, 0.05, Math.sin(lt * 0.6) * 0.22, 0, 0.82);
  camAt(lerp(-0.4, 0.4, p), 0.2, lerp(7.6, 7.0, p), 0, -0.12, 0);
  gCourse.visible = true;
  lessonCards.forEach((m, i) => { const q = eoBack(pr(lt, 0.3 + i * 0.5, 0.8 + i * 0.5), 1.3); const side = i % 2 ? 1 : -1, row = Math.floor(i / 2); m.position.set(side * (0.5 + (1 - q) * 1.5), 0.32 - row * 0.32 + float(t, i, 0.02) - 0.1, 0.6); m.rotation.set(0, -side * 0.25 + (1 - q) * side * 1.2, 0); m.scale.setScalar(Math.max(0.01, q)); });
}, ov(c, t) {
  kword(c, 'CLAUDE', CX, 330, t, 27.7, { size: 120, ls: 8, glow: 30, glowColor: 'rgba(255,255,255,0.35)', shadow: 20 });
  const pulse = 1 + 0.05 * Math.sin(Math.PI * pr(t, 31.78, 32.3));
  kword(c, 'ҚАЗАҚША КУРС', CX, 440, t, 27.95, { size: 82 * pulse, color: C.red, glow: 40, shadow: 20 });
  chip(c, 'Нөлден бастап', CX, 1290, eo3(pr(t, 28.9, 29.3)), { icon: 'check', size: 30 });
  chip(c, 'Телефон арқылы', CX - 205, 1368, eo3(pr(t, 29.7, 30.1)), { icon: 'phone', size: 30 });
  chip(c, 'Қазақ тілінде', CX + 215, 1368, eo3(pr(t, 31.78, 32.2)), { icon: 'book', size: 30 });
} };
// 12. Цена
SCN[11] = { screen: 9, set(t, lt) {
  phoneRoot.visible = false; gPrice.visible = true;
  camAt(Math.sin(lt * 0.5) * 0.3, 0, lerp(6.4, 5.6, eio3(pr(lt, 0, 3.7))), 0, 0, 0);
  const imp = pr(t, 35.3, 35.9), cy = (960 - 870) / 1920 * 3.6;
  const q = eoBack(pr(lt, 0, 0.7), 1.2);
  ringA.position.set(0, cy - 0.62, -0.6); ringA.rotation.set(1.42 + Math.sin(lt) * 0.04, 0, lt * 0.5); ringA.scale.setScalar(Math.max(0.01, q) * 0.78 * (1 + 0.08 * Math.sin(imp * Math.PI)));
  ringB.position.set(0, cy - 0.66, -0.8); ringB.rotation.set(1.45, 0.05, -lt * 0.3); ringB.scale.setScalar(Math.max(0.01, q) * 0.78);
  ringC.position.set(0, cy - 0.6, -0.4); ringC.rotation.set(1.45, 0, lt); ringC.scale.setScalar(Math.max(0.01, q));
  bloom.strength = 0.55 + 0.9 * (1 - imp) * (t > 35.3 ? 1 : 0);
}, ov(c, t) {
  kword(c, 'КУРСТЫҢ БАҒАСЫ', CX, 560, t, 33.62, { size: 64, ls: 6 });
  kword(c, 'НЕБӘРІ', CX, 650, t, 34.64, { size: 58, color: C.red, ls: 10, glow: 20 });
  if (t > 34.9) {
    const p = pr(t, 34.9, 35.3), fr = Math.floor(t * 30), imp = pr(t, 35.3, 35.8);
    const s = '3 990 ₸'.split('').map((ch, i) => (ch >= '0' && ch <= '9' && t < 34.98 + 0.07 * i) ? String(Math.floor(hash(fr * 7 + i) * 10)) : ch).join('');
    if (t > 35.3) rays(c, CX, 870, 1000, 0.3 * (1 - imp), 36, t * 0.1);
    extrude(c, s, CX, 870, { size: 240, maxW: 760, depth: 18, face: 'metal', alpha: clamp(p * 2), scale: (0.7 + 0.3 * eoBack(p, 1.2)) * (1 + 0.04 * Math.sin(imp * Math.PI)), sweep: pr(t, 35.6, 36.4), glow: 60 + 80 * (1 - imp) });
    sparks(c, CX, 870, t, 35.3, 90, 700);
  }
} };
// 13. Подарок
SCN[12] = { screen: 9, set(t, lt) {
  phoneRoot.visible = false; gGift.visible = true;
  const p = eio3(pr(lt, 0, 5.1));
  camAt(lerp(0.9, -0.2, p), lerp(1.0, 0.35, p), lerp(6.2, 5.5, p), 0, 0.0, 0);
  const qb = eoBack(pr(lt, 0, 0.5), 1.3); box.position.set(0, -0.95, -0.9); box.scale.setScalar(Math.max(0.01, qb) * 0.62); box.rotation.y = lerp(0.6, 0.25, p);
  const o = eo3(pr(t, 37.9, 38.4)); lidPivot.rotation.x = -o * 2.1; lid.position.y = 0.08 + o * 0.25;
  const r = eo5(pr(t, 38.15, 39.3));
  book.position.set(0, lerp(-0.9, 0.0, r) + float(t, 3, 0.03) * r, lerp(0, 0.55, r)); book.rotation.set(lerp(-0.4, 0.05, r), lerp(-Math.PI * 1.6, -0.18, r) + Math.sin(t * 0.8) * 0.06 * r, lerp(0.2, 0.02, r)); book.scale.setScalar(Math.max(0.01, r) * 0.85);
  giftAura.position.set(0, -0.3, -0.6); giftAura.material.opacity = 0.9 * eo3(pr(t, 38.0, 38.6)); giftAura.scale.setScalar(1 + 0.3 * Math.sin(t * 2));
}, ov(c, t) {
  if (t > 37.95) { const [x, y] = toScreen(box, [0, 0.45, 0]); rays(c, x, y, 900, 0.35 * (1 - pr(t, 38.6, 39.6)), 30, t * 0.2); sparks(c, x, y, t, 38.0, 70, 600); }
  kword(c, 'ГАЙД', CX, 320, t, 40.36, { size: 110, shadow: 30 });
  kword(c, 'СЫЙЛЫҚҚА', CX, 440, t, 41.18, { size: 110, color: C.red, glow: 45, shadow: 30 });
  sparks(c, CX, 440, t, 41.25, 50, 500);
} };
// 14. CTA
SCN[13] = { screen: 9, set(t, lt) {
  phoneRoot.visible = false; gPrice.visible = false;
  bgMat.uniforms.uDark.value = 0.2;
  camAt(0, 0, 6.5, 0, 0, 0);
  const cy = (960 - 660) / 1920 * 3.8;
  ringA.position.set(0, cy, -1); ringA.rotation.set(1.25, 0, lt * 0.3); ringA.scale.setScalar(0.9);
  ringB.position.set(0, cy, -1.2); ringB.rotation.set(1.3, 0, -lt * 0.2); ringB.scale.setScalar(1.05);
  ringC.visible = false;
}, ov(c, t, lt) {
  kword(c, 'CLAUDE', CX, 330, t, 42.35, { size: 112, ls: 8, shadow: 20 });
  kword(c, 'ҚАЗАҚША КУРС', CX, 432, t, 42.5, { size: 74, color: C.red, glow: 30 });
  const pp = pr(t, 42.6, 43.0);
  if (pp > 0) extrude(c, '3 990 ₸', CX, 640, { size: 190, maxW: 700, depth: 14, alpha: clamp(pp * 2), scale: 0.8 + 0.2 * eoBack(pp, 1.2), sweep: (lt % 2.5) / 1.2 - 0.2, glow: 50 });
  chip(c, '+ ГАЙД СЫЙЛЫҚҚА', CX, 800, eo3(pr(t, 42.85, 43.2)), { icon: 'gift', size: 36 });
  const bp = eoBack(pr(t, 43.1, 43.5), 1.3);
  if (bp > 0) {
    const pulse = 1 + 0.035 * Math.sin((t - 43.5) * Math.PI * 2 * 0.9) * (t > 43.5 ? 1 : 0);
    c.save(); c.translate(CX, 1040); c.scale(bp * pulse, bp * pulse); c.globalAlpha = clamp(bp);
    c.shadowColor = C.red; c.shadowBlur = 50 + 30 * Math.sin(t * 5.6);
    const g = c.createLinearGradient(0, -75, 0, 75); g.addColorStop(0, '#ff2a35'); g.addColorStop(1, '#a8060f'); rr(c, -370, -75, 740, 150, 75); c.fillStyle = g; c.fill(); c.shadowBlur = 0;
    rr(c, -364, -69, 728, 70, 64); c.fillStyle = 'rgba(255,255,255,0.12)'; c.fill();
    // блик по кнопке
    c.save(); rr(c, -370, -75, 740, 150, 75); c.clip(); const sx = -600 + ((t * 500) % 1600); const sg = c.createLinearGradient(sx - 80, 0, sx + 80, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.5, 'rgba(255,255,255,0.35)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = sg; c.fillRect(-370, -75, 740, 150); c.restore();
    txt(c, 'КУРСТЫ САТЫП АЛУ', 0, 3, { size: 52, weight: 900, maxW: 640 });
    c.restore();
  }
  kword(c, 'Төмендегі сілтемеге өт', CX, 1200, t, 43.4, { size: 42, weight: 700 });
  if (t > 43.6) for (let i = 0; i < 3; i++) { const ph = ((t - 43.6) * 1.4 - i * 0.22); const a = clamp(Math.sin(ph * Math.PI * 2) * 0.5 + 0.5) * pr(t, 43.6, 44); const y = 1275 + i * 42 + (ph % 1) * 8; c.save(); c.globalAlpha = a; c.strokeStyle = i === 2 ? C.red : '#fff'; c.lineWidth = 9; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(CX - 34, y); c.lineTo(CX, y + 26); c.lineTo(CX + 34, y); c.stroke(); c.restore(); }
  if (t > 43.9) txt(c, 'nesibeli-kurs.claude-kurs.workers.dev', CX, 1470, { size: 28, weight: 600, color: 'rgba(255,255,255,0.6)', alpha: pr(t, 43.9, 44.3) });
} };

// ---------------- кадр ----------------
let lastScene = -1;
export function renderAt(T) {
  let si = SC.findIndex(s => T >= s[0] && T < s[1]); if (si < 0) si = SC.length - 1;
  const lt = T - SC[si][0];
  Object.values(groups).forEach(g => g.visible = false); tunnel.visible = false; phoneRoot.visible = true; ringC.visible = true;
  bgMat.uniforms.uT.value = T; bgMat.uniforms.uInt.value = 1; bgMat.uniforms.uDark.value = 0; bgMat.uniforms.uBeam.value = 1;
  pMat.uniforms.uT.value = T; pMat.uniforms.uOp.value = 1; tMat.uniforms.uT.value = T;
  glareMat.uniforms.uX.value = -0.6 + ((T * 0.45) % 2.6); glareMat.uniforms.uOp.value = 0.12;
  bloom.strength = 0.5; cam.fov !== 32 && (cam.fov = 32, cam.updateProjectionMatrix());
  const S = SCN[si];
  S.set(T, lt);
  // экран
  if (phoneRoot.visible) { sctx.clearRect(0, 0, SW, SH); drawScreen(sctx, S.screen, lt, T); screenTex.needsUpdate = true; }
  // лёгкая тряска на переходах
  const fl = flash(null, T);
  if (fl > 0.05) { cam.position.x += (hash(T * 100) - .5) * 0.04 * fl; cam.position.y += (hash(T * 77) - .5) * 0.04 * fl; }
  composer.render();
  // 2D
  ctx.clearRect(0, 0, W, H);
  zoomBlur(ctx, fl * 2);
  S.ov(ctx, T, lt);
  if (!NO_SUB.has(si)) subtitle(ctx, T);
  if (fl > 0) { const g = ctx.createRadialGradient(CX, 960, 0, CX, 960, 1100); g.addColorStop(0, `rgba(255,235,235,${fl})`); g.addColorStop(1, `rgba(229,9,20,${fl * 0.4})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  // fade-in из темноты
  if (T < 0.25) { ctx.fillStyle = `rgba(0,0,0,${1 - T / 0.25})`; ctx.fillRect(0, 0, W, H); }
  // виньетка + зерно
  const vg = ctx.createRadialGradient(CX, 960, 500, CX, 960, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.8)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.045; ctx.translate(-Math.floor(hash(T * 30) * 256), -Math.floor(hash(T * 31) * 256)); ctx.fillStyle = grainPat; ctx.fillRect(0, 0, W + 256, H + 256); ctx.restore();
  if (window.__safe) { ctx.strokeStyle = 'lime'; ctx.lineWidth = 2; ctx.strokeRect(65, 250, 815, 1270); }
  return si;
}

window.renderAt = renderAt; window.DUR = DUR; window.FPS = FPS;
(async () => {
  const sample = 'ӘҒҚҢӨҰҮІҺәғқңөұүіһ₸ Claude 0123';
  await Promise.all([500, 600, 700, 800, 900].map(w => document.fonts.load(`${w} 40px Montserrat`, sample)));
  await document.fonts.ready;
  const q = new URLSearchParams(location.search); window.__safe = q.has('safe');
  if (q.has('t')) renderAt(parseFloat(q.get('t')));
  window.__ready = true;
})();
