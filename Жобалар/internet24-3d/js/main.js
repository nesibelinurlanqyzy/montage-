import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { TIMELINE, TRANS } from './timeline.js';
import { drawOverlay } from './overlay.js';
import { clamp } from './lib.js';

let loading = 0; { const M = THREE.DefaultLoadingManager; const s0 = M.itemStart.bind(M), e0 = M.itemEnd.bind(M), r0 = M.itemError.bind(M);
  M.itemStart = u => { loading++; s0(u); }; M.itemEnd = u => { loading--; e0(u); }; M.itemError = u => { loading--; console.error('load fail', u); r0(u); }; }
const W = 1080, H = 1920, DPR = window.devicePixelRatio || 1;
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(DPR); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
const pw = Math.round(W * DPR), ph = Math.round(H * DPR);
const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
window.ENV = envTex;

const ov = document.getElementById('ov'); ov.width = pw; ov.height = ph;
const octx = ov.getContext('2d');

const rtOpts = { type: THREE.HalfFloatType, samples: 4 };
const rtA = new THREE.WebGLRenderTarget(pw, ph, rtOpts), rtB = new THREE.WebGLRenderTarget(pw, ph, rtOpts);

const SourceShader = {
  uniforms: { tDiffuse: { value: null }, tA: { value: rtA.texture }, tB: { value: rtB.texture }, k: { value: 0 }, mode: { value: 0 }, time: { value: 0 }, aspect: { value: W / H } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
  fragmentShader: `
  uniform sampler2D tA,tB; uniform float k,mode,time,aspect; varying vec2 vUv;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  vec3 zb(sampler2D t, vec2 uv, float s){ vec3 c=vec3(0.); vec2 d=uv-0.5; for(int i=0;i<12;i++){ float f=1.0-s*float(i)/12.0; c+=texture2D(t,0.5+d*f).rgb;} return c/12.0; }
  void main(){
    vec2 uv=vUv; vec3 col;
    if(k<=0.0){ col=texture2D(tA,uv).rgb; }
    else if(mode<0.5){ // zoom-through
      float e=k*k*(3.0-2.0*k);
      vec2 ua=0.5+(uv-0.5)/(1.0+e*0.9); vec2 ub=0.5+(uv-0.5)*(1.0+(1.0-e)*0.5);
      vec3 a=zb(tA,ua,e*0.35), b=zb(tB,ub,(1.0-e)*0.3);
      col=mix(a,b,smoothstep(0.25,0.75,k)); col+=vec3(0.25,0.7,1.0)*0.5*sin(3.14159*k)*smoothstep(0.2,1.0,length(uv-0.5)*1.6);
    } else if(mode<1.5){ // light flash
      vec3 a=texture2D(tA,uv).rgb, b=texture2D(tB,uv).rgb; float f=sin(3.14159*k);
      col=mix(a,b,smoothstep(0.35,0.65,k))+vec3(1.0,0.95,0.9)*f*f*1.6;
    } else if(mode<2.5){ // glitch
      float band=floor(uv.y*40.0+time*13.0); float o=(h(vec2(band,floor(time*24.0)))-0.5)*0.08*sin(3.14159*k);
      vec2 u2=uv+vec2(o,0.); float sw=step(h(vec2(band,3.0)),k);
      vec3 a=vec3(texture2D(tA,u2+vec2(0.006,0)).r,texture2D(tA,u2).g,texture2D(tA,u2-vec2(0.006,0)).b);
      vec3 b=vec3(texture2D(tB,u2+vec2(0.006,0)).r,texture2D(tB,u2).g,texture2D(tB,u2-vec2(0.006,0)).b);
      col=mix(a,b,sw); col*=1.0-0.25*sin(3.14159*k)*step(0.5,h(vec2(band,9.0)));
    } else { // warm dissolve with light leak
      vec3 a=texture2D(tA,uv).rgb, b=texture2D(tB,uv).rgb; float n=h(floor(uv*vec2(60.0,110.0)));
      float m=smoothstep(0.0,1.0,clamp(k*1.6-0.3+ (uv.x+uv.y)*0.15 - 0.15 + n*0.05,0.0,1.0));
      col=mix(a,b,m)+vec3(1.0,0.55,0.2)*sin(3.14159*k)*0.6*smoothstep(0.3,1.2,uv.x+uv.y*0.4);
    }
    gl_FragColor=vec4(col,1.0);
  }`
};
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, fade: { value: 1 }, vig: { value: 0.9 }, warm: { value: 0 }, flick: { value: 0 }, ca: { value: 0.0015 }, aspect: { value: W / H } },
  vertexShader: SourceShader.vertexShader,
  fragmentShader: `
  uniform sampler2D tDiffuse; uniform float time,fade,vig,warm,flick,ca,aspect; varying vec2 vUv;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){
    vec2 uv=vUv, d=uv-0.5; float r=length(d*vec2(1.0,1.0/aspect*0.56));
    vec3 c; c.r=texture2D(tDiffuse,uv-d*ca*2.0).r; c.g=texture2D(tDiffuse,uv).g; c.b=texture2D(tDiffuse,uv+d*ca*2.0).b;
    // split-tone: cool shadows, warm (optional) highlights
    float l=dot(c,vec3(0.299,0.587,0.114));
    c=mix(c, c*vec3(0.92,0.97,1.08), (1.0-smoothstep(0.0,0.5,l))*0.5);
    c=mix(c, c*vec3(1.12,1.02,0.86), warm*smoothstep(0.2,0.9,l));
    c*=mix(1.0, 1.0-smoothstep(0.25,0.95,length(d*vec2(1.0,0.8))*1.25), vig);
    c*=1.0-flick;
    float g=h(uv*vec2(1080.0,1920.0)+fract(time*7.31))-0.5; c+=g*0.035*(1.0-l*0.6);
    gl_FragColor=vec4(c*fade,1.0);
  }`
};

