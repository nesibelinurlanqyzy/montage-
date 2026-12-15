import * as THREE from 'three';
import { rng, clamp, range, smooth, easeOut, easeInOut, backOut, lerp, PAL, mat, glow, rbox, mesh, canvasTex, redraw, rr, sprite, lightPool, person, pose, iconAlert, spinner, camPath, tree } from '../lib.js';

function monitorDraw(g, w, h, t, fail, seed) {
  const R = rng(seed);
  g.fillStyle = '#0c1428'; g.fillRect(0, 0, w, h);
  if (fail < 1) {
    g.fillStyle = '#16213d'; g.fillRect(0, 0, w, 28); g.fillStyle = '#38e8ff'; g.fillRect(10, 9, 60, 10);
    for (let i = 0; i < 4; i++) { g.fillStyle = '#16213d'; rr(g, 10 + i * 60, 40, 52, 40, 6); g.fill(); g.fillStyle = ['#38e8ff', '#ffc83a', '#4ade80', '#ff5c8a'][i]; g.fillRect(16 + i * 60, 66, 20 + R() * 20, 6); }
    g.strokeStyle = '#38e8ff'; g.lineWidth = 3; g.beginPath(); for (let x = 0; x < w - 20; x += 8) { const y = 140 - Math.sin(x * 0.04 + t * 2 + seed) * 20 - R() * 14; x ? g.lineTo(10 + x, y) : g.moveTo(10, y); } g.stroke();
  }
  if (fail > 0) {
    g.globalAlpha = fail; g.fillStyle = '#1e0810'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ff2a3d'; g.font = '900 54px Mont'; g.textAlign = 'center'; g.fillText('503', w / 2, 88);
    g.fillStyle = '#ffb3bb'; g.font = '700 17px Mont'; g.fillText('Сервер қолжетімсіз', w / 2, 120); g.fillText('Байланыс жоқ', w / 2, 144);
    spinner(g, w / 2, 172, 12, t, '#ff5a6a'); g.textAlign = 'left'; g.globalAlpha = 1;
  }
}

