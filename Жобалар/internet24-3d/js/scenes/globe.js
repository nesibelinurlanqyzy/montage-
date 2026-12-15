import * as THREE from 'three';
import { rng, clamp, range, smooth, easeOut, easeInOut, lerp, PAL, sprite } from '../lib.js';

const CITIES = [[43.24, 76.95], [51.17, 71.43], [55.75, 37.62], [51.5, -0.12], [40.71, -74.0], [35.68, 139.69], [39.9, 116.4], [25.2, 55.27], [28.61, 77.2], [1.35, 103.8], [48.85, 2.35], [52.52, 13.4], [41.0, 28.97], [37.56, 126.97], [31.23, 121.47], [19.43, -99.13], [-23.55, -46.63], [34.05, -118.24], [41.88, -87.63], [30.04, 31.23], [-33.87, 151.2], [6.52, 3.37], [-26.2, 28.04], [59.33, 18.06], [55.0, 82.9], [47.1, 51.9], [42.9, 71.4], [40.4, -3.7], [45.46, 9.19], [13.75, 100.5]];
function ll(lat, lon, r) { const p = (90 - lat) * Math.PI / 180, th = (lon + 180) * Math.PI / 180; return new THREE.Vector3(-r * Math.sin(p) * Math.cos(th), r * Math.cos(p), r * Math.sin(p) * Math.sin(th)); }