const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(pw, ph, { type: THREE.HalfFloatType }));
composer.setPixelRatio(1); composer.setSize(pw, ph);
const src = new ShaderPass(SourceShader); composer.addPass(src);
const bloom = new UnrealBloomPass(new THREE.Vector2(pw / 2, ph / 2), 0.9, 0.55, 0.82); composer.addPass(bloom);
const grade = new ShaderPass(GradeShader); composer.addPass(grade);
composer.addPass(new OutputPass());

// scenes
const built = new Map();
async function getScene(def) {
  if (!built.has(def.id)) { const mod = await import(`./scenes/${def.mod}.js`); const s = mod.create(renderer, envTex); built.set(def.id, s); }
  return built.get(def.id);
}
function activeAt(t) { let i = TIMELINE.findIndex(d => t >= d.start && t < d.end); if (i < 0) i = t < 0 ? 0 : TIMELINE.length - 1; return i; }

async function renderScene(def, t, target) {
  const s = await getScene(def);
  const lt = (def.lt ? def.lt(t) : t - def.start);
  const out = s.update(lt, t, def) || {};
  if (def.zoom) { const p = clamp((t - def.start) / (def.end - def.start)); s.camera.fov = s.camera.fov / (1 + def.zoom * p); s.camera.updateProjectionMatrix(); }
  renderer.setRenderTarget(target); renderer.setClearColor(0x050a18, 1); renderer.clear();
  renderer.render(s.scene, s.camera);
  return { ...(s.post || {}), ...out };
}

window.__render = async (t) => {
  const i = activeAt(t); const cur = TIMELINE[i];
  let post = await renderScene(cur, t, rtA);
  let k = 0, mode = 0;
  // transition into next scene
  const nxt = TIMELINE[i + 1];
  const tr = nxt && (nxt.trans || TRANS.default);
  if (nxt && t > nxt.start - tr.dur / 2) {
    k = clamp((t - (nxt.start - tr.dur / 2)) / tr.dur);
    const p2 = await renderScene(nxt, t, rtB); if (k > 0.5) post = p2; mode = tr.mode;
  }
  // transition from previous (second half)
  const prv = TIMELINE[i - 1];
  const tp = cur.trans || TRANS.default;
  if (prv && t < cur.start + tp.dur / 2) {
    k = clamp((t - (cur.start - tp.dur / 2)) / tp.dur); mode = tp.mode;
    await renderScene(prv, t, rtB);
    // rtA holds cur; swap meaning: A=prev, B=cur
    src.uniforms.tA.value = rtB.texture; src.uniforms.tB.value = rtA.texture;
  } else { src.uniforms.tA.value = rtA.texture; src.uniforms.tB.value = rtB.texture; }
  src.uniforms.k.value = k; src.uniforms.mode.value = mode; src.uniforms.time.value = t;
  bloom.strength = post.bloom ?? 0.9; bloom.radius = post.bloomRadius ?? 0.55; bloom.threshold = post.threshold ?? 0.82;
  grade.uniforms.time.value = t; grade.uniforms.warm.value = post.warm ?? 0; grade.uniforms.flick.value = post.flick ?? 0;
  grade.uniforms.vig.value = post.vig ?? 0.9; grade.uniforms.ca.value = post.ca ?? 0.0015;
  grade.uniforms.fade.value = clamp(t / 0.12) * clamp((46.03 - t) / 0.25);
  renderer.toneMappingExposure = post.exposure ?? 1.0;
  renderer.setRenderTarget(null);
  composer.render();
  octx.clearRect(0, 0, pw, ph);
  if (!window.__noov) drawOverlay(octx, t, pw / W);
  return true;
};
window.__prepare = async () => {
  await document.fonts.load('900 40px Mont'); await document.fonts.load('700 40px Mont'); await document.fonts.load('40px Mono');
  for (const d of TIMELINE) if (d.mod) await getScene(d);
  while (loading > 0) await new Promise(r => setTimeout(r, 50));
  return true;
};
window.__ready = true;
