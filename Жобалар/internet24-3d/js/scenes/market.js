import * as THREE from 'three';
import { rng, clamp, range, smooth, easeOut, easeInOut, backOut, lerp, PAL, mat, glow, rbox, mesh, canvasTex, redraw, rr, sprite, lightPool, person, pose, iconAlert, spinner, camPath } from '../lib.js';

function posDraw(g, w, h, t, fail) {
  g.fillStyle = '#0d1426'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#e8eefc'; g.font = '700 30px Mont'; g.textAlign = 'center'; g.fillText('QR арқылы төлем', w / 2, 46);
  // QR code
  const R = rng(5); const s = 10, n = 21, x0 = w / 2 - n * s / 2, y0 = 70;
  g.fillStyle = '#fff'; g.fillRect(x0 - 10, y0 - 10, n * s + 20, n * s + 20); g.fillStyle = '#0d1426';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const f = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13); const ring = f && (x % 14 === 0 || x % 14 === 6 || y % 14 === 0 || y % 14 === 6 || ((x % 14) > 1 && (x % 14) < 5 && (y % 14) > 1 && (y % 14) < 5)); if (f ? ring : R() < 0.5) g.fillRect(x0 + x * s, y0 + y * s, s, s); }
  if (fail > 0) {
    g.globalAlpha = fail; g.fillStyle = 'rgba(40,6,14,.88)'; g.fillRect(0, 0, w, h);
    iconAlert(g, w / 2, 120, 46); g.fillStyle = '#fff'; g.font = '800 34px Mont'; g.fillText('ҚАТЕ', w / 2, 210);
    g.fillStyle = '#ff9aa5'; g.font = '600 22px Mont'; g.fillText('Төлем өтпеді', w / 2, 248); g.fillText('Желі жоқ', w / 2, 278); g.globalAlpha = 1;
  } else { spinner(g, w / 2, 300, 18, t, '#38e8ff'); }
  g.textAlign = 'left';
}