export function create(renderer, env, opt = {}) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x030716);
  const camera = new THREE.PerspectiveCamera(30, 1080 / 1920, 0.1, 500); camera.userData.fov0 = 30;
  const L = new THREE.TextureLoader(); const tx = n => { const t = L.load(n); t.anisotropy = 8; return t; };
  const day = tx('earth_atmos_2048.jpg'); day.colorSpace = THREE.SRGBColorSpace;
  const lights = tx('earth_lights_2048.png'); lights.colorSpace = THREE.SRGBColorSpace;
  const norm = tx('earth_normal_2048.jpg'), spec = tx('earth_specular_2048.jpg');
  const clouds = tx('earth_clouds_1024.png'); clouds.colorSpace = THREE.SRGBColorSpace;

  // stars
  const R = rng(7); const N = 5000; const pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const v = new THREE.Vector3(R() - .5, R() - .5, R() - .5).normalize().multiplyScalar(120 + R() * 80); pos.set([v.x, v.y, v.z], i * 3); const c = 0.5 + R() * 0.9; const b = R() < 0.2; col.set([c * (b ? 0.8 : 1), c * 0.9, c * (b ? 1.3 : 1)], i * 3); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); sg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ size: 0.35, vertexColors: true, sizeAttenuation: true, transparent: true, opacity: 0.9, toneMapped: false })));
  // nebula glow
  const neb = sprite(0x1a3a8a, 160, 0.6); neb.position.set(-30, 20, -110); scene.add(neb);
  const neb2 = sprite(0x3a1a6a, 120, 0.35); neb2.position.set(40, -30, -120); scene.add(neb2);

  const earth = new THREE.Group(); scene.add(earth);
  const emat = new THREE.MeshStandardMaterial({ map: day, normalMap: norm, normalScale: new THREE.Vector2(0.8, 0.8), roughness: 0.92, metalness: 0.1, emissiveMap: lights, emissive: new THREE.Color(1.0, 0.78, 0.45), emissiveIntensity: 2.4 });
  emat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= vec3(0.55,0.7,1.0);'); };
  const globe = new THREE.Mesh(new THREE.SphereGeometry(5, 128, 96), emat); earth.add(globe);
  const cl = new THREE.Mesh(new THREE.SphereGeometry(5.06, 96, 64), new THREE.MeshStandardMaterial({ map: clouds, transparent: true, opacity: 0.35, depthWrite: false, roughness: 1 })); earth.add(cl);
  // atmosphere fresnel
  const atm = new THREE.Mesh(new THREE.SphereGeometry(5.35, 96, 64), new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { c: { value: new THREE.Color(0.25, 0.75, 1.6) }, k: { value: 1 } },
    vertexShader: 'varying vec3 n; varying vec3 v; void main(){ n=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); v=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 c; uniform float k; varying vec3 n; varying vec3 v; void main(){ float f=pow(clamp(1.0-abs(dot(n,v))*1.0,0.,1.),1.8); float rim=smoothstep(0.0,0.6,1.0-abs(dot(n,v))); gl_FragColor=vec4(c*k, pow(1.0-abs(dot(n,v)),6.0)*1.4); }',
  })); earth.add(atm);
  const atm2 = new THREE.Mesh(new THREE.SphereGeometry(5.02, 96, 64), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(0.2, 0.6, 1.4) }, k: { value: 1 } },
    vertexShader: 'varying vec3 n; varying vec3 v; void main(){ n=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); v=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 c; uniform float k; varying vec3 n; varying vec3 v; void main(){ float f=pow(1.0-max(dot(n,v),0.0),3.0); gl_FragColor=vec4(c*k,f*0.9); }',
  })); earth.add(atm2);

  // network arcs
  const nodes = CITIES.map(([a, b]) => ll(a, b, 5.02));
  const arcMat = () => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { time: { value: 0 }, on: { value: 1 }, red: { value: 0 }, off: { value: 0 }, seed: { value: Math.random() } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float time,on,red,seed; varying vec2 vUv;
      void main(){ float x=vUv.x; float p=fract(x*1.5-time*0.55+seed); float pulse=smoothstep(0.93,1.0,p)*smoothstep(1.0,0.985,p)*1.0;
        float edge=smoothstep(0.0,0.05,x)*smoothstep(1.0,0.95,x);
        vec3 c=mix(vec3(0.2,0.9,1.4),vec3(1.6,0.15,0.2),red);
        float a=(0.5+pulse*1.5)*edge*on; gl_FragColor=vec4(c*(0.8+pulse*1.6),a); }`,
  });
  const arcs = []; const AR = rng(21);
  const pairs = [];
  for (let i = 0; i < nodes.length; i++) { const n1 = 1 + Math.floor(AR() * 2); for (let j = 0; j < n1; j++) { let k = Math.floor(AR() * nodes.length); if (k !== i) pairs.push([i, k]); } }
  pairs.push([0, 1], [0, 2], [0, 6], [0, 7], [1, 2], [0, 8], [1, 3]);
  for (const [i, k] of pairs) {
    const a = nodes[i], b = nodes[k]; const d = a.distanceTo(b); if (d < 0.6) continue;
    const mid = a.clone().add(b).multiplyScalar(0.5).normalize().multiplyScalar(5 + d * 0.32);
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const m = arcMat(); m.uniforms.seed.value = AR();
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.006 + AR() * 0.005, 6, false), m);
    tube.userData = { offAt: 3.6 + AR() * 1.6, m }; earth.add(tube); arcs.push(tube);
  }
  const nodeSprites = nodes.map((p, i) => { const s = sprite(PAL.cyan, 0.25, 1.6); s.position.copy(p.clone().multiplyScalar(1.004)); earth.add(s); s.userData.offAt = 3.7 + rng(i + 3)() * 1.5; return s; });
  // home node (Kazakhstan) – larger
  const home = sprite(PAL.yellow, 0.9, 2.5); home.position.copy(nodes[0].clone().multiplyScalar(1.01)); earth.add(home);

  // lights
  const sun = new THREE.DirectionalLight(0xbcd4ff, 2.2); sun.position.set(-14, 6, -6); scene.add(sun);
  const fill = new THREE.DirectionalLight(0x3a6cff, 0.35); fill.position.set(6, -2, 10); scene.add(fill);
  scene.add(new THREE.AmbientLight(0x0a1430, 0.5));
  // orient: Kazakhstan facing camera
  earth.rotation.y = -1.9; earth.rotation.x = 0.35;

  // satellites (small detailed)
  const sats = [];
  for (let i = 0; i < 0; i++) {
    const g = new THREE.Group(); const body = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.14), new THREE.MeshStandardMaterial({ color: 0xc8a050, metalness: 0.9, roughness: 0.3 })); g.add(body);
    const pm = new THREE.MeshStandardMaterial({ color: 0x1a3a7a, metalness: 0.7, roughness: 0.25, emissive: 0x0a1a40 });
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.005, 0.1), pm); p.position.x = s * 0.18; g.add(p); }
    const bl = sprite(PAL.red, 0.12, 3); bl.position.y = 0.06; g.add(bl); g.userData.bl = bl;
    scene.add(g); sats.push(g);
  }

  if (opt.cta) { arcs.forEach((a, i) => { a.userData.offAt = 1e9; a.userData.onAt = 0.1 + rng(i + 50)() * 2.2; }); nodeSprites.forEach(s => s.userData.offAt = 1e9); }
  function update(lt, t) {
    if (opt.cta) return ctaUpdate(lt);
    // camera: fast dolly-in (hook) then slow push
    const k1 = easeOut(range(lt, 0, 1.4)); const k2 = range(lt, 1.4, 5.6);
    const dist = lerp(64, 29, k1) - k2 * 4.0;
    const az = lerp(0.5, 0.0, k1) - k2 * 0.08, el = lerp(0.25, 0.1, k1);
    camera.position.set(Math.sin(az) * dist, Math.sin(el) * dist, Math.cos(az) * dist);
    camera.lookAt(0, -3.2, 0);
    camera.rotateZ(lerp(-0.18, 0.0, k1) + Math.sin(lt * 0.5) * 0.01);
    camera.fov = 30; camera.updateProjectionMatrix();
    earth.rotation.y = -1.9 + lt * 0.045;
    cl.rotation.y = lt * 0.012;
    for (const a of arcs) {
      const u = a.userData.m.uniforms; u.time.value = lt;
      const o = a.userData.offAt; const f = range(lt, o, o + 0.35);
      const flick = f > 0 && f < 1 ? (Math.sin(lt * 70 + o * 10) > 0 ? 1 : 0.15) : 1;
      u.red.value = clamp(f * 2); u.on.value = (1 - f) * flick * clamp(lt / 0.6);
    }
    for (const s of nodeSprites) { const f = range(lt, s.userData.offAt, s.userData.offAt + 0.4); s.material.color.setRGB(lerp(0.4, 4, f), lerp(2, 0.3, f), lerp(2.4, 0.4, f)); s.material.opacity = 1 - range(lt, s.userData.offAt + 0.4, s.userData.offAt + 1.2) * 0.8; s.scale.setScalar(0.25 * (1 + Math.sin(lt * 4 + s.userData.offAt * 9) * 0.15)); }
    const kOff = range(lt, 3.8, 5.3);
    emat.emissiveIntensity = lerp(2.4, 0.5, smooth(kOff)) * (kOff > 0 && kOff < 0.6 ? (Math.sin(lt * 45) > -0.3 ? 1 : 0.6) : 1);
    home.material.color.setRGB(lerp(2.5, 3.5, kOff), lerp(2, 0.4, kOff), lerp(0.6, 0.4, kOff)); home.scale.setScalar(0.9 + Math.sin(lt * 5) * 0.12);
    sats.forEach((g, i) => { const a = lt * 0.18 + i * 2.1; const r = 6.8 + i * 0.5; g.position.set(Math.cos(a) * r, Math.sin(a * 0.7 + i) * 2.2, Math.sin(a) * r); g.lookAt(0, 0, 0); g.userData.bl.material.opacity = (Math.sin(lt * 6 + i) > 0.6 ? 1 : 0.15) * (kOff > 0.3 ? 0.2 : 1); });
    return { bloom: 0.85, threshold: 0.78, bloomRadius: 0.5, flick: kOff > 0 && kOff < 0.5 ? Math.max(0, Math.sin(lt * 37)) * 0.12 : 0 };
  }
  function ctaUpdate(lt) {
    const d = lerp(24, 21, easeInOut(range(lt, 0, 5)));
    camera.position.set(Math.sin(0.2 - lt * 0.03) * d, 1.5, Math.cos(0.2 - lt * 0.03) * d); camera.lookAt(0, 5.6, 0); camera.fov = 30; camera.updateProjectionMatrix();
    earth.rotation.y = -1.6 + lt * 0.05; cl.rotation.y = lt * 0.012;
    for (const a of arcs) { const u = a.userData.m.uniforms; u.time.value = lt; u.red.value = 0; u.on.value = smooth(range(lt, a.userData.onAt, a.userData.onAt + 0.4)); }
    for (const s of nodeSprites) { s.material.color.setRGB(0.4, 2, 2.4); s.material.opacity = 1; }
    emat.emissiveIntensity = lerp(0.6, 2.4, smooth(range(lt, 0, 2.5)));
    home.material.color.setRGB(3, 2.2, 0.6);
    return { bloom: 0.9, threshold: 0.75, exposure: 0.8, vig: 1.1 };
  }
  return { scene, camera, update, post: { bloom: 1.1 } };
}
