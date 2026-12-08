// The whole 3D film: one continuous world, rendered deterministically for any time t.
import * as THREE from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';
import {TTFLoader} from 'three/examples/jsm/loaders/TTFLoader.js';
import {Font} from 'three/examples/jsm/loaders/FontLoader.js';
import {TextGeometry} from 'three/examples/jsm/geometries/TextGeometry.js';
import {FigureSet} from './rig';
import {dotTexture, glowTexture, holoTexture, HoloKind} from './textures';
import {
  CROWD,
  FINAL_CAM,
  GRAY,
  GRAY_LEN,
  PURPLE,
  PURPLE_LEN,
  S_FORK_PURPLE,
  cameraAt,
  clamp01,
  crowdState,
  easeOutCubic,
  lerp,
  mainState,
  rng,
  sampleCurve,
  smooth,
  smoother,
} from '../timeline';

import {AVE_X} from '../timeline';
const PATH_END = S_FORK_PURPLE + 52;
const PURPLE_HDR = new THREE.Color(0.62, 0.22, 1.0);
const tmpColor = new THREE.Color();

// ---------- geometry helpers ----------
function ribbon(curve: THREE.CatmullRomCurve3, len: number, width: number, segs: number, y: number, sFrom = 0, sTo = len) {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= segs; i++) {
    const s = lerp(sFrom, sTo, i / segs);
    const a = sampleCurve(curve, len, s, -width / 2).pos;
    const b = sampleCurve(curve, len, s, width / 2).pos;
    pos.push(a.x, y, a.z, b.x, y, b.z);
    uv.push(s, 0, s, 1);
    if (i < segs) {
      const k = i * 2;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  // make sure the ribbon faces up
  const n = g.getAttribute('normal');
  if (n.getY(0) < 0) {
    for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
    g.setIndex(idx);
    g.computeVertexNormals();
  }
  return g;
}

function offsetCurve(curve: THREE.CatmullRomCurve3, len: number, lateral: number, sFrom: number, sTo: number, y: number) {
  const pts: THREE.Vector3[] = [];
  const n = 120;
  for (let i = 0; i <= n; i++) {
    const p = sampleCurve(curve, len, lerp(sFrom, sTo, i / n), lateral).pos;
    p.y = y;
    pts.push(p);
  }
  return new THREE.CatmullRomCurve3(pts);
}

function curveSamples(curve: THREE.CatmullRomCurve3, len: number, sMax = len) {
  const out: THREE.Vector2[] = [];
  for (let s = 0; s <= sMax; s += 1) {
    const p = sampleCurve(curve, len, s).pos;
    out.push(new THREE.Vector2(p.x, p.z));
  }
  return out;
}
const distTo = (samples: THREE.Vector2[], x: number, z: number) => {
  let d = Infinity;
  for (const p of samples) d = Math.min(d, Math.hypot(p.x - x, p.y - z));
  return d;
};


// Procedural windows in world space: every building gets windows of the same physical size.
function proceduralWindows(mat: THREE.MeshStandardMaterial, o: {cw: number; ch: number; lit: number; a: THREE.Color; b: THREE.Color; seed: number}) {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uWinA = {value: o.a};
    shader.uniforms.uWinB = {value: o.b};
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWPos; varying vec3 vWNrm;')
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        #ifdef USE_INSTANCING
          vWPos = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
          vWNrm = normalize(mat3(modelMatrix * instanceMatrix) * objectNormal);
        #else
          vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
          vWNrm = normalize(mat3(modelMatrix) * objectNormal);
        #endif`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vWPos; varying vec3 vWNrm; uniform vec3 uWinA; uniform vec3 uWinB;
        float wHash(vec2 p){ return fract(sin(dot(p, vec2(41.31, 289.17)) + ${o.seed.toFixed(1)}) * 43758.5453); }`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `{
          vec3 an = abs(vWNrm);
          float hc = an.x > an.z ? vWPos.z : vWPos.x;
          vec2 g = vec2(hc / ${o.cw.toFixed(2)}, vWPos.y / ${o.ch.toFixed(2)});
          vec2 cell = floor(g);
          vec2 f = fract(g);
          vec2 fw = fwidth(g);
          float aa = clamp(max(fw.x, fw.y) * 1.2, 0.0, 1.0);
          float win = smoothstep(0.16, 0.16 + fw.x, f.x) * smoothstep(0.84, 0.84 - fw.x, f.x)
                    * smoothstep(0.24, 0.24 + fw.y, f.y) * smoothstep(0.76, 0.76 - fw.y, f.y);
          float floorLit = step(0.22, wHash(vec2(cell.y, floor(hc / 9.0))));
          float lit = step(1.0 - ${o.lit.toFixed(2)}, wHash(cell)) * floorLit;
          float bright = 0.35 + 0.65 * wHash(cell + 7.3);
          vec3 wc = mix(uWinA, uWinB, step(0.72, wHash(cell * 1.31 + 2.7)));
          float pattern = mix(win * lit * bright, ${o.lit.toFixed(2)} * 0.45, aa);
          float side = 1.0 - step(0.6, an.y);
          float ground = smoothstep(1.0, 3.5, vWPos.y);
          totalEmissiveRadiance *= wc * pattern * side * ground;
        }`,
      );
  };
}

// ---------- shaders ----------
const skyShader = {
  uniforms: {
    uSunset: {value: 0},
    uTime: {value: 0},
    uSunDir: {value: new THREE.Vector3(0.1, 0.012, -1).normalize()},
  },
  vertexShader: /* glsl */ `
    varying vec3 vDir;
    void main(){
      vDir = normalize(position);
      vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0);
      gl_Position = p.xyww;
    }`,
  fragmentShader: /* glsl */ `
    uniform float uSunset; uniform float uTime; uniform vec3 uSunDir;
    varying vec3 vDir;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
    float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.03; a*=.5;} return v; }
    void main(){
      vec3 d = normalize(vDir);
      float h = d.y;
      // night / void
      vec3 dark = mix(vec3(0.010,0.010,0.014), vec3(0.002,0.002,0.004), smoothstep(0.0,0.6,h));
      // purple sunset
      vec3 top = vec3(0.020,0.012,0.090);
      vec3 mid = vec3(0.180,0.070,0.520);
      vec3 hor = vec3(0.620,0.240,0.520);
      vec3 sun = vec3(1.1,0.5,0.32);
      vec3 sky = mix(hor, mid, smoothstep(0.0,0.16,h));
      sky = mix(sky, top, smoothstep(0.14,0.65,h));
      float sd = max(dot(d, uSunDir), 0.0);
      sky += sun * pow(sd, 160.0) * 0.55 + vec3(0.6,0.26,0.42) * pow(sd, 10.0) * 0.3;
      sky += vec3(1.5,0.85,0.7) * smoothstep(0.9995, 0.9998, sd);
      // clouds
      vec2 cp = d.xz / max(h, 0.06) * 1.3 + vec2(uTime*0.02, 0.0);
      float c = smoothstep(0.48, 0.85, fbm(cp*0.9));
      vec3 cloudCol = mix(vec3(0.22,0.10,0.40), vec3(0.85,0.42,0.62), pow(sd,4.0)+0.25*smoothstep(0.3,0.0,h));
      sky = mix(sky, cloudCol, c * smoothstep(0.02,0.12,h) * (1.0 - smoothstep(0.35,0.7,h)) * 0.75);
      sky = mix(sky, hor*0.9, smoothstep(0.03,-0.02,h));
      gl_FragColor = vec4(mix(dark, sky, uSunset), 1.0);
    }`,
};

function pathMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    fog: true,
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      {uReveal: {value: 0}, uTime: {value: 0}, uStart: {value: S_FORK_PURPLE}, uGlow: {value: 1}, uLen: {value: PATH_END - S_FORK_PURPLE}},
    ]),
    vertexShader: /* glsl */ `
      #include <fog_pars_vertex>
      varying vec2 vUv;
      void main(){
        vUv = uv;
        vec4 mvPosition = modelViewMatrix * vec4(position,1.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      #include <fog_pars_fragment>
      uniform float uReveal; uniform float uTime; uniform float uStart; uniform float uGlow; uniform float uLen;
      varying vec2 vUv;
      void main(){
        float s = vUv.x - uStart;
        float head = uReveal;
        if (s > head || head < 0.05) discard;
        float across = abs(vUv.y - 0.5) * 2.0;
        vec3 base = vec3(0.045, 0.012, 0.10);
        float edge = pow(across, 6.0);
        float center = exp(-across*across*18.0) * 0.35;
        // energy pulses travelling forward
        float pulse = pow(0.5 + 0.5*sin((s - uTime*6.0)*0.55), 24.0) * 0.6;
        vec3 col = base + vec3(0.5,0.16,0.95) * (edge*0.75 + center*0.8 + pulse*0.8*(1.0-across)) * uGlow;
        // bright reveal front
        col += vec3(1.2,0.6,2.2) * exp(-pow((head - s)*1.4, 2.0)) * step(0.01, head) * (1.0 - smoothstep(30.0, 40.0, head));
        float fadeIn = smoothstep(-0.4, 1.2, s + 0.4) * (1.0 - smoothstep(uLen * 0.5, uLen, s));
        col *= mix(1.0, 0.4, smoothstep(0.0, uLen * 0.6, s));
        gl_FragColor = vec4(col, 0.94 * fadeIn);
        #include <fog_fragment>
      }`,
  });
}

const holoVertex = /* glsl */ `
  varying vec2 vUv;
  void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const holoFragment = /* glsl */ `
  uniform sampler2D map; uniform float uAppear; uniform float uTime; uniform float uBoost; uniform float uSeed;
  varying vec2 vUv;
  float hash(float x){ return fract(sin(x*91.17)*4375.5); }
  void main(){
    vec4 tex = texture2D(map, vUv);
    float front = uAppear * 1.25 - 0.1;
    if (vUv.y > front) discard;
    float scan = 0.82 + 0.18 * sin(vUv.y * 520.0 - uTime * 9.0);
    float flick = 0.88 + 0.12 * step(0.5, hash(floor(uTime*24.0) + uSeed));
    float edgeLine = exp(-pow((front - vUv.y) * 40.0, 2.0)) * step(uAppear, 0.999);
    vec3 col = tex.rgb * scan * mix(flick, 1.0, uAppear) * uBoost + vec3(0.9,0.6,1.6) * edgeLine * 2.0;
    gl_FragColor = vec4(col, (tex.a + edgeLine) * min(1.0, uAppear * 3.0));
  }`;

const finalShader = {
  uniforms: {
    tDiffuse: {value: null},
    uTime: {value: 0},
    uFade: {value: 1},
    uGrain: {value: 0.035},
    uVig: {value: 0.42},
  },
  vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uTime; uniform float uFade; uniform float uGrain; uniform float uVig;
    varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
    void main(){
      vec2 d = vUv - 0.5;
      float r2 = dot(d, d);
      float ca = 0.006 * r2;
      vec3 col;
      col.r = texture2D(tDiffuse, vUv + d * ca * 2.0).r;
      col.g = texture2D(tDiffuse, vUv).g;
      col.b = texture2D(tDiffuse, vUv - d * ca * 2.0).b;
      float vig = smoothstep(0.78, 0.18, length(d * vec2(1.25, 0.95)));
      col *= mix(1.0 - uVig, 1.0, vig);
      float n = hash(vUv * vec2(1080.0, 1920.0) + fract(uTime * 7.31) * 113.0) - 0.5;
      col += n * uGrain;
      gl_FragColor = vec4(col * uFade, 1.0);
    }`,
};

// ---------- world ----------
type Holo = {mesh: THREE.Mesh; base: THREE.Vector3; appear: number; seed: number; mat: THREE.ShaderMaterial};

export class World {
  renderer: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  camera: THREE.PerspectiveCamera;
  composer!: EffectComposer;
  bloom!: UnrealBloomPass;
  finalPass!: ShaderPass;
  clampPass!: ShaderPass;

  sky!: THREE.Mesh;
  fog = new THREE.FogExp2(0x000000, 0.03);
  hemi!: THREE.HemisphereLight;
  key!: THREE.DirectionalLight;
  rim!: THREE.DirectionalLight;
  pathLights: THREE.PointLight[] = [];
  faceLight!: THREE.PointLight;

  crowd!: FigureSet;
  crowdMat!: THREE.MeshStandardMaterial;
  hero!: FigureSet;
  heroMat!: THREE.MeshStandardMaterial;

  pathMat!: THREE.ShaderMaterial;
  edgeTubes: THREE.Mesh[] = [];
  grayCity!: THREE.InstancedMesh;
  grayCityMat!: THREE.MeshStandardMaterial;
  purpleCity!: THREE.InstancedMesh;
  purpleCityMat!: THREE.MeshStandardMaterial;
  neonCaps!: THREE.InstancedMesh;
  neonCapMat!: THREE.MeshBasicMaterial;
  holos: Holo[] = [];
  dust!: THREE.Points;
  dustMat!: THREE.PointsMaterial;
  groundMat!: THREE.MeshStandardMaterial;
  roadMat!: THREE.MeshStandardMaterial;
  roadLineMat!: THREE.MeshBasicMaterial;

  title = new THREE.Group();
  letters: {mesh: THREE.Mesh; mat: THREE.MeshPhysicalMaterial; x: number}[] = [];
  titleHalo!: THREE.Sprite;
  titleStreak!: THREE.Sprite;
  titleLight!: THREE.PointLight;

  constructor(private canvas: HTMLCanvasElement, private width: number, private height: number) {
    this.renderer = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(width, height, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1500);
    this.scene.fog = this.fog;
  }

  async init(fontUrl: string) {
    this.buildSky();
    this.buildLights();
    this.buildGround();
    this.buildRoads();
    this.buildCities();
    this.buildFigures();
    this.buildHolograms();
    this.buildDust();
    await this.buildTitle(fontUrl);
    this.buildPost();
    // compile everything once so the first frame is not slow / incomplete
    this.renderer.compile(this.scene, this.camera);
  }

  private buildSky() {
    const geo = new THREE.SphereGeometry(1000, 48, 24);
    const mat = new THREE.ShaderMaterial({...skyShader, side: THREE.BackSide, depthWrite: false, fog: false});
    this.sky = new THREE.Mesh(geo, mat);
    this.sky.frustumCulled = false;
    this.sky.renderOrder = -10;
    this.scene.add(this.sky);
  }

  private buildLights() {
    this.hemi = new THREE.HemisphereLight(0x9aa0b8, 0x050508, 0.5);
    this.scene.add(this.hemi);
    this.key = new THREE.DirectionalLight(0xe8ecff, 2.2);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(2048, 2048);
    const sc = this.key.shadow.camera;
    sc.left = -22;
    sc.right = 22;
    sc.top = 22;
    sc.bottom = -22;
    sc.near = 1;
    sc.far = 90;
    this.key.shadow.bias = -0.0004;
    this.key.shadow.normalBias = 0.03;
    this.key.shadow.radius = 4;
    this.scene.add(this.key, this.key.target);
    this.rim = new THREE.DirectionalLight(0xc8d0ff, 1.4);
    this.scene.add(this.rim, this.rim.target);
    // purple lights along the neon path
    for (const s of [1.5, 6, 11, 17, 24]) {
      const sm = sampleCurve(PURPLE, PURPLE_LEN, S_FORK_PURPLE + s);
      for (const side of [-1, 1]) {
        const l = new THREE.PointLight(0x9b4dff, 0, 9, 2);
        l.position.copy(sm.pos).addScaledVector(sm.right, side * 1.4).setY(0.5);
        (l as any).userData.s = s;
        this.pathLights.push(l);
        this.scene.add(l);
      }
    }
    this.faceLight = new THREE.PointLight(0xb36bff, 0, 7, 2);
    this.scene.add(this.faceLight);
  }

  private buildGround() {
    const mirror = new Reflector(new THREE.PlaneGeometry(900, 900), {
      textureWidth: Math.round(this.width * 0.5),
      textureHeight: Math.round(this.height * 0.5),
      color: 0x8a8a92,
    });
    mirror.rotation.x = -Math.PI / 2;
    mirror.position.y = -0.002;
    mirror.userData.tag = 'mirror';
    this.scene.add(mirror);
    this.groundMat = new THREE.MeshStandardMaterial({color: 0x09090c, roughness: 0.92, metalness: 0.0, transparent: true, opacity: 0.84});
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), this.groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    ground.renderOrder = 1;
    ground.userData.tag = 'ground';
    this.scene.add(ground);
  }

  private buildRoads() {
    this.roadMat = new THREE.MeshStandardMaterial({color: 0x101114, roughness: 0.85, metalness: 0.0, transparent: true, opacity: 0.8});
    const road = new THREE.Mesh(ribbon(GRAY, GRAY_LEN, 8.6, 400, 0.006), this.roadMat);
    road.receiveShadow = true;
    road.renderOrder = 2;
    road.userData.tag = 'road';
    this.scene.add(road);
    this.roadLineMat = new THREE.MeshBasicMaterial({color: new THREE.Color(0.5, 0.5, 0.55), transparent: true, opacity: 0.6});
    for (const lat of [-4.15, 4.15]) {
      const sTo = lat > 0 ? 54 : GRAY_LEN;
      const geo = new THREE.TubeGeometry(offsetCurve(GRAY, GRAY_LEN, lat, 0, sTo, 0.02), 300, 0.025, 6);
      const line = new THREE.Mesh(geo, this.roadLineMat);
      this.scene.add(line);
    }
    // purple path surface
    this.pathMat = pathMaterial();
    const path = new THREE.Mesh(ribbon(PURPLE, PURPLE_LEN, 3.2, 400, 0.014, S_FORK_PURPLE - 0.5, PATH_END), this.pathMat);
    path.renderOrder = 3;
    this.scene.add(path);
    const edgeMat = new THREE.MeshBasicMaterial({color: PURPLE_HDR.clone().multiplyScalar(5.0), toneMapped: false, fog: true, vertexColors: true});
    const edgeLen = PATH_END - S_FORK_PURPLE;
    for (const lat of [-1.6, 1.6]) {
      const geo = new THREE.TubeGeometry(offsetCurve(PURPLE, PURPLE_LEN, lat, S_FORK_PURPLE, PATH_END, 0.04), 600, 0.04, 6);
      // fade the neon out towards the far end so it never piles up at the vanishing point
      const uv = geo.getAttribute('uv');
      const col = new Float32Array(uv.count * 3);
      for (let i = 0; i < uv.count; i++) {
        const u = uv.getX(i);
        const k = (1 - smooth(0.45, 1.0, u)) * (0.35 + 0.65 * (1 - smooth(0.0, 0.5, u)));
        col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = k;
      }
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const tube = new THREE.Mesh(geo, edgeMat);
      tube.userData.total = geo.index!.count;
      tube.userData.len = edgeLen;
      geo.setDrawRange(0, 0);
      this.edgeTubes.push(tube);
      this.scene.add(tube);
    }
  }

  private buildCities() {
    const r = rng(42);
    const gray = curveSamples(GRAY, GRAY_LEN);
    const purple = curveSamples(PURPLE, PURPLE_LEN, 90);
    const dummy = new THREE.Object3D();
    const box = new THREE.BoxGeometry(1, 1, 1);
    box.translate(0, 0.5, 0);

    // dark monochrome city around the gray road
    const grayList: THREE.Matrix4[] = [];
    for (let i = 0; i < 4000 && grayList.length < 190; i++) {
      const x = -60 + r() * 110;
      const z = -75 + r() * 130;
      const w = 6 + r() * 8;
      const d = 6 + r() * 8;
      const half = Math.max(w, d) * 0.55;
      if (distTo(gray, x, z) < 6.2 + half) continue;
      if (distTo(purple, x, z) < 13 + half) continue;
      if (x > -5 && z < -10) continue; // keep the AI world open
      const h = 14 + r() * 48;
      dummy.position.set(x, 0, z);
      dummy.rotation.y = (r() - 0.5) * 0.15;
      dummy.scale.set(w, h, d);
      dummy.updateMatrix();
      grayList.push(dummy.matrix.clone());
    }
    this.grayCityMat = new THREE.MeshStandardMaterial({
      color: 0x1b1c21,
      roughness: 0.7,
      metalness: 0.3,
      emissive: 0xffffff,
      emissiveIntensity: 0.5,
    });
    proceduralWindows(this.grayCityMat, {cw: 1.5, ch: 2.6, lit: 0.42, a: new THREE.Color(1, 0.97, 0.92), b: new THREE.Color(0.75, 0.8, 1), seed: 1});
    this.grayCity = new THREE.InstancedMesh(box, this.grayCityMat, grayList.length);
    grayList.forEach((m, i) => this.grayCity.setMatrixAt(i, m));
    this.grayCity.castShadow = true;
    this.grayCity.receiveShadow = true;
    this.grayCity.userData.tag = 'graycity';
    this.scene.add(this.grayCity);

    // futuristic purple skyline
    const pList: THREE.Matrix4[] = [];
    const caps: THREE.Matrix4[] = [];
    for (let i = 0; i < 6000 && pList.length < 300; i++) {
      const z = -58 - r() * 330;
      const x = AVE_X - 170 + r() * 340;
      const dx = Math.abs(x - AVE_X);
      const avenue = 13 + Math.max(0, -z - 58) * 0.1;
      const w = 8 + r() * 14;
      const d = 8 + r() * 14;
      if (dx < avenue + w * 0.6) continue;
      if (distTo(gray, x, z) < 10 + w * 0.6) continue;
      const tall = Math.min(1, dx / 120);
      const h = 18 + tall * 150 + r() * 45 * (0.4 + tall) + (r() < 0.07 ? 110 : 0);
      dummy.position.set(x, 0, z);
      dummy.rotation.y = (r() - 0.5) * 0.3;
      dummy.scale.set(w, h, d);
      dummy.updateMatrix();
      pList.push(dummy.matrix.clone());
      // neon roof caps and vertical strips
      dummy.position.set(x, h, z);
      dummy.scale.set(w * 1.02, 0.5, d * 1.02);
      dummy.updateMatrix();
      caps.push(dummy.matrix.clone());
      if (r() < 0.5 && dx > 45) {
        dummy.position.set(x + (w / 2) * Math.cos(dummy.rotation.y), 0, z - (w / 2) * Math.sin(dummy.rotation.y));
        dummy.scale.set(0.35, h * (0.5 + r() * 0.5), 0.35);
        dummy.updateMatrix();
        caps.push(dummy.matrix.clone());
      }
    }
    this.purpleCityMat = new THREE.MeshStandardMaterial({
      color: 0x0c0818,
      roughness: 0.62,
      metalness: 0.25,
      emissive: 0xffffff,
      emissiveIntensity: 0,
    });
    proceduralWindows(this.purpleCityMat, {cw: 2.0, ch: 3.0, lit: 0.5, a: new THREE.Color(0.62, 0.3, 1.0), b: new THREE.Color(0.35, 0.55, 1.0), seed: 5});
    this.purpleCity = new THREE.InstancedMesh(box, this.purpleCityMat, pList.length);
    pList.forEach((m, i) => this.purpleCity.setMatrixAt(i, m));
    this.scene.add(this.purpleCity);
    this.neonCapMat = new THREE.MeshBasicMaterial({color: PURPLE_HDR.clone().multiplyScalar(3), toneMapped: false, fog: true});
    this.neonCaps = new THREE.InstancedMesh(box, this.neonCapMat, caps.length);
    caps.forEach((m, i) => this.neonCaps.setMatrixAt(i, m));
    this.neonCaps.userData.tag = 'caps';
    this.scene.add(this.neonCaps);
  }

  private buildFigures() {
    this.crowdMat = new THREE.MeshStandardMaterial({color: 0xe6e6ea, roughness: 0.62, metalness: 0.0});
    this.crowd = new FigureSet(CROWD.length, this.crowdMat, {backpack: true});
    this.scene.add(this.crowd.group);
    this.heroMat = new THREE.MeshStandardMaterial({color: 0xf2f0f4, roughness: 0.5, metalness: 0.0});
    this.hero = new FigureSet(1, this.heroMat, {backpack: true});
    this.scene.add(this.hero.group);
  }

  private buildHolograms() {
    const defs: {s: number; lat: number; y: number; w: number; h: number; kind: HoloKind; t: number}[] = [
      {s: 4.2, lat: -2.3, y: 1.7, w: 1.25, h: 0.8, kind: 'video', t: 11.2},
      {s: 5.4, lat: 2.4, y: 2.3, w: 1.05, h: 0.95, kind: 'image', t: 11.45},
      {s: 6.6, lat: -3.2, y: 3.0, w: 1.5, h: 1.0, kind: 'web', t: 11.7},
      {s: 7.8, lat: 2.6, y: 1.35, w: 1.2, h: 0.72, kind: 'wave', t: 11.95},
      {s: 9.0, lat: 3.6, y: 3.2, w: 1.35, h: 0.9, kind: 'code', t: 12.2},
      {s: 10.2, lat: -2.5, y: 1.25, w: 1.0, h: 0.9, kind: 'chip', t: 12.45},
      {s: 11.6, lat: -4.0, y: 2.6, w: 1.6, h: 1.05, kind: 'image', t: 12.7},
      {s: 13.0, lat: 2.5, y: 2.2, w: 1.3, h: 0.82, kind: 'video', t: 12.95},
      {s: 15.0, lat: -2.8, y: 1.6, w: 1.4, h: 0.85, kind: 'wave', t: 13.2},
      {s: 17.0, lat: 4.2, y: 2.9, w: 1.6, h: 1.0, kind: 'web', t: 13.45},
      {s: 19.5, lat: -4.4, y: 2.4, w: 1.5, h: 1.0, kind: 'code', t: 13.7},
      {s: 21.0, lat: 3.0, y: 1.6, w: 1.2, h: 0.78, kind: 'image', t: 13.95},
      {s: 25.0, lat: -5.0, y: 3.0, w: 1.8, h: 1.1, kind: 'video', t: 14.2},
      {s: 23.0, lat: 3.6, y: 2.6, w: 2.4, h: 3.4, kind: 'gate', t: 13.3},
    ];
    defs.forEach((d, i) => {
      const sm = sampleCurve(PURPLE, PURPLE_LEN, S_FORK_PURPLE + d.s, d.lat);
      const side = Math.sign(d.lat);
      const n = sm.dir.clone().multiplyScalar(-0.78).addScaledVector(sm.right, -side * 0.62).normalize();
      const mat = new THREE.ShaderMaterial({
        uniforms: {map: {value: holoTexture(d.kind, d.w / d.h, 100 + i)}, uAppear: {value: 0}, uTime: {value: 0}, uBoost: {value: 1.6}, uSeed: {value: i * 3.7}},
        vertexShader: holoVertex,
        fragmentShader: holoFragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(d.w, d.h), mat);
      mesh.position.copy(sm.pos).setY(d.y);
      mesh.rotation.y = Math.atan2(n.x, n.z);
      mesh.renderOrder = 5;
      this.scene.add(mesh);
      this.holos.push({mesh, base: mesh.position.clone(), appear: d.t, seed: i, mat});
    });
  }

  private buildDust() {
    const r = rng(5);
    const n = 2600;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = -30 + r() * 60;
      pos[i * 3 + 1] = r() * 9;
      pos[i * 3 + 2] = 25 - r() * 70;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.dustMat = new THREE.PointsMaterial({
      size: 0.06,
      map: dotTexture(),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: 0xffffff,
      opacity: 0.5,
    });
    this.dust = new THREE.Points(g, this.dustMat);
    this.dust.frustumCulled = false;
    this.dust.userData.tag = 'dust';
    this.scene.add(this.dust);
  }

  private async buildTitle(fontUrl: string) {
    const json = await new Promise<any>((res, rej) => new TTFLoader().load(fontUrl, res, undefined, rej));
    const font = new Font(json);
    // metallic environment: studio strips in white / lavender / violet
    const envScene = new THREE.Scene();
    const envSphere = new THREE.Mesh(
      new THREE.SphereGeometry(10, 64, 32),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
        fragmentShader: `varying vec3 vP; void main(){
          float h = vP.y;
          vec3 c = mix(vec3(0.02,0.0,0.06), vec3(0.35,0.12,0.9), smoothstep(-0.4,0.05,h));
          c = mix(c, vec3(1.0,0.9,1.25), smoothstep(0.25,0.5,h) * (1.0 - smoothstep(0.62,0.8,h)));
          c = mix(c, vec3(0.08,0.03,0.2), smoothstep(0.75,1.0,h));
          c += vec3(0.7,0.55,0.8) * smoothstep(0.96,1.0, abs(vP.x)) * step(-0.2,h);
          c += vec3(1.0,0.5,0.8) * exp(-pow((h+0.02)*14.0,2.0));
          gl_FragColor = vec4(c,1.0);
        }`,
      }),
    );
    envScene.add(envSphere);
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const env = pmrem.fromScene(envScene, 0.02).texture;

    const size = 1;
    const scale = size / font.data.resolution;
    const text = 'AI CREATOR';
    let x = 0;
    const tmp: {ch: string; x: number}[] = [];
    for (const ch of text) {
      const glyph = (font.data as any).glyphs[ch] || (font.data as any).glyphs['?'];
      tmp.push({ch, x});
      x += glyph.ha * scale + 0.04;
    }
    const total = x - 0.04;
    for (const {ch, x: lx} of tmp) {
      if (ch === ' ') continue;
      const geo = new TextGeometry(ch, {
        font,
        size,
        depth: 0.26,
        curveSegments: 8,
        bevelEnabled: true,
        bevelThickness: 0.035,
        bevelSize: 0.022,
        bevelSegments: 4,
      });
      geo.computeBoundingBox();
      geo.translate(0, -0.36, -0.13);
      const mat = new THREE.MeshPhysicalMaterial({
        color: 0xe9e4ff,
        metalness: 1,
        roughness: 0.2,
        envMap: env,
        envMapIntensity: 1.9,
        clearcoat: 0.7,
        clearcoatRoughness: 0.15,
        emissive: new THREE.Color(0.42, 0.18, 1.0),
        emissiveIntensity: 0,
        transparent: true,
        opacity: 0,
        fog: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      const holder = new THREE.Group();
      holder.position.x = lx - total / 2;
      holder.add(mesh);
      this.title.add(holder);
      this.letters.push({mesh, mat, x: lx - total / 2});
    }
    this.titleHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({map: glowTexture(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0, fog: false}),
    );
    this.titleHalo.scale.set(total * 1.5, 4.5, 1);
    this.titleHalo.position.z = -0.6;
    this.titleHalo.userData.tag = 'halo';
    this.letters.forEach((L) => (L.mesh.userData.tag = 'title'));
    this.title.add(this.titleHalo);
    this.titleStreak = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture('rgba(235,215,255,1)', 'rgba(120,60,255,0)'),
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
        opacity: 0,
        fog: false,
      }),
    );
    this.titleStreak.scale.set(total * 2.4, 0.16, 1);
    this.titleStreak.position.z = 0.4;
    this.title.add(this.titleStreak);
    this.titleLight = new THREE.PointLight(0xd8b8ff, 0, 14, 1.5);
    this.title.add(this.titleLight);

    // place the title in the sky of the final shot, facing the camera
    const C = FINAL_CAM.pos;
    const f = FINAL_CAM.look.clone().sub(C).normalize();
    const right = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize();
    const up = new THREE.Vector3().crossVectors(right, f).normalize();
    const D = 22;
    const halfH = D * Math.tan(THREE.MathUtils.degToRad(25));
    const halfW = halfH * (this.width / this.height);
    const fit = (halfW * 2 * 0.82) / total;
    this.title.scale.setScalar(fit);
    this.title.position.copy(C).addScaledVector(f, D).addScaledVector(up, halfH * 0.5);
    this.title.lookAt(this.title.position.clone().sub(f));
    this.title.visible = false;
    this.scene.add(this.title);
  }

  private buildPost() {
    const rt = new THREE.WebGLRenderTarget(this.width, this.height, {type: THREE.HalfFloatType, samples: 4});
    this.composer = new EffectComposer(this.renderer, rt);
    this.composer.setPixelRatio(1);
    this.composer.setSize(this.width, this.height);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    // guard: remove NaN / extreme HDR pixels before bloom (they would explode into large blobs)
    this.clampPass = new ShaderPass({
        uniforms: {tDiffuse: {value: null}, uHot: {value: 0}},
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
        fragmentShader: `uniform sampler2D tDiffuse; uniform float uHot; varying vec2 vUv;
          void main(){ vec4 c = texture2D(tDiffuse, vUv);
            if (!(c.r == c.r) || !(c.g == c.g) || !(c.b == c.b)) c = vec4(0.0);
            c.rgb = clamp(c.rgb, 0.0, 6.0);
            if (uHot > 0.5) { float l = dot(c.rgb, vec3(0.2126,0.7152,0.0722)); c.rgb = l > 1.0 ? vec3(min(l,12.0)/12.0*50.0, 0.0, 0.0) : vec3(l*0.1); }
            gl_FragColor = vec4(c.rgb, 1.0); }`,
      });
    this.composer.addPass(this.clampPass);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(this.width / 2, this.height / 2), 0.85, 0.6, 0.92);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.finalPass = new ShaderPass(finalShader);
    this.composer.addPass(this.finalPass);
  }

  // ======================= per-frame =======================
  debug = '';
  render(t: number) {
    const hero = mainState(t);

    // ---- phases ----
    const pathReveal = smoother(4.2, 7.4, t); // purple path grows
    const crowdFade = smooth(8.6, 12.0, t);
    const aiWorld = smooth(10.5, 14.5, t);
    const finale = smooth(15.6, 18.6, t);

    // ---- camera ----
    const cam = cameraAt(t);
    this.camera.position.copy(cam.pos);
    this.camera.lookAt(cam.look);
    this.camera.updateMatrixWorld();

    // ---- atmosphere ----
    (this.sky.material as THREE.ShaderMaterial).uniforms.uSunset.value = smooth(13.2, 18.4, t);
    (this.sky.material as THREE.ShaderMaterial).uniforms.uTime.value = t;
    this.fog.density = lerp(lerp(0.021, 0.017, aiWorld), 0.0042, finale);
    this.fog.color.setRGB(0, 0, 0).lerp(tmpColor.setRGB(0.02, 0.008, 0.05), aiWorld).lerp(tmpColor.setRGB(0.11, 0.045, 0.2), finale);
    this.hemi.color.setRGB(0.6, 0.63, 0.72).lerp(tmpColor.setRGB(0.55, 0.42, 0.95), aiWorld);
    this.hemi.intensity = lerp(0.55, 0.75, aiWorld);
    this.key.intensity = lerp(2.3, 1.4, aiWorld) + finale * 0.5;
    this.key.color.setRGB(0.92, 0.94, 1.0).lerp(tmpColor.setRGB(1.0, 0.78, 0.9), finale);
    this.key.target.position.copy(hero.pos);
    this.key.position.copy(hero.pos).add(new THREE.Vector3(-9, 22, 12));
    this.rim.target.position.copy(hero.pos);
    this.rim.position.copy(hero.pos).add(new THREE.Vector3(3, 8, -20));
    this.rim.color.setRGB(0.8, 0.83, 1.0).lerp(tmpColor.setRGB(0.85, 0.45, 1.0), aiWorld);
    this.rim.intensity = lerp(1.6, 1.9, aiWorld);

    // ---- roads ----
    const revealLen = pathReveal * 40 + Math.max(0, t - 7.4) * 6;
    this.pathMat.uniforms.uReveal.value = revealLen;
    this.pathMat.uniforms.uTime.value = t;
    this.pathMat.uniforms.uGlow.value = 0.8 + 0.4 * aiWorld;
    for (const tube of this.edgeTubes) {
      const frac = clamp01(revealLen / tube.userData.len);
      const per = 6 * 6; // radialSegments * 6 indices per tubular segment
      tube.geometry.setDrawRange(0, Math.floor((frac * tube.userData.total) / per) * per);
    }
    for (const l of this.pathLights) {
      const s = l.userData.s;
      l.intensity = 3.2 * smooth(s - 1, s + 3, revealLen) * (1 + 0.3 * aiWorld);
    }
    this.roadMat.color.setRGB(0.03, 0.03, 0.034).multiplyScalar(1 - 0.6 * crowdFade);
    this.roadLineMat.opacity = 0.6 * (1 - crowdFade * 0.85);

    // ---- cities ----
    this.grayCityMat.emissiveIntensity = lerp(1.1, 0.25, crowdFade);
    this.grayCityMat.emissive.setRGB(1, 1, 1).lerp(tmpColor.setRGB(0.7, 0.4, 1.0), finale);
    this.grayCityMat.emissiveIntensity += finale * 0.5;
    this.purpleCityMat.emissiveIntensity = 2.2 * smooth(9.5, 14, t) + 0.8 * finale;
    this.neonCapMat.color.copy(PURPLE_HDR).multiplyScalar(2.2 * smooth(10, 14.5, t) + 0.4 * finale);

    // ---- figures ----
    for (let i = 0; i < CROWD.length; i++) {
      const w = CROWD[i];
      this.crowd.setPose(i, t > 12.4 ? null : crowdState(w, t), w.scale, w.pack);
    }
    this.crowd.commit();
    const g = lerp(0.88, 0.02, crowdFade);
    this.crowdMat.color.setRGB(g, g, g * 1.03);
    this.hero.setPose(0, hero, 1.0, true);
    this.hero.commit();
    this.faceLight.position.copy(hero.pos).addScaledVector(hero.dir, 1.3).addScaledVector(hero.right, 0.6).setY(1.7);
    this.faceLight.intensity = 1.4 * smooth(4.8, 7, t) * (1 - 0.3 * finale);

    // ---- holograms ----
    for (const h of this.holos) {
      const a = smooth(h.appear, h.appear + 0.8, t);
      h.mat.uniforms.uAppear.value = a;
      h.mat.uniforms.uTime.value = t;
      h.mat.uniforms.uBoost.value = 1.5 * (1 - 0.35 * finale);
      h.mesh.visible = a > 0.001;
      h.mesh.position.copy(h.base);
      h.mesh.position.y += 0.07 * Math.sin(t * 1.4 + h.seed * 1.7);
    }

    // ---- dust ----
    this.dust.position.set(0.15 * t, 0.05 * Math.sin(t * 0.5), -0.3 * t);
    this.dustMat.color.setRGB(0.8, 0.82, 0.9).lerp(tmpColor.setRGB(0.75, 0.45, 1.0), aiWorld);
    this.dustMat.opacity = 0.45 + 0.25 * aiWorld;

    // ---- title ----
    this.updateTitle(t);

    // ---- post ----
    const flash = Math.exp(-Math.pow((t - 16.15) * 4.5, 2));
    this.bloom.strength = 0.72 + 0.18 * aiWorld + 0.8 * flash;
    this.bloom.threshold = 1.0;
    this.renderer.toneMappingExposure = 1.0 + 0.25 * flash;
    this.finalPass.uniforms.uTime.value = t;
    this.finalPass.uniforms.uFade.value = smooth(0, 0.7, t);
    if (this.debug.includes('nobloom')) this.bloom.strength = 0;
    if (this.debug.includes('hot')) { this.clampPass.uniforms.uHot.value = 1; this.bloom.strength = 0; }
    if (this.debug) this.scene.traverse((o: any) => { if (o.userData.tag && this.debug.includes(o.userData.tag)) o.visible = false; });
    this.composer.render();
  }

  private updateTitle(t: number) {
    const t0 = 16.3;
    this.title.visible = t > t0;
    if (!this.title.visible) return;
    const n = this.letters.length;
    this.letters.forEach((L, i) => {
      const p = easeOutCubic((t - (t0 + i * 0.07)) / 1.3);
      L.mesh.position.set(0, lerp(-0.9, 0, p), lerp(-1.8, 0, p));
      L.mesh.rotation.set(lerp(1.1, 0, p), lerp(0.35, 0, p), 0);
      L.mat.opacity = clamp01(p * 1.6);
      // glowing sweep passing across the letters
      const sweepX = lerp(-6, 6, clamp01((t - 17.2) / 1.4));
      const local = Math.exp(-Math.pow((L.x - sweepX) * 0.9, 2));
      L.mat.emissiveIntensity = 0.1 + 0.9 * local * smooth(17.1, 17.3, t) + 0.25 * Math.exp(-Math.pow((t - (t0 + 0.5 + i * 0.07)) * 3, 2));
    });
    const appear = smooth(t0, t0 + 1.5, t);
    (this.titleHalo.material as THREE.SpriteMaterial).opacity = 0.14 * appear;
    const sweepP = clamp01((t - 17.0) / 1.5);
    (this.titleStreak.material as THREE.SpriteMaterial).opacity = Math.sin(Math.PI * sweepP) * 0.6;
    this.titleStreak.position.x = lerp(-4, 4, sweepP);
    this.titleLight.position.set(lerp(-6, 6, clamp01((t - 17.0) / 1.6)), 0.4, 2.2);
    this.titleLight.intensity = 0;
    void n;
  }

  dispose() {
    this.renderer.dispose();
  }
}
