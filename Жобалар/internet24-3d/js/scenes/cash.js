import * as THREE from 'three';
import { rng, clamp, range, smooth, easeOut, easeInOut, backOut, lerp, PAL, mat, glow, rbox, mesh, canvasTex, redraw, rr, sprite, lightPool, person, pose, camPath } from '../lib.js';

function noteTex(val, hue, seed) {
  return canvasTex(512, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, `hsl(${hue},45%,62%)`); gr.addColorStop(1, `hsl(${hue + 20},50%,42%)`); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // guilloche ornament
    g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 1.2;
    for (let i = 0; i < 26; i++) { g.beginPath(); for (let x = 0; x <= w; x += 6) { const y = h / 2 + Math.sin(x * 0.03 + i * 0.5) * (20 + i * 3) * Math.cos(x * 0.006 + i); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 6; g.strokeRect(12, 12, w - 24, h - 24); g.lineWidth = 2; g.strokeRect(22, 22, w - 44, h - 44);
    // rosette
    g.save(); g.translate(130, h / 2); for (let i = 0; i < 24; i++) { g.rotate(Math.PI / 12); g.strokeStyle = 'rgba(255,240,200,.5)'; g.beginPath(); g.ellipse(0, 30, 16, 46, 0, 0, 7); g.stroke(); } g.restore();
    g.fillStyle = '#fff8e8'; g.font = '900 86px Mont'; g.textAlign = 'right'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 6; g.fillText(val, w - 46, h / 2 - 10);
    g.font = '800 30px Mont'; g.fillText('ТЕҢГЕ  ₸', w - 50, h / 2 + 62);
    
  });
}

