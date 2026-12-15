import * as THREE from 'three';
import { rng, clamp, range, smooth, easeOut, easeInOut, backOut, lerp, PAL, mat, glow, rbox, mesh, canvasTex, rr, sprite, lightPool, person, pose, building, tree, bench, lamp, camPath } from '../lib.js';

export function create(renderer, env) {
  const scene = new THREE.Scene();
  scene.environment = env; scene.environmentIntensity = 0.45;
  const camera = new THREE.PerspectiveCamera(30, 1080 / 1920, 0.1, 300); camera.userData.fov0 = 30;
  const R = rng(91);
  // sky dome with animated gradient
  const skyU = { top: { value: new THREE.Color(0x08142e) }, bot: { value: new THREE.Color(0x1a2c55) }, sun: { value: new THREE.Color(0x000000) } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: skyU,
    vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 top,bot,sun; varying vec3 p; void main(){ float h=clamp(p.y*1.6+0.2,0.,1.); vec3 c=mix(bot,top,h); float s=pow(max(dot(p,normalize(vec3(-0.6,0.12,-0.8))),0.),18.); c+=sun*s*2.0 + sun*0.25*pow(1.0-h,3.0); gl_FragColor=vec4(c,1.); }' }));
  scene.add(sky); scene.fog = new THREE.Fog(0x1a2c55, 30, 90);
  // ground
  const grassT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#4b7a3e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = `hsl(${85 + R() * 30},${35 + R() * 20}%,${22 + R() * 22}%)`; g.fillRect(R() * w, R() * h, 2, 3 + R() * 4); } });
  grassT.wrapS = grassT.wrapT = THREE.RepeatWrapping; grassT.repeat.set(10, 10);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ map: grassT, roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  // paths
  const pathM = mat(0xc9b08a, { r: 0.85 });
  const p1 = mesh(new THREE.BoxGeometry(40, 0.03, 1.6), pathM, 0, 0.01, 1.5, scene); p1.receiveShadow = true;
  const p2 = mesh(new THREE.BoxGeometry(1.6, 0.03, 30), pathM, -3, 0.012, 0, scene);
  const plaza = mesh(new THREE.CylinderGeometry(3.2, 3.2, 0.04, 48), mat(0xb9a07c, { r: 0.8 }), -3, 0.015, 1.5, scene);
  // fountain
  mesh(new THREE.CylinderGeometry(1.2, 1.3, 0.4, 40), mat(0xd8cdb8, { r: 0.6 }), -3, 0.2, 1.5, scene);
  const water = mesh(new THREE.CylinderGeometry(1.08, 1.08, 0.05, 40), new THREE.MeshPhysicalMaterial({ color: 0x3a7ab0, roughness: 0.05, metalness: 0.2, clearcoat: 1 }), -3, 0.36, 1.5, scene);
  mesh(new THREE.CylinderGeometry(0.15, 0.25, 0.9, 16), mat(0xd8cdb8), -3, 0.6, 1.5, scene);
  // apartment blocks around (warm windows)
  for (let i = 0; i < 6; i++) { const b = building(400 + i, 4 + R() * 2, 7 + R() * 6, 3.4, { color: [0xc8b89a, 0xb7a68c, 0xd6c3a0][i % 3], lit: 0.35, warm: true, wi: 1.6 }); b.position.set(-14 + i * 6, 0, -12 - R() * 2); scene.add(b); }
  // trees
  for (let i = 0; i < 26; i++) { const x = (R() - .5) * 34, z = -9 + R() * 18; if (Math.abs(z - 1.5) < 1.5 || Math.abs(x + 3) < 4.5 && Math.abs(z - 1.5) < 4.5) continue; const t = tree(500 + i, 1.4 + R() * 0.9); t.position.set(x, 0, z); scene.add(t); }
  // playground: slide + swing
  const pg = new THREE.Group(); pg.position.set(5.5, 0, -2.5); scene.add(pg);
  mesh(new THREE.CylinderGeometry(2.4, 2.4, 0.04, 40), mat(0xd9603b, { r: 0.9 }), 0, 0.02, 0, pg);
  mesh(rbox(0.8, 1.2, 0.8, 0.05), mat(0x2a9d8f), -0.6, 0.6, 0, pg); const sl = mesh(rbox(0.5, 0.05, 1.8, 0.02), mat(0xffc83a, { r: 0.3 }), -0.6, 0.65, 1.1, pg); sl.rotation.x = 0.55;
  for (const x of [0.8, 2.0]) for (const z of [-0.4, 0.4]) { const l = mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.8, 8), mat(0x1d6fe0, { m: 0.6 }), x, 0.85, z * 1.2, pg); l.rotation.x = z > 0 ? -0.2 : 0.2; }
  mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.4, 8), mat(0x1d6fe0, { m: 0.6 }), 1.4, 1.7, 0, pg).rotation.z = Math.PI / 2;
  const swing = new THREE.Group(); swing.position.set(1.4, 1.7, 0); pg.add(swing); mesh(rbox(0.4, 0.05, 0.25, 0.02), mat(0xe63946), 0, -1.2, 0, swing); for (const x of [-0.18, 0.18]) mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.2, 4), mat(0x888888), x, -0.6, 0, swing);
  // benches & lamps
  const benches = []; [[-7, 0.2, 0], [1.2, 0.2, 0], [-3, 5.2, Math.PI]].forEach(([x, z, r]) => { const b = bench(); b.position.set(x, 0, z); b.rotation.y = r; scene.add(b); benches.push(b); });
  const lamps = []; for (let i = 0; i < 5; i++) { const l = lamp(0xffc27a, 2.4); l.position.set(-11 + i * 5, 0, 2.7); scene.add(l); lamps.push(l); }
  // phones lying face-down on bench (put away)
  for (let i = 0; i < 2; i++) mesh(rbox(0.09, 0.012, 0.17, 0.01), mat(0x15171d, { m: 0.6, r: 0.3 }), 1.0 + i * 0.25, 0.48, 0.15, scene).rotation.y = 0.3 * i;
  // people
  const walkers = [];
  const addWalker = (seed, x0, x1, z, sp, talk) => { const p = person(seed); scene.add(p); walkers.push({ p, x0, x1, z, sp, talk }); return p; };
  addWalker(1301, -12, 6, 1.2, 0.55, 0.0); addWalker(1302, -12.6, 5.4, 1.85, 0.55, Math.PI);
  addWalker(1303, 8, -9, 1.3, 0.45, 0); addWalker(1304, 8.6, -8.4, 1.9, 0.45, 0);
  // group talking face to face near the fountain (hero moment)
  const group = [];
  [[-4.6, 3.2, 1.2], [-3.6, 3.8, 3.4], [-2.6, 3.3, -1.5], [-3.5, 2.6, -0.2]].forEach(([x, z, r], i) => { const p = person(1400 + i); p.position.set(x, 0, z); scene.add(p); group.push(p); });
  const center = new THREE.Vector3(-3.55, 0, 3.25); group.forEach(p => { const d = center.clone().sub(p.position); p.rotation.y = Math.atan2(d.x, d.z); });
  // sitting elders on bench
  const elders = [0, 1].map(i => { const p = person(1500 + i, { hair: 0xcfcfcf }); p.position.set(-7.35 + i * 0.7, 0, 0.12); scene.add(p); return p; });
  // kids playing ball
  const kids = [0, 1, 2].map(i => { const p = person(1600 + i, { child: true }); scene.add(p); return p; });
  const ball = mesh(new THREE.SphereGeometry(0.14, 20, 14), new THREE.MeshStandardMaterial({ color: 0xff5a3a, roughness: 0.4 }), 0, 0.14, 0, scene);
  // lights
  const hemi = new THREE.HemisphereLight(0x8fa8ff, 0x2a3a20, 0.6); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffb070, 0.4); sun.position.set(-18, 7, -14); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 70 }); sun.shadow.bias = -0.0005; sun.shadow.radius = 4; scene.add(sun);
  const C = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), k);

  const keys = [
    [0.0, [16, 20, 22], [0, 0, 0], 30],
    [2.6, [9, 11, 16], [-2, 0.5, 1.5], 30],
    [4.6, [1.5, 5.2, 11.5], [-3.4, 1.1, 3.0], 30],
    [6.8, [-1.5, 3.6, 9.8], [-3.6, 1.2, 3.2], 30],
  ];
  function update(lt) {
    camPath(camera, keys, lt);
    const w = smooth(range(lt, 0.0, 2.8)); // night-blue -> golden hour
    skyU.top.value.copy(C(0x08142e, 0x3a5ea8, w)); skyU.bot.value.copy(C(0x1a2c55, 0xffa45c, w)); skyU.sun.value.copy(C(0x000000, 0xffc070, w));
    scene.fog.color.copy(C(0x1a2c55, 0xd9905a, w));
    sun.intensity = lerp(0.3, 3.2, w); sun.color.copy(C(0x8fb0ff, 0xffa860, w));
    hemi.intensity = lerp(0.5, 0.9, w); hemi.color.copy(C(0x6f88d8, 0xffd2a0, w));
    lamps.forEach(l => { l.userData.halo.material.opacity = 0.7; });
    walkers.forEach(({ p, x0, x1, z, sp, talk }, i) => { const x = x0 + (x1 - x0) * clamp(lt * sp / Math.abs(x1 - x0) * 1.6); p.position.set(x, 0, z); p.rotation.y = x1 > x0 ? Math.PI / 2 : -Math.PI / 2; pose(p, lt, 'walk', { speed: 0.8 }); if (i % 2 === 1) { p.userData.headG.rotation.y = (x1 > x0 ? 1 : -1) * 0.6; } });
    group.forEach((p, i) => pose(p, lt, (Math.floor(lt * 0.8) + i) % 3 === 0 ? 'talk' : 'idle'));
    group.forEach((p, i) => { if ((Math.floor(lt * 0.8) + i) % 3 === 0) p.userData.headG.rotation.y = 0; });
    elders.forEach((p, i) => { pose(p, lt, 'sit', { talk: i === 0, look: i ? 0.6 : -0.6, laugh: lt > 3 }); });
    // kids & ball
    const bp = (((lt * 0.9) % 3) + 3) % 3; const pts = [new THREE.Vector3(3.2, 0, -0.4), new THREE.Vector3(5.2, 0, 0.8), new THREE.Vector3(4.6, 0, -1.4)];
    kids.forEach((p, i) => { p.position.copy(pts[i]).add(new THREE.Vector3(Math.sin(lt * 2 + i) * 0.2, 0, 0)); const target = pts[(i + 1) % 3]; p.rotation.y = Math.atan2(target.x - p.position.x, target.z - p.position.z); pose(p, lt, i === Math.floor(bp) ? 'run' : 'wave'); });
    const a = pts[Math.floor(bp)], b = pts[(Math.floor(bp) + 1) % 3], f = bp % 1; ball.position.lerpVectors(a, b, f); ball.position.y = 0.14 + Math.sin(f * Math.PI) * 1.1; ball.rotation.x = lt * 6;
    water.material.color.copy(C(0x2a4a80, 0xffb070, w * 0.5));
    return { bloom: 0.55, threshold: 0.86, warm: lerp(0.0, 0.55, w), vig: 0.95, exposure: lerp(0.9, 1.05, w) };
  }
  return { scene, camera, update };
}
