import * as THREE from 'three';
import { rng, clamp, range, smooth, easeOut, easeInOut, lerp, PAL, mat, glow, rbox, mesh, canvasTex, rr, sprite, lightPool, person, pose, camPath, tree } from '../lib.js';

function ornament(g, w, h, bg, fg, fg2, R) {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  const s = 128;
  for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) {
    g.save(); g.translate(x + s / 2, y + s / 2); g.strokeStyle = fg; g.fillStyle = fg; g.lineWidth = 7;
    for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, 8); g.bezierCurveTo(10, 30, 40, 20, 34, 48); g.bezierCurveTo(30, 58, 18, 52, 22, 44); g.stroke(); }
    g.fillStyle = fg2; g.beginPath(); g.moveTo(0, -12); g.lineTo(12, 0); g.lineTo(0, 12); g.lineTo(-12, 0); g.fill(); g.restore();
  }
  g.strokeStyle = fg2; g.lineWidth = 16; g.strokeRect(10, 10, w - 20, h - 20); g.strokeStyle = fg; g.lineWidth = 5; g.strokeRect(30, 30, w - 60, h - 60);
}

export function create(renderer, env) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x120b0a); scene.fog = new THREE.Fog(0x120b0a, 9, 22);
  scene.environment = env; scene.environmentIntensity = 0.3;
  const camera = new THREE.PerspectiveCamera(28, 1080 / 1920, 0.05, 100); camera.userData.fov0 = 28;
  const R = rng(123);
  // room
  const floorT = canvasTex(1024, 1024, (g, w, h) => ornament(g, w, h, '#7a1e1e', '#e0b25a', '#1f3a6a', R));
  mesh(new THREE.BoxGeometry(14, 0.1, 14), mat(0x5a3a26, { r: 0.6 }), 0, -0.05, 0, scene);
  const rug = mesh(new THREE.BoxGeometry(5, 0.03, 4), [mat(0x5a1414), mat(0x5a1414), new THREE.MeshStandardMaterial({ map: floorT, roughness: 0.95 }), mat(0x5a1414), mat(0x5a1414), mat(0x5a1414)], 0, 0.015, 0, scene); rug.receiveShadow = true;
  const wallM = mat(0xd9c3a0, { r: 0.9 });
  mesh(new THREE.BoxGeometry(14, 4, 0.2), wallM, 0, 2, -3.2, scene); mesh(new THREE.BoxGeometry(0.2, 4, 14), wallM, -3.6, 2, 0, scene);
  const wallRugT = canvasTex(1024, 640, (g, w, h) => ornament(g, w, h, '#1f3a6a', '#e9c46a', '#c4161c', R));
  const wr = mesh(new THREE.PlaneGeometry(3.2, 2.0), new THREE.MeshStandardMaterial({ map: wallRugT, roughness: 1 }), -0.6, 2.0, -3.08, scene);
  // window with night city + moon
  const winT = canvasTex(512, 640, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1a3a'); gr.addColorStop(1, '#22407a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(380, 120, 40, 0, 7); g.fill(); for (let i = 0; i < 14; i++) { const bw = 30 + R() * 50, bh = 120 + R() * 260, x = R() * w; g.fillStyle = '#0a1226'; g.fillRect(x, h - bh, bw, bh); for (let y = h - bh + 8; y < h; y += 14) for (let xx = x + 5; xx < x + bw - 5; xx += 10) if (R() < 0.5) { g.fillStyle = '#ffc47a'; g.fillRect(xx, y, 5, 7); } } });
  const win = mesh(new THREE.PlaneGeometry(1.4, 1.8), new THREE.MeshBasicMaterial({ map: winT, toneMapped: false }), -3.48, 2.1, -0.6, scene); win.rotation.y = Math.PI / 2;
  for (const [y, hh, ww] of [[2.1, 1.9, 0.08], [3.03, 0.08, 1.5], [1.17, 0.08, 1.5]]) mesh(new THREE.BoxGeometry(0.1, hh, ww === 0.08 ? 1.5 : ww), mat(0xf0e6d6), -3.44, y, -0.6, scene);
  // curtain
  const cur = mesh(new THREE.BoxGeometry(0.06, 2.4, 0.5), mat(0x8a2f3c, { r: 0.9 }), -3.4, 2.0, 0.35, scene);
  // dastarkhan (low round table)
  const table = new THREE.Group(); scene.add(table);
  mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.06, 64), mat(0x6a3d22, { r: 0.4 }), 0, 0.33, 0, table);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.78; mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.3, 10), mat(0x4a2a16), Math.cos(a) * 0.85, 0.15, Math.sin(a) * 0.85, table); }
  const clothT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#c9b89a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c4161c'; g.lineWidth = 10; g.beginPath(); g.arc(256, 256, 236, 0, 7); g.stroke(); g.strokeStyle = '#1f3a6a'; g.lineWidth = 4; g.beginPath(); g.arc(256, 256, 216, 0, 7); g.stroke(); for (let i = 0; i < 24; i++) { g.save(); g.translate(256, 256); g.rotate(i * Math.PI / 12); g.fillStyle = '#c4161c'; g.beginPath(); g.moveTo(0, -226); g.lineTo(8, -214); g.lineTo(0, -202); g.lineTo(-8, -214); g.fill(); g.restore(); } });
  const cloth = mesh(new THREE.CylinderGeometry(1.18, 1.18, 0.01, 64), [new THREE.MeshStandardMaterial({ color: 0xf4ead8 }), new THREE.MeshStandardMaterial({ map: clothT, roughness: 0.9 }), new THREE.MeshStandardMaterial({ color: 0xf4ead8 })], 0, 0.365, 0, table);
  // food
  const plate = (x, z, r, col) => { mesh(new THREE.CylinderGeometry(r, r * 0.7, 0.05, 32), mat(0xffffff, { r: 0.2 }), x, 0.395, z, table); return mesh(new THREE.SphereGeometry(r * 0.75, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(col, { r: 0.7 }), x, 0.415, z, table); };
  const plov = plate(0, 0, 0.36, 0xe0b252); plov.scale.y = 0.45;
  for (let i = 0; i < 8; i++) mesh(new THREE.BoxGeometry(0.07, 0.05, 0.06), mat(0x6b3a22, { r: 0.6 }), (R() - .5) * 0.3, 0.5, (R() - .5) * 0.3, table); // meat
  for (let i = 0; i < 10; i++) mesh(new THREE.BoxGeometry(0.1, 0.012, 0.012), mat(0xff8a2a), (R() - .5) * 0.38, 0.49, (R() - .5) * 0.38, table).rotation.y = R() * 3; // carrot
  // baursak bowl
  mesh(new THREE.CylinderGeometry(0.2, 0.12, 0.12, 24, 1, true), mat(0x1f3a6a, { r: 0.3 }), 0.62, 0.43, -0.35, table);
  for (let i = 0; i < 9; i++) mesh(new THREE.SphereGeometry(0.06, 12, 10), mat(0xd9993a, { r: 0.6 }), 0.62 + (R() - .5) * 0.22, 0.5 + R() * 0.05, -0.35 + (R() - .5) * 0.22, table);
  // round bread (nan)
  const nanT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d99a4a'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.fillStyle = '#e9b46a'; g.beginPath(); g.arc(128, 128, 80, 0, 7); g.fill(); g.fillStyle = '#a8662a'; for (let i = 0; i < 60; i++) { const a = R() * 7, r = R() * 70; g.beginPath(); g.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 3, 0, 7); g.fill(); } });
  for (const [x, z] of [[-0.55, -0.45], [-0.62, 0.42]]) { const n = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 32), [mat(0xc98a3a), new THREE.MeshStandardMaterial({ map: nanT, roughness: 0.8 }), mat(0xc98a3a)], x, 0.4, z, table); }
  // tea set (kese)
  const keseT = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1d4fa0'; g.lineWidth = 4; for (let x = 0; x < w; x += 32) { g.beginPath(); g.arc(x + 16, 32, 10, 0, 7); g.stroke(); } });
  const keses = []; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3; const k = mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.07, 20, 1, true), new THREE.MeshStandardMaterial({ map: keseT, roughness: 0.2, side: THREE.DoubleSide }), Math.cos(a) * 0.88, 0.41, Math.sin(a) * 0.88, table); mesh(new THREE.CircleGeometry(0.055, 20), mat(0x9a5a20, { r: 0.1 }), Math.cos(a) * 0.88, 0.435, Math.sin(a) * 0.88, table).rotation.x = -Math.PI / 2; keses.push(k); }
  const pot = new THREE.Group(); pot.position.set(0.45, 0.37, 0.55); table.add(pot);
  mesh(new THREE.SphereGeometry(0.15, 24, 16), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.15, clearcoat: 1 }), 0, 0.13, 0, pot).scale.y = 0.85;
  mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.18, 10), mat(0xffffff, { r: 0.15 }), 0.17, 0.18, 0, pot).rotation.z = -0.8;
  // steam
  const steam = []; for (let i = 0; i < 6; i++) { const s = sprite(0xffffff, 0.25, 0.12); scene.add(s); steam.push(s); }
  // phones stacked face down on a side shelf/floor
  for (let i = 0; i < 4; i++) mesh(rbox(0.09, 0.012, 0.17, 0.01), mat([0x15171d, 0x2a2f3a, 0xd8d2c4, 0x1d3a6a][i], { m: 0.5, r: 0.3 }), 1.65, 0.02 + i * 0.014, -1.2, scene).rotation.y = i * 0.15;
  // cushions (korpe)
  const korpeT = canvasTex(256, 256, (g, w, h) => ornament(g, w, h, '#8a2f3c', '#e9c46a', '#1f3a6a', R));
  // family
  const fam = [];
  const seats = [[0, 1.55, 'old', 0xcfcfcf], [1.4, 0.65, 'f', null], [1.25, -0.85, 'kid', null], [-1.25, -0.85, 'm', null], [-1.45, 0.6, 'f2', null]];
  seats.forEach(([x, z, kind, hair], i) => {
    const p = person(1700 + i, { child: kind === 'kid', hair: hair ?? undefined, female: kind === 'f' || kind === 'f2', top: [0x6a3d22, 0x8a2f3c, 0x2a9d8f, 0x24607a, 0xc98a2e][i] });
    p.position.set(x, kind === 'kid' ? -0.18 : -0.3, z); p.rotation.y = Math.atan2(-x, -z); scene.add(p); fam.push(p);
    const k = mesh(rbox(0.8, 0.1, 0.7, 0.05), new THREE.MeshStandardMaterial({ map: korpeT, roughness: 0.95 }), x * 1.08, 0.05, z * 1.08, scene); k.rotation.y = p.rotation.y;
  });
  // lights
  scene.add(new THREE.HemisphereLight(0xffcf9a, 0x2a1408, 0.35));
  const pend = new THREE.PointLight(0xffb468, 12, 9, 1.6); pend.position.set(0, 2.3, 0); pend.castShadow = true; pend.shadow.mapSize.set(1024, 1024); pend.shadow.bias = -0.002; pend.shadow.radius = 6; scene.add(pend);
  const shade = new THREE.Group(); shade.position.set(0, 2.55, 0); scene.add(shade);
  mesh(new THREE.ConeGeometry(0.4, 0.3, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0xd8a060, side: THREE.DoubleSide, emissive: 0xff9a40, emissiveIntensity: 0.8 }), 0, 0, 0, shade);
  mesh(new THREE.SphereGeometry(0.08, 16, 12), glow(0xffd090, 6), 0, -0.1, 0, shade); mesh(new THREE.CylinderGeometry(0.005, 0.005, 1.6, 4), mat(0x111111), 0, 0.9, 0, shade);
  const blue = new THREE.PointLight(0x5a8cff, 6, 8, 2); blue.position.set(-3, 2, -0.6); scene.add(blue);
  const rim = new THREE.DirectionalLight(0xffa860, 0.6); rim.position.set(4, 5, -3); scene.add(rim);
  // bokeh foreground particles
  const bokeh = []; for (let i = 0; i < 24; i++) { const s = sprite([0xffc070, 0xff9a50, 0xffe0a0][i % 3], 0.2 + R() * 0.35, 0.35 + R() * 0.4); s.userData = { p: new THREE.Vector3((R() - .5) * 6, 0.5 + R() * 2.5, (R() - .5) * 6), ph: R() * 6 }; scene.add(s); bokeh.push(s); }

  function update(lt) {
    // slow orbit around the table, eye level of seated people
    const a = lerp(0.65, -0.15, easeInOut(range(lt, 0, 5.4))); const r = lerp(7.4, 6.0, easeInOut(range(lt, 0, 5.4)));
    camera.position.set(Math.sin(a) * r, lerp(3.4, 2.4, easeInOut(range(lt, 0, 5.4))), Math.cos(a) * r);
    camera.lookAt(0, 1.15, 0); camera.fov = 30; camera.updateProjectionMatrix();
    fam.forEach((p, i) => { pose(p, lt, 'sit', { talk: Math.floor(lt * 0.7 + i) % 3 === 0, laugh: (i === 1 || i === 3) && lt > 1.5, look: Math.sin(lt * 0.4 + i) * 0.4 }); });
    steam.forEach((s, i) => { const k = ((lt * 0.4 + i / 6) % 1); s.position.set(0.45 + 0.17 + Math.sin(k * 6 + i) * 0.04, 0.6 + k * 0.6, 0.55); s.material.opacity = Math.sin(k * Math.PI) * 0.6; s.scale.setScalar(0.15 + k * 0.3); });
    bokeh.forEach(s => { const u = s.userData; s.position.copy(u.p).add(new THREE.Vector3(Math.sin(lt * 0.3 + u.ph) * 0.2, Math.sin(lt * 0.5 + u.ph) * 0.15, 0)); s.material.opacity = 0.5 + 0.5 * Math.sin(lt + u.ph); });
    pend.intensity = 12 * (1 + Math.sin(lt * 7) * 0.015);
    return { bloom: 0.8, threshold: 0.75, warm: 0.7, vig: 1.15, exposure: 1.05 };
  }
  return { scene, camera, update };
}
