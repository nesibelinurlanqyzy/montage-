import * as THREE from 'three';
import { rng, clamp, range, smooth, easeOut, easeInOut, backOut, lerp, PAL, mat, glow, rbox, mesh, canvasTex, redraw, rr, sprite, lightPool, person, holdPhone, pose, building, lamp, car, tree, iconAlert, spinner, noWifi, camPath } from '../lib.js';

function drawChat(g, w, h, t, mode) {
  // phone UI (messenger -> social feed)
  g.fillStyle = '#0b1222'; g.fillRect(0, 0, w, h);
  // status bar
  g.fillStyle = '#e9efff'; g.font = '600 26px Mont'; g.textBaseline = 'middle'; g.fillText('09:41', 34, 34);
  noWifi(g, w - 70, 36, 30); g.fillStyle = '#ff2a3d'; g.font = '700 20px Mont'; g.fillText('SOS', w - 140, 36);
  if (mode === 0) {
    g.fillStyle = '#121c33'; g.fillRect(0, 64, w, 92);
    g.fillStyle = '#38e8ff'; g.beginPath(); g.arc(62, 110, 28, 0, 7); g.fill(); g.fillStyle = '#0b1222'; g.font = '800 26px Mont'; g.textAlign = 'center'; g.fillText('А', 62, 112); g.textAlign = 'left';
    g.fillStyle = '#fff'; g.font = '700 28px Mont'; g.fillText('Анам', 104, 98); g.fillStyle = t % 1 < 0.5 ? '#ff5a6a' : '#ff2a3d'; g.font = '500 20px Mont'; g.fillText('байланыс жоқ…', 104, 128);
    const bub = (y, txt, me, st) => { g.font = '500 25px Mont'; const tw = g.measureText(txt).width + 44; const x = me ? w - tw - 24 : 24; rr(g, x, y, tw, 64, 26); g.fillStyle = me ? (st === 'err' ? '#3a1420' : '#1d6fe0') : '#1e2a44'; g.fill(); if (st === 'err') { g.strokeStyle = '#ff2a3d'; g.lineWidth = 3; g.stroke(); } g.fillStyle = '#fff'; g.fillText(txt, x + 22, y + 33); if (st === 'err') iconAlert(g, x - 26, y + 32, 18); if (st === 'send') spinner(g, x - 26, y + 32, 15, t * 1.5, '#9fb6d8'); };
    bub(190, 'Сәлем, қызым!', false); bub(272, 'Кешке келесің бе?', false); bub(380, 'Иә, 7-де барамын', true, t > 0.3 ? 'err' : 'send');
    bub(462, 'Нан алып барайын ба?', true, t > 1.2 ? 'err' : 'send');
    if (t > 1.6) bub(544, 'Естисің бе?', true, t > 2.4 ? 'err' : 'send');
    // error toast
    const k = range(t, 1.0, 1.3); if (k > 0) { g.globalAlpha = k; rr(g, 30, h - 250 + (1 - k) * 40, w - 60, 110, 26); g.fillStyle = '#2a0c14'; g.fill(); g.strokeStyle = '#ff2a3d'; g.lineWidth = 3; g.stroke(); iconAlert(g, 82, h - 195 + (1 - k) * 40, 26); g.fillStyle = '#fff'; g.font = '700 26px Mont'; g.fillText('Хабарлама жіберілмеді', 124, h - 212 + (1 - k) * 40); g.fillStyle = '#ff9aa5'; g.font = '500 21px Mont'; g.fillText('Желіге қосылу мүмкін емес', 124, h - 178 + (1 - k) * 40); g.globalAlpha = 1; }
    rr(g, 24, h - 110, w - 48, 70, 35); g.fillStyle = '#16203a'; g.fill();
  } else {
    // social feed: skeletons + spinner
    g.fillStyle = '#fff'; g.font = '800 34px Mont'; g.fillText('Лента', 30, 104);
    for (let i = 0; i < 6; i++) { g.fillStyle = '#1a2440'; g.beginPath(); g.arc(70 + i * 88, 175, 34, 0, 7); g.fill(); g.strokeStyle = '#2a3658'; g.lineWidth = 4; g.stroke(); }
    const sh = (Math.sin(t * 4) * 0.5 + 0.5) * 0.08;
    for (let j = 0; j < 2; j++) { const y = 240 + j * 420; g.fillStyle = `rgba(40,56,92,${0.6 + sh})`; g.beginPath(); g.arc(60, y + 30, 26, 0, 7); g.fill(); rr(g, 100, y + 14, 200, 18, 9); g.fill(); rr(g, 24, y + 70, w - 48, 300, 18); g.fill(); }
    spinner(g, w / 2, 520, 48, t * 1.4, '#38e8ff');
    g.fillStyle = 'rgba(5,10,22,.72)'; g.fillRect(0, 600, w, 170);
    iconAlert(g, w / 2, 650, 30); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '800 30px Mont'; g.fillText('Жүктелмеді', w / 2, 705); g.fillStyle = '#9fb0d0'; g.font = '500 22px Mont'; g.fillText('Интернет байланысын тексеріңіз', w / 2, 742); g.textAlign = 'left';
  }
}