export function create(renderer, env) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x050b1e); scene.fog = new THREE.Fog(0x050b1e, 28, 70);
  scene.environment = env; scene.environmentIntensity = 0.4;
  const camera = new THREE.PerspectiveCamera(30, 1080 / 1920, 0.1, 200); camera.userData.fov0 = 30;
  const R = rng(77);
  // floor slab (office: warm wood, server room: dark raised floor)
  const wood = canvasTex(512, 512, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = `hsl(28,${30 + R() * 10}%,${30 + R() * 8}%)`; g.fillRect(0, i * 32, w, 32); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, i * 32, w, 2); g.fillRect(R() * w, i * 32, 2, 32); } });
  wood.wrapS = wood.wrapT = THREE.RepeatWrapping; wood.repeat.set(3, 3);
  mesh(new THREE.BoxGeometry(14, 0.3, 11), new THREE.MeshStandardMaterial({ map: wood, roughness: 0.45 }), -2, -0.15, 0, scene);
  const raised = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#1b2236'; g.fillRect(0, 0, w, h); g.strokeStyle = '#0c1020'; g.lineWidth = 6; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = '#2a3350'; for (let k = 0; k < 5; k++) g.fillRect(i * 64 + 12 + k * 9, j * 64 + 28, 4, 4); } });
  raised.wrapS = raised.wrapT = THREE.RepeatWrapping; raised.repeat.set(4, 6);
  mesh(new THREE.BoxGeometry(9, 0.3, 11), new THREE.MeshStandardMaterial({ map: raised, roughness: 0.3, metalness: 0.5 }), 9.6, -0.15, 0, scene);
  // walls
  const wallM = mat(0x22304f, { r: 0.8 });
  mesh(new THREE.BoxGeometry(23.2, 3.6, 0.25), wallM, 2.6, 1.8, -5.5, scene);
  mesh(new THREE.BoxGeometry(0.25, 3.6, 11), wallM, -9, 1.8, 0, scene);
  // glass partition between office and server room
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x9fd8ff, transmission: 0, transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.1 });
  mesh(new THREE.BoxGeometry(0.06, 3.2, 10.6), glass, 5.05, 1.6, 0, scene); mesh(new THREE.BoxGeometry(0.12, 0.08, 10.6), mat(0x8899aa, { m: 0.9 }), 5.05, 3.2, 0, scene);
  // big windows on back wall with night city
  const cityT = canvasTex(1024, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0a1a3a'); gr.addColorStop(1, '#173060'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { const bw = 20 + R() * 40, bh = 60 + R() * 170, x = R() * w; g.fillStyle = '#0a1226'; g.fillRect(x, h - bh, bw, bh); for (let y = h - bh + 6; y < h; y += 10) for (let xx = x + 4; xx < x + bw - 4; xx += 8) if (R() < 0.4) { g.fillStyle = R() < 0.5 ? '#ffd38a' : '#8fd8ff'; g.fillRect(xx, y, 4, 5); } } });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(12, 2.4), new THREE.MeshBasicMaterial({ map: cityT, toneMapped: false })); win.position.set(-2.5, 1.9, -5.36); scene.add(win);
  for (let i = 0; i < 7; i++) mesh(new THREE.BoxGeometry(0.08, 2.5, 0.08), mat(0x111827, { m: 0.8 }), -8.4 + i * 2, 1.9, -5.33, scene);

  // desks
  const monTex = []; const workers = []; const deskM = mat(0x5a4636, { r: 0.45 }), legM = mat(0x2a2f3a, { m: 0.8, r: 0.3 });
  let idx = 0;
  for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
    const g = new THREE.Group(); g.position.set(-6.6 + col * 3.6, 0, -2.6 + row * 2.8); scene.add(g);
    mesh(rbox(2.6, 0.06, 1.1, 0.02), deskM, 0, 0.75, 0, g);
    for (const [x, z] of [[-1.2, -0.45], [1.2, -0.45], [-1.2, 0.45], [1.2, 0.45]]) mesh(new THREE.BoxGeometry(0.05, 0.75, 0.05), legM, x, 0.375, z, g);
    for (const side of [-0.65, 0.65]) {
      const mt = canvasTex(256, 200, (gg, w, h) => monitorDraw(gg, w, h, 0, 0, idx)); mt.userData.seed = idx; mt.userData.at = 0.6 + R() * 2.4; monTex.push(mt);
      const m = new THREE.Group(); m.position.set(side, 0.78, -0.3); g.add(m);
      mesh(rbox(0.82, 0.52, 0.04, 0.02), mat(0x111318, { m: 0.5, r: 0.3 }), 0, 0.42, 0, m);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.46), new THREE.MeshBasicMaterial({ map: mt, toneMapped: false, color: new THREE.Color(1.3, 1.3, 1.3) })); scr.position.set(0, 0.42, 0.022); m.add(scr);
      mesh(new THREE.BoxGeometry(0.05, 0.16, 0.05), legM, 0, 0.1, -0.02, m); mesh(rbox(0.25, 0.02, 0.16, 0.01), legM, 0, 0.01, 0, m);
      mesh(rbox(0.4, 0.02, 0.13, 0.01), mat(0x1c1f27), 0, 0.01, 0.3, m); // keyboard
      mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.1, 10), mat([0xffffff, 0xe63946, 0x1d6fe0][idx % 3]), side * 0.5, 0.05, 0.2, m); // mug
      // chair + worker
      const chair = new THREE.Group(); chair.position.set(side, 0, 0.55); g.add(chair);
      mesh(rbox(0.5, 0.08, 0.48, 0.03), mat(0x1b1f2b, { r: 0.6 }), 0, 0.46, 0, chair); mesh(rbox(0.48, 0.55, 0.07, 0.03), mat(0x1b1f2b), 0, 0.78, 0.24, chair); mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 8), legM, 0, 0.24, 0, chair);
      const p = person(900 + idx); p.position.set(side, 0, 0.5); p.rotation.y = Math.PI; g.add(p);
      p.userData.stand = 1.6 + R() * 2.6; p.userData.chair = chair; workers.push(p);
      idx++;
    }
    if (R() < 0.6) { const pl = tree(300 + idx, 0.55); pl.position.set(1.25, 0.78, 0.35); g.add(pl); }
  }
  // server room
  const ledCount = 6 * 2 * 26; const led = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.025, 0.01), new THREE.MeshBasicMaterial({ toneMapped: false }), ledCount); scene.add(led);
  const d = new THREE.Object3D(); const col = new THREE.Color(); const ledInfo = []; let li = 0;
  const rackM = new THREE.MeshPhysicalMaterial({ color: 0x14182a, metalness: 0.8, roughness: 0.35, clearcoat: 0.5 });
  for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) {
    const x = 6.5 + r * 3.2, z = -4 + k * 1.4;
    const rack = mesh(rbox(0.9, 2.6, 1.2, 0.03), rackM, x, 1.3, z, scene);
    const face = mesh(new THREE.PlaneGeometry(0.75, 2.4), mat(0x0b0e18, { m: 0.6, r: 0.4 }), x - 0.452, 1.3, z, scene); face.rotation.y = -Math.PI / 2;
    for (let u = 0; u < 26; u++) {
      mesh(new THREE.BoxGeometry(0.01, 0.06, 0.7), mat(0x222a40, { m: 0.7 }), x - 0.455, 0.2 + u * 0.088, z, scene);
      d.position.set(x - 0.462, 0.2 + u * 0.088, z - 0.25 + (u % 3) * 0.06); d.rotation.y = Math.PI / 2; d.updateMatrix(); led.setMatrixAt(li, d.matrix);
      ledInfo.push({ ph: R() * 10, off: 3.6 + R() * 1.8 + (k + r * 6) * 0.06 }); li++;
    }
  }
  led.count = li;
  // cold aisle light strips
  for (let r = 0; r < 2; r++) mesh(new THREE.BoxGeometry(0.06, 0.04, 8.4), glow(PAL.cyan, 2), 5.9 + r * 3.2, 3.0, -0.5, scene);
  const sAlert = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(512, 256, (g, w, h) => { g.fillStyle = 'rgba(40,6,14,.85)'; rr(g, 10, 10, w - 20, h - 20, 40); g.fill(); g.strokeStyle = '#ff2a3d'; g.lineWidth = 8; g.stroke(); iconAlert(g, 100, h / 2, 56); g.fillStyle = '#fff'; g.font = '900 64px Mont'; g.textBaseline = 'middle'; g.fillText('OFFLINE', 180, h / 2 + 4); }), transparent: true, depthWrite: false }));
  sAlert.position.set(8.1, 3.3, 0.6); scene.add(sAlert);
  const redBeacon = sprite(PAL.red, 5, 0); redBeacon.position.set(8.1, 3.4, 0); scene.add(redBeacon);

  scene.add(new THREE.HemisphereLight(0x9ab8ff, 0x141a2c, 0.45));
  const key = new THREE.DirectionalLight(0xfff1dc, 0.9); key.position.set(-6, 13, 9); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -14, right: 14, top: 12, bottom: -12, near: 1, far: 45 }); key.shadow.bias = -0.0004; key.shadow.radius = 5; scene.add(key);
  const officeL = new THREE.PointLight(0xffd9a8, 9, 14, 2); officeL.position.set(-3, 3.3, 0); scene.add(officeL);
  const srvL = new THREE.PointLight(PAL.cyan, 30, 12, 2); srvL.position.set(8, 3, 0); scene.add(srvL);
  const redL = new THREE.PointLight(PAL.red, 0, 14, 2); redL.position.set(8, 2.5, 2); scene.add(redL);

  const keys = [
    [0.0, [-1, 15, 16], [-2.5, 0.5, 0], 30],
    [1.8, [-4, 7.5, 9.5], [-3.0, 0.8, 0.2], 30],
    [3.3, [1.5, 7.5, 10], [2.5, 1.0, 0], 30],
    [4.6, [2.4, 5.2, 9.4], [8.0, 1.6, 0.2], 30],
    [6.8, [4.2, 4.2, 7.2], [8.3, 1.9, -0.2], 32],
  ];
  function update(lt) {
    camPath(camera, keys, lt);
    monTex.forEach(mt => redraw(mt, (g, w, h) => monitorDraw(g, w, h, lt, range(lt, mt.userData.at, mt.userData.at + 0.2), mt.userData.seed)));
    workers.forEach((p, i) => {
      const st = p.userData.stand;
      if (lt < st) { pose(p, lt, 'type'); p.position.y = 0; }
      else { const m = ['confused', 'shrug', 'phone', 'confused'][i % 4]; pose(p, lt, m); p.position.z = 0.5 + Math.min(0.4, (lt - st) * 0.8); p.userData.chair.position.z = 0.55 + Math.min(0.45, (lt - st) * 0.9); p.userData.chair.rotation.y = (lt - st) * 0.6 * (i % 2 ? 1 : -1); }
    });
    for (let i = 0; i < li; i++) { const L = ledInfo[i]; const off = lt > L.off; const b = Math.sin(lt * 9 + L.ph * 5) > 0 ? 1 : 0.25;
      if (!off) col.setRGB(0.2 * b * 3, 1.0 * b * 3, 0.5 * b * 3); else col.setRGB((Math.sin(lt * 5 + L.ph) > 0 ? 4 : 0.4), 0.1, 0.15); led.setColorAt(i, col); }
    led.instanceColor.needsUpdate = true;
    const ka = range(lt, 4.3, 4.6); sAlert.material.opacity = ka; sAlert.scale.set(2.2 * backOut(ka) + 0.001, 1.1 * backOut(ka) + 0.001, 1);
    const pulse = 0.6 + 0.4 * Math.sin(lt * 7); redBeacon.material.color.setRGB(1.6 * ka * pulse, 0.1 * ka, 0.2 * ka); redL.intensity = ka * 26 * pulse; srvL.intensity = lerp(30, 8, ka);
    return { bloom: 0.75, threshold: 0.82, vig: 1.0 };
  }
  return { scene, camera, update };
}