export function create(renderer, env) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0a1022); scene.fog = new THREE.Fog(0x0a1022, 14, 34);
  scene.environment = env; scene.environmentIntensity = 0.5;
  const camera = new THREE.PerspectiveCamera(30, 1080 / 1920, 0.05, 200); camera.userData.fov0 = 30;
  const R = rng(55);
  // shop counter (wood + glass) of a small neighbourhood shop
  const wood = canvasTex(512, 256, (g, w, h) => { for (let i = 0; i < 12; i++) { g.fillStyle = `hsl(24,${40 + R() * 10}%,${26 + R() * 8}%)`; g.fillRect(0, i * 22, w, 22); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, i * 22, w, 2); } });
  const counter = new THREE.Group(); scene.add(counter);
  mesh(rbox(6, 1.0, 1.4, 0.04), new THREE.MeshStandardMaterial({ map: wood, roughness: 0.5 }), 0, 0.5, 0, counter);
  mesh(rbox(6.1, 0.06, 1.5, 0.02), mat(0x3a2a1c, { r: 0.25 }), 0, 1.03, 0, counter);
  // cash register with open drawer
  const reg = new THREE.Group(); reg.position.set(0.9, 1.06, -0.15); counter.add(reg);
  mesh(rbox(0.9, 0.18, 0.7, 0.04), mat(0x20242e, { m: 0.6, r: 0.35 }), 0, 0.09, 0, reg);
  const drawer = new THREE.Group(); reg.add(drawer);
  mesh(rbox(0.8, 0.1, 0.55, 0.02), mat(0x2b303c, { m: 0.6 }), 0, 0.05, 0, drawer);
  const slots = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#15181f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { g.fillStyle = ['#7fbf9a', '#c9a76a', '#8fb0d8', '#d98f8f'][i]; g.fillRect(8 + i * 62, 10, 54, 108); } });
  mesh(new THREE.PlaneGeometry(0.74, 0.48), new THREE.MeshStandardMaterial({ map: slots, roughness: 0.6 }), 0, 0.105, 0, drawer).rotation.x = -Math.PI / 2;
  const regTop = new THREE.Group(); regTop.position.set(0, 0.18, -0.15); reg.add(regTop);
  mesh(rbox(0.8, 0.28, 0.45, 0.05), mat(0x1a1e27, { m: 0.5, r: 0.35 }), 0, 0.14, 0, regTop);
  const disp = canvasTex(256, 96, (g, w, h) => { g.fillStyle = '#041a12'; g.fillRect(0, 0, w, h); g.fillStyle = '#4ade80'; g.font = '700 52px Mono'; g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillText('7 450 ₸', w - 12, h / 2 + 2); });
  const ds = mesh(new THREE.PlaneGeometry(0.42, 0.15), new THREE.MeshBasicMaterial({ map: disp, toneMapped: false, color: new THREE.Color(1.5, 1.5, 1.5) }), 0, 0.42, 0.08, regTop); ds.rotation.x = -0.3;
  mesh(new THREE.BoxGeometry(0.06, 0.25, 0.06), mat(0x1a1e27), 0, 0.3, 0.05, regTop);
  // dead card terminal with sign "ТЕК ҚОЛМА-ҚОЛ"
  const term = new THREE.Group(); term.position.set(-0.6, 1.06, 0.2); term.rotation.y = 0.35; counter.add(term);
  mesh(rbox(0.22, 0.06, 0.4, 0.03), mat(0x14171f, { m: 0.4 }), 0, 0.03, 0, term);
  const ts = mesh(new THREE.PlaneGeometry(0.17, 0.12), new THREE.MeshBasicMaterial({ color: 0x050608 }), 0, 0.062, -0.1, term); ts.rotation.x = -Math.PI / 2;
  const signT = canvasTex(512, 320, (g, w, h) => { g.fillStyle = '#c9a26a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(90,60,30,${R() * 0.12})`; g.fillRect(R() * w, R() * h, 40, 2); } g.fillStyle = '#1a1a1a'; g.font = '900 64px Mont'; g.textAlign = 'center'; g.save(); g.translate(w / 2, h / 2); g.rotate(-0.04); g.fillText('ТЕК', 0, -60); g.fillStyle = '#c4161c'; g.fillText('ҚОЛМА-ҚОЛ', 0, 20); g.fillStyle = '#1a1a1a'; g.font = '800 40px Mont'; g.fillText('ақша', 0, 84); g.restore(); });
  const sign = mesh(rbox(1.3, 0.8, 0.02, 0.01), [mat(0xb08a58), mat(0xb08a58), mat(0xb08a58), mat(0xb08a58), new THREE.MeshStandardMaterial({ map: signT, roughness: 0.9 }), mat(0xb08a58)], -1.15, 1.42, 0.2, counter); sign.rotation.set(-0.2, 0.15, 0.04);
  mesh(new THREE.BoxGeometry(0.04, 0.5, 0.04), mat(0x3a2a1c), -1.15, 1.1, 0.05, counter);
  // goods behind
  const shelf = new THREE.Group(); shelf.position.set(0, 0, -2.6); scene.add(shelf);
  mesh(new THREE.BoxGeometry(8, 3.2, 0.3), mat(0x1c2540, { r: 0.8 }), 0, 1.6, -0.3, shelf);
  const COLS = [0xe63946, 0xf4a261, 0x2a9d8f, 0xe9c46a, 0x457b9d, 0xffffff, 0x8ac926, 0x6a4c93, 0xffca3a];
  for (let lv = 0; lv < 4; lv++) { mesh(new THREE.BoxGeometry(7.6, 0.05, 0.5), mat(0x9aa6c0, { m: 0.5 }), 0, 0.5 + lv * 0.65, 0, shelf); for (let x = -3.6; x < 3.6; x += 0.24) { const t = R(); mesh(t < 0.5 ? new THREE.BoxGeometry(0.18, 0.28, 0.16) : new THREE.CylinderGeometry(0.07, 0.07, 0.32, 10), mat(COLS[Math.floor(R() * COLS.length)], { r: 0.4 }), x, 0.5 + lv * 0.65 + 0.17, 0, shelf); } }
  // shopkeeper + customer
  const keeper = person(1201, { top: 0x2a9d8f, female: true }); keeper.position.set(0.6, 0, -1.1); scene.add(keeper);
  const cust = person(1202, { top: 0x7a3e2a }); cust.position.set(-0.2, 0, 1.25); cust.rotation.y = Math.PI; scene.add(cust);
  const handNote = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.15), new THREE.MeshStandardMaterial({ map: noteTex('10 000', 150, 1), side: THREE.DoubleSide, roughness: 0.7 })); handNote.position.set(0, -0.36, 0.08); handNote.rotation.set(-1.2, 0, 0.3); cust.userData.aR.el.add(handNote);
  // stack of notes and coins on counter
  const notes = [noteTex('10 000', 150, 1), noteTex('5 000', 28, 2), noteTex('2 000', 200, 3), noteTex('1 000', 330, 4)];
  for (let i = 0; i < 14; i++) { const n = mesh(new THREE.BoxGeometry(0.32, 0.004, 0.16), [mat(0xddd8c8), mat(0xddd8c8), new THREE.MeshStandardMaterial({ map: notes[i % 4], roughness: 0.7 }), mat(0xddd8c8), mat(0xddd8c8), mat(0xddd8c8)], -0.1 + (R() - .5) * 0.02, 1.07 + i * 0.005, 0.35, counter); n.rotation.y = (R() - .5) * 0.3; }
  const coinM = new THREE.MeshPhysicalMaterial({ color: 0xd8b36a, metalness: 1, roughness: 0.25 });
  for (let i = 0; i < 10; i++) mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.008, 20), coinM, 0.25 + (R() - .5) * 0.25, 1.065 + (i % 4) * 0.009, 0.45 + (R() - .5) * 0.2, counter);
  // falling banknotes (slow motion)
  const flyers = [];
  for (let i = 0; i < 46; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.21, 8, 1), new THREE.MeshStandardMaterial({ map: notes[i % 4], side: THREE.DoubleSide, roughness: 0.65 }));
    m.castShadow = true; scene.add(m); flyers.push({ m, x: (R() - .5) * 4, z: -0.8 + R() * 3, y0: 3 + R() * 6, sp: 0.6 + R() * 0.5, ph: R() * 10, rs: (R() - .5) * 3 });
    const pos = m.geometry.attributes.position; m.userData.base = pos.array.slice();
  }
  // lights: warm practical lamp + cool rim
  scene.add(new THREE.HemisphereLight(0x8fb0ff, 0x1a1208, 0.4));
  const key = new THREE.SpotLight(0xffd59a, 90, 16, 0.6, 0.5, 1.6); key.position.set(-1.5, 5.5, 3); key.target.position.set(0, 1, 0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0003; scene.add(key, key.target);
  const rim = new THREE.PointLight(PAL.cyan, 14, 10, 2); rim.position.set(3, 2.5, -1.5); scene.add(rim);
  const bulb = mesh(new THREE.SphereGeometry(0.12, 16, 12), glow(0xffd59a, 5), 0.2, 3.3, 0.4, scene); const hl = sprite(0xffb060, 2.5, 0.8); hl.position.copy(bulb.position); scene.add(hl);
  mesh(new THREE.CylinderGeometry(0.005, 0.005, 2, 4), mat(0x111111), 0.2, 4.3, 0.4, scene);

  const keys = [
    [0.0, [1.4, 4.4, 6.6], [0, 1.6, 0], 30],
    [3.9, [0.7, 3.0, 4.2], [0, 1.35, 0.1], 30],
  ];
  function update(lt) {
    camPath(camera, keys, lt, t => t);
    drawer.position.z = 0.32 * easeOut(range(lt, 1.7, 2.1));
    pose(keeper, lt, 'give', { k: 0.4 + 0.3 * Math.sin(lt * 2) }); keeper.rotation.y = 0;
    pose(cust, lt, 'give', { k: smooth(range(lt, 1.5, 2.6)) });
    for (const f of flyers) {
      const tt = lt + f.ph; const y = f.y0 - (lt * f.sp * 0.9) % 8; // slow-mo fall loops
      f.m.position.set(f.x + Math.sin(tt * 1.3) * 0.35, 1.3 + ((y % 8) + 8) % 8 * 0.7 - 0.2, f.z + Math.cos(tt * 1.1) * 0.25);
      f.m.rotation.set(Math.sin(tt * 1.7) * 0.9, tt * f.rs * 0.4, Math.cos(tt * 1.3) * 0.6);
      const pos = f.m.geometry.attributes.position, b = f.m.userData.base; for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(b[i * 3] * 9 + tt * 4) * 0.025); pos.needsUpdate = true;
      f.m.visible = lt > 1.3 || f.y0 < 5;
    }
    return { bloom: 0.6, threshold: 0.85, vig: 1.05, warm: 0.25 };
  }
  return { scene, camera, update };
}