export function create(renderer, env) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x07112a); scene.fog = new THREE.Fog(0x07112a, 18, 42);
  scene.environment = env; scene.environmentIntensity = 0.35;
  const camera = new THREE.PerspectiveCamera(32, 1080 / 1920, 0.1, 200); camera.userData.fov0 = 32;

  // ground: plaza tiles
  const tileTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#18233d'; g.fillRect(0, 0, w, h); g.strokeStyle = '#0e1628'; g.lineWidth = 4; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } const R = rng(3); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(255,255,255,${R() * 0.03})`; g.fillRect(R() * w, R() * h, 3, 3); } });
  tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping; tileTex.repeat.set(12, 12);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.35, metalness: 0.2 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  // road
  const road = mesh(new THREE.BoxGeometry(60, 0.02, 4), mat(0x0c1222, { r: 0.6 }), 0, 0.0, -7); road.receiveShadow = true;
  for (let i = -14; i < 14; i++) mesh(new THREE.BoxGeometry(0.9, 0.025, 0.1), glow(0xd8e2ff, 0.5), i * 2, 0.005, -7, scene);
  scene.add(road);
  const curb = mat(0x2a3656, { r: 0.5 }); mesh(new THREE.BoxGeometry(60, 0.12, 0.25), curb, 0, 0.06, -4.9, scene);
  // buildings row
  const R = rng(11);
  for (let i = 0; i < 9; i++) { const w = 2.2 + R() * 1.5, hh = 5 + R() * 9, d = 3; const b = building(100 + i, w, hh, d, { lit: 0.45 }); b.position.set(-11 + i * 2.9, 0, -11.5 - R() * 2); scene.add(b); }
  // shop front glow + cars
  for (let i = 0; i < 4; i++) { const c = car(40 + i); c.position.set(-6 + i * 3.6, 0, -7 + (i % 2 ? 0.9 : -0.9)); c.rotation.y = i % 2 ? Math.PI : 0; scene.add(c); }
  // lamps & trees
  const lamps = []; for (let i = 0; i < 4; i++) { const l = lamp(0xbfe6ff, 2.6); l.position.set(-6 + i * 4.2, 0, -4.4); scene.add(l); lamps.push(l); }
  for (let i = 0; i < 3; i++) { const tr = tree(70 + i, 1.4); tr.position.set(-7 + i * 7, 0, -3.8); scene.add(tr); }
  // benches
  // people with phones + floating alerts
  const alertTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = 'rgba(40,6,14,.75)'; rr(g, 18, 18, 220, 220, 60); g.fill(); g.strokeStyle = '#ff2a3d'; g.lineWidth = 8; g.stroke(); iconAlert(g, 128, 128, 62); });
  const loadTex = canvasTex(256, 256, (g, w, h) => {});
  const people = [];
  const spots = [[-3.2, 0.2], [-1.6, -1.6], [1.8, -0.8], [3.4, 0.9], [-4.8, -2.4], [0.4, 1.6], [5.2, -2.2], [-2.4, 2.4], [2.6, 2.8], [-5.6, 1.2]];
  spots.forEach(([x, z], i) => {
    const p = person(200 + i); p.position.set(x, 0, z); p.rotation.y = (rng(i + 9)() - 0.5) * 2.4; scene.add(p);
    const scm = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 0.85, 1.6), toneMapped: false }); holdPhone(p, scm);
    const al = new THREE.Sprite(new THREE.SpriteMaterial({ map: alertTex, transparent: true, depthWrite: false })); al.scale.set(0.55, 0.55, 1); al.position.set(x, 2.35, z); scene.add(al);
    const halo = sprite(PAL.red, 1.1, 0.3); halo.position.copy(al.position); scene.add(halo);
    p.userData.alert = al; p.userData.halo = halo; p.userData.scm = scm; p.userData.at = 0.4 + rng(i * 5 + 1)() * 2.6; people.push(p);
    lightPool(0x6fb8ff, 1.2, 0.25, scene).position.set(x + 0.1, 0.012, z + 0.2);
  });

  // HERO phone (foreground)
  const hero = new THREE.Group(); scene.add(hero);
  const ti = new THREE.MeshPhysicalMaterial({ color: 0x2a2f3a, metalness: 0.95, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 });
  mesh(rbox(1.04, 2.12, 0.1, 0.13, 4), ti, 0, 0, 0, hero);
  mesh(rbox(0.99, 2.07, 0.102, 0.11, 4), mat(0x05070c, { r: 0.1, m: 0.2 }), 0, 0, 0.002, hero);
  const scTex = canvasTex(540, 1120, (g, w, h) => drawChat(g, w, h, 0, 0));
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.97), new THREE.MeshBasicMaterial({ map: scTex, toneMapped: false, color: new THREE.Color(1.25, 1.25, 1.25) }));
  screen.position.z = 0.053; hero.add(screen);
  // rounded screen mask via alphaMap
  screen.material.alphaMap = canvasTex(128, 264, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; rr(g, 0, 0, w, h, 14); g.fill(); }); screen.material.transparent = true;
  mesh(rbox(0.26, 0.07, 0.01, 0.035), mat(0x000000, { r: 0.2 }), 0, 0.93, 0.058, hero); // dynamic island
  for (const [y, hgt] of [[0.45, 0.22], [0.2, 0.14], [0.02, 0.14]]) mesh(rbox(0.02, hgt, 0.04, 0.008), ti, -0.53, y, 0, hero);
  const heroGlow = lightPool(0x7fc4ff, 3.2, 0.4, scene);
  const redHalo = sprite(PAL.red, 3.4, 0.0); scene.add(redHalo);

  // lights
  scene.add(new THREE.HemisphereLight(0x5a7cff, 0x0a0f1e, 0.55));
  const key = new THREE.DirectionalLight(0x9fc0ff, 1.3); key.position.set(-8, 14, 9); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 40 }); key.shadow.bias = -0.0004; key.shadow.radius = 4; scene.add(key);
  const rim = new THREE.PointLight(0x38e8ff, 30, 12, 2); rim.position.set(3, 3, 4); scene.add(rim);
  const redL = new THREE.PointLight(PAL.red, 0, 10, 2); redL.position.set(0, 3, 3); scene.add(redL);

  function update(lt, t) {
    const mode = lt > 3.15 ? 1 : 0;
    redraw(scTex, (g, w, h) => drawChat(g, w, h, mode ? lt - 3.15 : Math.max(0, lt - 1.2), mode));
    // camera: orbit + push past hero phone into crowd
    const k = easeInOut(range(lt, 0, 5.2));
    const az = lerp(-0.55, 0.35, k), dist = lerp(11.5, 9.6, k);
    camera.position.set(Math.sin(az) * dist, lerp(6.4, 5.4, k), Math.cos(az) * dist + 1);
    camera.lookAt(lerp(0.2, -0.2, k), 0.2, -0.2); camera.fov = 32; camera.updateProjectionMatrix();
    // hero phone floats between camera and crowd (upper-centre of frame)
    camera.updateMatrixWorld();
    const ndc = new THREE.Vector3(0.2, 0.3 + Math.sin(lt * 1.2) * 0.01, 0.5).unproject(camera).sub(camera.position).normalize();
    hero.position.copy(camera.position).addScaledVector(ndc, 4.2);
    hero.quaternion.copy(camera.quaternion); hero.rotateY(-0.22 + Math.sin(lt * 0.7) * 0.05); hero.rotateX(-0.08); hero.rotateZ(0.08);
    const flip = mode ? backOut(range(lt, 3.15, 3.55)) : 0; 
    hero.scale.setScalar(0.48 * backOut(range(lt, 1.25, 1.75)) + 0.0001);
    heroGlow.position.set(hero.position.x, 0.02, hero.position.z);
    redHalo.position.copy(hero.position).add(new THREE.Vector3(0, 0, -0.4));
    const err = Math.max(range(lt, 2.2, 2.5) * (1 - range(lt, 2.9, 3.2)), range(lt, 3.6, 3.9));
    redHalo.material.color.setRGB(0.55 * err, 0.04 * err, 0.08 * err); redL.intensity = err * 7 * (0.8 + 0.2 * Math.sin(lt * 9));
    people.forEach((p, i) => {
      pose(p, lt, 'phone');
      const on = range(lt, p.userData.at, p.userData.at + 0.25);
      const al = p.userData.alert; al.material.opacity = on; const bounce = backOut(on); al.scale.setScalar(0.55 * bounce + 0.001); al.position.y = 2.35 + Math.sin(lt * 2 + i) * 0.05;
      p.userData.halo.material.opacity = on * (0.6 + 0.4 * Math.sin(lt * 7 + i));
      p.userData.scm.color.setRGB(lerp(0.6, 1.6, on), lerp(0.85, 0.25, on), lerp(1.6, 0.3, on));
      if (i % 3 === 0 && lt > p.userData.at) { p.userData.body.rotation.y = Math.sin(lt * 1.5 + i) * 0.4; }
    });
    lamps.forEach((l, i) => { const f = i === 1 ? (Math.sin(lt * 23) > 0.4 ? 0.3 : 1) : 1; l.userData.halo.material.opacity = f; });
    return { bloom: 0.75, threshold: 0.8, vig: 1.0 };
  }
  return { scene, camera, update };
}