export function create(renderer, env) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x060d22); scene.fog = new THREE.Fog(0x060d22, 26, 60);
  scene.environment = env; scene.environmentIntensity = 0.5;
  const camera = new THREE.PerspectiveCamera(30, 1080 / 1920, 0.1, 200); camera.userData.fov0 = 30;
  const R = rng(31);
  const room = new THREE.Group(); scene.add(room);
  // floor tiles
  const ft = canvasTex(512, 512, (g, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#2b3550' : '#3a4664'; g.fillRect(x * 64, y * 64, 64, 64); } g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } });
  ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(4, 3);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(16, 0.3, 12), [mat(0x2a3352), mat(0x2a3352), new THREE.MeshStandardMaterial({ map: ft, roughness: 0.25, metalness: 0.1 }), mat(0x2a3352), mat(0x2a3352), mat(0x2a3352)]);
  floor.position.y = -0.15; floor.receiveShadow = true; room.add(floor);
  // walls (cutaway)
  const wallM = mat(0x1e2a4a, { r: 0.8 }), trim = mat(0x1d6fe0, { r: 0.4 });
  mesh(new THREE.BoxGeometry(16, 4.2, 0.25), wallM, 0, 2.1, -6, room); mesh(new THREE.BoxGeometry(16, 0.35, 0.3), trim, 0, 3.9, -5.95, room);
  mesh(new THREE.BoxGeometry(0.25, 4.2, 12), wallM, -8, 2.1, 0, room); mesh(new THREE.BoxGeometry(0.3, 0.35, 12), trim, -7.95, 3.9, 0, room);
  // sign
  const signT = canvasTex(1024, 128, (g, w, h) => { g.fillStyle = '#1d6fe0'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '900 78px Mont'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('СУПЕРМАРКЕТ', w / 2, h / 2 + 4); });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(6, 0.75), new THREE.MeshBasicMaterial({ map: signT, toneMapped: false, color: new THREE.Color(1.3, 1.3, 1.3) })); sign.position.set(-1, 3.25, -5.86); room.add(sign);
  // shelves with products (instanced)
  const shelfM = mat(0x9aa6c0, { r: 0.45, m: 0.5 });
  const prodGeo = [new THREE.BoxGeometry(0.22, 0.32, 0.16), new THREE.CylinderGeometry(0.07, 0.07, 0.34, 10), new THREE.BoxGeometry(0.3, 0.22, 0.2)];
  const COLS = [0xe63946, 0xf4a261, 0x2a9d8f, 0xe9c46a, 0x457b9d, 0xffffff, 0x8ac926, 0xff595e, 0x6a4c93, 0x1982c4, 0xffca3a, 0xf15bb5];
  const inst = prodGeo.map(g => { const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.05 }), 1600); m.count = 0; m.castShadow = true; m.receiveShadow = true; room.add(m); return m; });
  const dummy = new THREE.Object3D(); const cc = new THREE.Color();
  function shelfUnit(x, z, rotY, len = 3.2) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; room.add(g);
    mesh(new THREE.BoxGeometry(len, 2.3, 0.08), shelfM, 0, 1.15, -0.32, g);
    for (const sx of [-len / 2, len / 2]) mesh(new THREE.BoxGeometry(0.06, 2.3, 0.7), shelfM, sx, 1.15, 0, g);
    for (let lv = 0; lv < 4; lv++) {
      const y = 0.25 + lv * 0.55; mesh(new THREE.BoxGeometry(len, 0.05, 0.66), shelfM, 0, y, 0, g);
      mesh(new THREE.BoxGeometry(len, 0.07, 0.02), glow(0xffd23a, 0.9), 0, y + 0.02, 0.34, g); // price strip
      const type = Math.floor(R() * 3); const c = COLS[Math.floor(R() * COLS.length)], c2 = COLS[Math.floor(R() * COLS.length)];
      for (let px = -len / 2 + 0.18; px < len / 2 - 0.12; px += type === 1 ? 0.16 : 0.26) for (const pz of [-0.15, 0.12]) {
        const m = inst[type]; const i = m.count++; const hh = type === 1 ? 0.17 : type === 0 ? 0.16 : 0.11;
        dummy.position.set(px, y + 0.025 + hh, pz); dummy.rotation.set(0, (R() - .5) * 0.15, 0); dummy.updateMatrix();
        const wp = new THREE.Matrix4().multiplyMatrices(new THREE.Matrix4().compose(g.position, g.quaternion, new THREE.Vector3(1, 1, 1)), dummy.matrix);
        m.setMatrixAt(i, wp); m.setColorAt(i, cc.setHex(R() < 0.75 ? c : c2));
      }
    }
    return g;
  }
  for (let i = 0; i < 4; i++) shelfUnit(-6 + i * 3.4, -5.5, 0);
  for (let i = 0; i < 3; i++) shelfUnit(-7.55, -3.6 + i * 3.4, Math.PI / 2);
  shelfUnit(-3.5, -1.8, 0); shelfUnit(0.1, -1.8, 0); shelfUnit(-3.5, -1.8, Math.PI); shelfUnit(0.1, -1.8, Math.PI);
  inst.forEach(m => { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
  // fridges along right back
  for (let i = 0; i < 3; i++) { const fg = new THREE.Group(); fg.position.set(4.6 + i * 1.15, 0, -5.55); room.add(fg); mesh(rbox(1.1, 2.4, 0.8, 0.04), mat(0x2b3248, { m: 0.6, r: 0.3 }), 0, 1.2, 0, fg); const gl = mesh(new THREE.PlaneGeometry(0.95, 2.0), new THREE.MeshStandardMaterial({ color: 0x9fdcff, emissive: 0x6fc8ff, emissiveIntensity: 1.2, roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.85 }), 0, 1.25, 0.41, fg); for (let s = 0; s < 4; s++) for (let b = 0; b < 5; b++) mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 8), mat(COLS[(i * 5 + b + s) % COLS.length], { r: 0.2 }), -0.36 + b * 0.18, 0.5 + s * 0.45, 0.2, fg); }
  // ceiling light panels (floating, cutaway style)
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { mesh(new THREE.BoxGeometry(2.2, 0.05, 0.35), glow(0xe8f4ff, 2.2), -5 + i * 3.6, 4.15, -3.6 + j * 3.6, room); }

  // checkout counters
  const posTex = [], counters = [];
  for (let c = 0; c < 2; c++) {
    const g = new THREE.Group(); g.position.set(3.2 + c * 2.6, 0, 1.4); room.add(g); counters.push(g);
    mesh(rbox(0.9, 0.95, 2.6, 0.05), mat(0x2f3a5c, { r: 0.4, m: 0.3 }), 0, 0.475, 0, g);
    const belt = mesh(new THREE.BoxGeometry(0.62, 0.03, 2.0), mat(0x111111, { r: 0.6 }), 0, 0.96, 0.25, g);
    mesh(new THREE.BoxGeometry(0.9, 0.04, 0.04), glow(PAL.cyan, 1.2), 0, 0.97, 1.3, g);
    // register + POS
    mesh(rbox(0.5, 0.3, 0.4, 0.04), mat(0x1a1f2b, { m: 0.5, r: 0.3 }), 0.1, 1.1, -0.9, g);
    const pt = canvasTex(320, 340, (gg, w, h) => posDraw(gg, w, h, 0, 0)); posTex.push(pt);
    const ps = new THREE.Group(); ps.position.set(-0.32, 1.2, -0.55); ps.rotation.set(-0.35, -0.5, 0); g.add(ps);
    mesh(rbox(0.36, 0.4, 0.05, 0.03), mat(0x101420, { m: 0.6, r: 0.25 }), 0, 0, 0, ps);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.31, 0.33), new THREE.MeshBasicMaterial({ map: pt, toneMapped: false, color: new THREE.Color(1.4, 1.4, 1.4) })); scr.position.z = 0.027; ps.add(scr);
    mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.25, 8), mat(0x303848, { m: 0.8 }), 0, -0.3, 0, ps);
    // number sign
    const nt = canvasTex(256, 128, (gg, w, h) => { gg.fillStyle = '#0d1426'; gg.fillRect(0, 0, w, h); gg.fillStyle = '#38e8ff'; gg.font = '800 54px Mont'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText('КАССА ' + (c + 1), w / 2, h / 2); });
    const pole = mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 8), mat(0x8899aa, { m: 0.8 }), 0.38, 1.55, -1.15, g);
    const sgn = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.35), new THREE.MeshBasicMaterial({ map: nt, toneMapped: false })); sgn.position.set(0.38, 2.2, -1.15); sgn.rotation.y = 0.6; g.add(sgn);
    // alert hologram
    const al = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(256, 256, (gg) => { gg.fillStyle = 'rgba(40,6,14,.8)'; rr(gg, 16, 16, 224, 224, 60); gg.fill(); gg.strokeStyle = '#ff2a3d'; gg.lineWidth = 8; gg.stroke(); iconAlert(gg, 128, 128, 64); }), transparent: true, depthWrite: false })); al.position.set(-0.3, 2.1, -0.6); g.add(al);
    const halo = sprite(PAL.red, 2.2, 0); halo.position.copy(al.position); g.add(halo); g.userData.al = al; g.userData.halo = halo;
    // goods on belt
    for (let k = 0; k < 4; k++) mesh(new THREE.BoxGeometry(0.2, 0.18, 0.15), mat(COLS[(k * 3 + c) % COLS.length]), (R() - .5) * 0.3, 1.07, -0.2 + k * 0.35, g);
  }
  // cashiers
  const cashiers = counters.map((g, i) => { const p = person(500 + i, { top: 0x1d6fe0, female: i === 0 }); p.position.set(g.position.x + 0.85, 0, g.position.z - 0.7); p.rotation.y = -Math.PI / 2 - 0.3; room.add(p); return p; });
  // queues
  const queues = []; const shoppers = [];
  counters.forEach((g, c) => {
    for (let k = 0; k < 9; k++) {
      const p = person(600 + c * 20 + k); room.add(p);
      const basket = new THREE.Group(); mesh(rbox(0.36, 0.2, 0.24, 0.03), mat(k % 2 ? 0xe63946 : 0x1d6fe0, { r: 0.5 }), 0, 0, 0, basket); mesh(new THREE.BoxGeometry(0.14, 0.12, 0.12), mat(COLS[k % COLS.length]), 0.06, 0.12, 0, basket); basket.position.set(0, -0.42, 0.1); p.userData.aL.el.add(basket);
      const target = new THREE.Vector3(g.position.x - 0.85, 0, g.position.z + 0.2 + k * 0.78);
      const start = new THREE.Vector3(target.x + 7, 0, target.z + 3 + k * 0.4);
      const arrive = k < 3 ? -1 : 0.4 + (k - 3) * 0.55 + c * 0.25;
      shoppers.push({ p, target, start, arrive, k });
    }
  });
  // window to street (night)
  // lights
  scene.add(new THREE.HemisphereLight(0x8fb0ff, 0x101830, 0.35));
  const key = new THREE.DirectionalLight(0xdfe8ff, 1.1); key.position.set(6, 12, 8); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 40 }); key.shadow.bias = -0.0004; key.shadow.radius = 5; scene.add(key);
  const fill = new THREE.PointLight(0x9fd0ff, 25, 14, 2); fill.position.set(-2, 3.6, 0); scene.add(fill);
  const redL = new THREE.PointLight(PAL.red, 0, 6, 2); redL.position.set(3.5, 2.2, 1); scene.add(redL);
  const cyanRim = new THREE.PointLight(PAL.cyan, 12, 10, 2); cyanRim.position.set(9, 2, 5); scene.add(cyanRim);

  const keys = [
    [0.0, [14, 15, 18], [0.5, 0.5, 0], 30],
    [1.6, [11, 9.5, 13], [3.5, 1.0, 1.0], 28],
    [2.6, [8.6, 4.8, 6.6], [3.1, 1.2, 0.6], 26],
    [3.6, [11.5, 6.5, 13], [4.4, 0.6, 3.6], 30],
    [5.8, [12.5, 8.5, 16], [4.0, 0.5, 4.2], 32],
  ];
  function update(lt) {
    camPath(camera, keys, lt);
    const fail = range(lt, 2.0, 2.25);
    posTex.forEach((pt, i) => redraw(pt, (g, w, h) => posDraw(g, w, h, lt, range(lt, 2.0 + i * 0.25, 2.25 + i * 0.25))));
    counters.forEach((g, i) => { const k = range(lt, 2.1 + i * 0.25, 2.4 + i * 0.25); g.userData.al.material.opacity = k; g.userData.al.scale.setScalar(0.6 * backOut(k) + 0.001); g.userData.halo.material.opacity = k * (0.5 + 0.5 * Math.sin(lt * 8)); g.userData.halo.material.color.setRGB(1.6, 0.1, 0.2); });
    redL.intensity = fail * 14 * (0.75 + 0.25 * Math.sin(lt * 8));
    cashiers.forEach(p => pose(p, lt, lt > 2.3 ? 'shrug' : 'idle'));
    for (const s of shoppers) {
      const { p, target, start, arrive } = s;
      if (arrive < 0) { p.position.copy(target); p.rotation.y = Math.PI; pose(p, lt, s.k === 0 && lt > 2.4 ? 'confused' : 'idle'); continue; }
      const k = range(lt, arrive, arrive + 1.6);
      if (k <= 0) { p.visible = false; continue; } p.visible = true;
      const e = easeOut(k); p.position.lerpVectors(start, target, e);
      const dir = target.clone().sub(start); p.rotation.y = k < 1 ? Math.atan2(dir.x, dir.z) + Math.PI * 0 : Math.PI;
      if (k < 1) { p.rotation.y = Math.atan2(dir.x, dir.z); pose(p, lt, 'walk'); } else pose(p, lt, s.k % 3 === 0 ? 'phone' : 'idle');
    }
    return { bloom: 0.7, threshold: 0.85, vig: 1.0, exposure: 0.95 };
  }
  return { scene, camera, update };
}
