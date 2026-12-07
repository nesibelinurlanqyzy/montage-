// Демонстрационные интерфейсы на экране смартфона (не скриншоты реальных приложений)
import { C, rr, txt, icon, glass, starburst, clamp, lerp, pr, eo3, eoBack, hash, font } from './draw.js';
export const SW = 600, SH = 1304;

function status(c) {
  txt(c, '9:41', 70, 46, { size: 26, weight: 700, align: 'center' });
  rr(c, 225, 20, 150, 44, 22); c.fillStyle = '#000'; c.fill();
  rr(c, 500, 36, 46, 20, 6); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); rr(c, 504, 40, 32, 12, 3); c.fillStyle = '#fff'; c.fill();
}
function bg(c, glowY = 0.85, k = 1) {
  c.fillStyle = '#0a0a0b'; c.fillRect(0, 0, SW, SH);
  const g = c.createRadialGradient(SW / 2, SH * glowY, 10, SW / 2, SH * glowY, SH * 0.7);
  g.addColorStop(0, `rgba(229,9,20,${0.45 * k})`); g.addColorStop(0.4, `rgba(120,11,20,${0.25 * k})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, 0, SW, SH);
}
const pop = (t, t0, d = 0.3) => eoBack(clamp((t - t0) / d), 1.2);
function header(c, s, sub) { txt(c, s, 40, 140, { size: 48, weight: 900, align: 'left', maxW: 520 }); if (sub) txt(c, sub, 40, 190, { size: 24, weight: 600, align: 'left', color: 'rgba(255,255,255,0.5)' }); }
function bar(c, x, y, w, h, col = 'rgba(255,255,255,0.14)') { rr(c, x, y, w, h, h / 2); c.fillStyle = col; c.fill(); }

const S = [];
// 0: экран блокировки
S[0] = (c, t) => {
  bg(c, 0.95, clamp(t / 0.5));
  txt(c, 'Дүйсенбі, 7 желтоқсан', 300, 210, { size: 26, weight: 600, color: 'rgba(255,255,255,0.75)' });
  txt(c, '19:46', 300, 330, { size: 170, weight: 800 });
  const p = pop(t, 0.9, 0.4);
  if (t > 0.9) {
    c.save(); c.translate(0, (1 - p) * -80); c.globalAlpha = clamp(p);
    glass(c, 30, 520, 540, 150, 34);
    rr(c, 52, 548, 92, 92, 22); c.fillStyle = '#1a0a0b'; c.fill(); starburst(c, 98, 594, 36, 0, 1, C.red, 10);
    txt(c, 'Claude', 164, 575, { size: 30, weight: 800, align: 'left' });
    txt(c, 'Бүгін не жасаймыз?', 164, 620, { size: 26, weight: 600, align: 'left', color: 'rgba(255,255,255,0.7)' });
    c.restore();
  }
};
// 1: расписание студента
S[1] = (c, t) => {
  bg(c, 1.0, 0.6); header(c, 'Кесте', 'Бүгінгі сабақтар');
  const rows = [['09:00', 'Лекция'], ['11:30', 'Семинар'], ['14:00', 'Кітапхана'], ['16:30', 'Курстық жұмыс'], ['19:00', 'Бос уақыт']];
  rows.forEach((r, i) => {
    const p = pop(t, 0.05 + i * 0.1, 0.3); if (p <= 0) return;
    c.save(); c.globalAlpha = clamp(p); c.translate((1 - p) * 120, 0);
    glass(c, 30, 250 + i * 150, 540, 122, 26, { lw: 2 });
    rr(c, 30, 250 + i * 150, 10, 122, 5); c.fillStyle = i === 4 ? C.red : 'rgba(229,9,20,0.5)'; c.fill();
    txt(c, r[0], 70, 296 + i * 150, { size: 28, weight: 800, align: 'left', color: C.red });
    txt(c, r[1], 70, 340 + i * 150, { size: 30, weight: 700, align: 'left' });
    c.restore();
  });
};
// 2: фриланс-дашборд (без сумм)
S[2] = (c, t) => {
  bg(c, 1, 0.7); header(c, 'Фриланс', 'Жобалар белсенділігі');
  glass(c, 30, 240, 540, 420, 30, { lw: 2 });
  const hs = [0.25, 0.38, 0.33, 0.52, 0.6, 0.72, 0.9];
  hs.forEach((h, i) => {
    const p = eo3(clamp((t - 0.2 - i * 0.12) / 0.5));
    const bh = 300 * h * p, x = 70 + i * 70;
    const g = c.createLinearGradient(0, 620 - bh, 0, 620); g.addColorStop(0, i === 6 ? '#ff3b44' : '#E50914'); g.addColorStop(1, '#780B14');
    rr(c, x, 620 - bh, 44, bh, 10); c.fillStyle = g; c.fill();
  });
  ['Монтаж', 'Дизайн', 'Сайт'].forEach((s, i) => { const p = pop(t, 0.8 + i * 0.15); if (p <= 0) return; c.save(); c.globalAlpha = clamp(p); rr(c, 30 + i * 182, 700, 165, 60, 30); c.fillStyle = i === 0 ? C.red : 'rgba(255,255,255,0.1)'; c.fill(); txt(c, s, 112 + i * 182, 731, { size: 24, weight: 700 }); c.restore(); });
  for (let i = 0; i < 3; i++) { const p = pop(t, 1.2 + i * 0.15); if (p <= 0) continue; c.save(); c.globalAlpha = clamp(p); glass(c, 30, 800 + i * 140, 540, 116, 24, { lw: 2 }); icon(c, ['film', 'cube', 'globe'][i], 92, 858 + i * 140, 54); txt(c, ['Жаңа жоба', 'Анимация', 'Лендинг'][i], 140, 838 + i * 140, { size: 28, weight: 800, align: 'left' }); bar(c, 140, 868 + i * 140, 260 - i * 40, 14); c.restore(); }
};
// 3: погружение — красная сетка
S[3] = (c, t) => {
  c.fillStyle = '#060606'; c.fillRect(0, 0, SW, SH);
  const k = clamp(t / 1.2);
  const g = c.createRadialGradient(300, 650, 0, 300, 650, 700); g.addColorStop(0, `rgba(229,9,20,${0.3 + 0.6 * k})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, 0, SW, SH);
  c.strokeStyle = `rgba(229,9,20,${0.5 + 0.4 * k})`; c.lineWidth = 2;
  for (let i = -10; i <= 10; i++) { c.beginPath(); c.moveTo(300, 650); c.lineTo(300 + i * 120, 1304); c.stroke(); c.beginPath(); c.moveTo(300, 650); c.lineTo(300 + i * 120, 0); c.stroke(); }
  for (let j = 0; j < 12; j++) { const z = ((j / 12 + t * 0.8) % 1); const r = Math.pow(z, 2.2) * 900; c.globalAlpha = z; c.strokeRect(300 - r * 0.46, 650 - r, r * 0.92, r * 2); }
  c.globalAlpha = 1;
  starburst(c, 300, 650, 60 + k * 40, t * 0.5, 1, '#ff2a33', 30);
};
// 4: видеоредактор
S[4] = (c, t) => {
  c.fillStyle = '#0c0c0d'; c.fillRect(0, 0, SW, SH); status(c);
  // превью
  const g = c.createLinearGradient(0, 100, 0, 560); g.addColorStop(0, '#2a0508'); g.addColorStop(1, '#0d0d10');
  rr(c, 24, 100, 552, 460, 20); c.fillStyle = g; c.fill();
  c.save(); rr(c, 24, 100, 552, 460, 20); c.clip();
  for (let i = 0; i < 5; i++) { const x = 300 + Math.sin(t * 1.5 + i) * 180, y = 330 + Math.cos(t * 1.1 + i * 2) * 120; const rg = c.createRadialGradient(x, y, 0, x, y, 120); rg.addColorStop(0, i % 2 ? 'rgba(229,9,20,0.7)' : 'rgba(255,255,255,0.35)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = rg; c.fillRect(24, 100, 552, 460); }
  // «цветокоррекция» — шторка
  const wx = 24 + 552 * (0.5 + 0.35 * Math.sin(t * 2));
  c.fillStyle = 'rgba(255,255,255,0.06)'; c.fillRect(wx, 100, 576 - wx, 460); c.fillStyle = '#fff'; c.fillRect(wx - 2, 100, 4, 460);
  c.restore();
  txt(c, '00:0' + Math.floor(3 + t) + ':' + String(Math.floor((t * 30) % 30)).padStart(2, '0'), 300, 600, { size: 24, weight: 700, color: 'rgba(255,255,255,0.7)' });
  // колёса цвета
  [['Жарық', 0.6], ['Контраст', 0.75], ['Қанықтық', 0.45]].forEach(([n, v], i) => {
    const y = 650 + i * 52; txt(c, n, 40, y, { size: 20, weight: 700, align: 'left', color: 'rgba(255,255,255,0.6)' });
    bar(c, 200, y - 6, 360, 12); const vv = v + 0.15 * Math.sin(t * 2 + i); bar(c, 200, y - 6, 360 * vv, 12, C.red);
    c.beginPath(); c.arc(200 + 360 * vv, y, 13, 0, 7); c.fillStyle = '#fff'; c.fill();
  });
  // таймлайн
  const tlY = 830; c.fillStyle = '#151517'; c.fillRect(0, tlY - 20, SW, 480);
  for (let tr = 0; tr < 3; tr++) {
    let x = -((t * 140 + tr * 60) % 190);
    for (let k = 0; k < 6; k++) {
      const w = 120 + hash(k + tr * 7) * 90; const y = tlY + 10 + tr * 110;
      const cg = c.createLinearGradient(x, y, x + w, y + 86);
      if (tr === 2) { cg.addColorStop(0, '#3a1013'); cg.addColorStop(1, '#5a0a10'); } else { cg.addColorStop(0, tr ? '#2b2b30' : '#7a0b14'); cg.addColorStop(1, tr ? '#1d1d21' : '#E50914'); }
      rr(c, x, y, w - 8, 86, 12); c.fillStyle = cg; c.fill();
      if (tr === 0) { c.fillStyle = 'rgba(255,255,255,0.18)'; for (let f = 0; f < 3; f++) c.fillRect(x + 10 + f * (w / 3.3), y + 12, w / 3.6, 62); }
      if (tr === 2) { c.strokeStyle = 'rgba(255,120,120,0.8)'; c.lineWidth = 2; c.beginPath(); for (let s = 0; s < w - 10; s += 6) c.lineTo(x + s, y + 43 + Math.sin(s * 0.3 + k) * 24 * hash(s + k)); c.stroke(); }
      x += w;
    }
  }
  // keyframes
  for (let k = 0; k < 5; k++) { const x = 60 + k * 120 - (t * 40 % 120); c.save(); c.translate(x, tlY + 350); c.rotate(Math.PI / 4); c.fillStyle = k === 2 ? C.red : '#fff'; c.fillRect(-10, -10, 20, 20); c.restore(); }
  // плейхед
  c.fillStyle = '#fff'; c.fillRect(298, tlY - 20, 4, 420); c.beginPath(); c.moveTo(286, tlY - 24); c.lineTo(314, tlY - 24); c.lineTo(300, tlY - 6); c.fill();
  // нижняя панель
  ['film', 'text', 'spark', 'pen'].forEach((n, i) => icon(c, n, 90 + i * 140, 1250, 44, i === 0 ? C.red : '#fff'));
};
// 5: анимация — граф кривых
S[5] = (c, t) => {
  c.fillStyle = '#0b0b0c'; c.fillRect(0, 0, SW, SH); status(c);
  header(c, 'Motion', 'Keyframes · Easing');
  c.strokeStyle = 'rgba(255,255,255,0.07)'; c.lineWidth = 1;
  for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(30, 260 + i * 60); c.lineTo(570, 260 + i * 60); c.stroke(); }
  const p = clamp(t / 1.2);
  c.strokeStyle = C.red; c.lineWidth = 6; c.beginPath(); c.moveTo(50, 900);
  c.bezierCurveTo(260, 900, 220, 300, 550 * 1, 300); c.save(); c.setLineDash([1400 * p, 2000]); c.stroke(); c.restore();
  [[50, 900], [550, 300]].forEach(([x, y]) => { c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.fillStyle = '#fff'; c.fillRect(-14, -14, 28, 28); c.restore(); });
  c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(50, 900); c.lineTo(260, 900); c.moveTo(550, 300); c.lineTo(220, 300); c.stroke();
  glass(c, 30, 1000, 540, 220, 30, { lw: 2 });
  ['cube', 'spark', 'globe'].forEach((n, i) => icon(c, n, 130 + i * 170, 1110, 80, i === 1 ? C.red : '#fff'));
};
// 6: видео с субтитрами
S[6] = (c, t, T) => {
  const g = c.createLinearGradient(0, 0, 0, SH); g.addColorStop(0, '#1a0204'); g.addColorStop(0.6, '#08080a'); g.addColorStop(1, '#2a0508');
  c.fillStyle = g; c.fillRect(0, 0, SW, SH);
  for (let i = 0; i < 26; i++) { const x = hash(i) * SW, y = 300 + hash(i + 9) * 700 + Math.sin(t + i) * 20, r = 20 + hash(i + 3) * 60; const rg = c.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, i % 3 ? 'rgba(229,9,20,0.5)' : 'rgba(255,255,255,0.3)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = rg; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
  status(c);
  const words = [['субтитрлер,', 15.42], ['эффектілер,', 16.36], ['тіпті', 17.02]];
  let cur = 0; words.forEach((w, i) => { if (T >= w[1]) cur = i; });
  const w = words[cur], p = pop(T, w[1], 0.25);
  font(c, 64, 900); const ww = c.measureText(w[0]).width + 50;
  c.save(); c.translate(300, 980); c.scale(0.85 + 0.15 * p, 0.85 + 0.15 * p);
  rr(c, -ww / 2, -50, ww, 100, 20); c.fillStyle = C.red; c.fill();
  txt(c, w[0], 0, 4, { size: 64, weight: 900, maxW: 520 });
  c.restore();
  // REC/плеер
  c.beginPath(); c.arc(60, 130, 12, 0, 7); c.fillStyle = C.red; c.fill(); txt(c, 'AUTO SUB', 84, 131, { size: 22, weight: 800, align: 'left' });
  bar(c, 40, 1220, 520, 8); bar(c, 40, 1220, 520 * ((T - 15.36) / 1.64), 8, C.red);
};
// 7: сборка сайта из запроса
S[7] = (c, t) => {
  c.fillStyle = '#0b0b0c'; c.fillRect(0, 0, SW, SH); status(c);
  const prompt = 'Заманауи сайт жасап бер';
  const n = Math.floor(clamp(t / 0.55) * prompt.length);
  const bp = clamp((t - 0.6) / 0.25);
  // поле запроса уходит вниз
  const iy = lerp(560, 1170, eo3(bp));
  glass(c, 30, iy, 540, 92, 46, { lw: 2 });
  txt(c, prompt.slice(0, n) + (t < 0.6 && Math.floor(t * 6) % 2 ? '|' : ''), 64, iy + 47, { size: 26, weight: 600, align: 'left', maxW: 420 });
  c.beginPath(); c.arc(522, iy + 46, 30, 0, 7); c.fillStyle = C.red; c.fill(); icon(c, 'play', 524, iy + 46, 26, '#fff');
  if (t < 0.6) return;
  const step = (k) => clamp((t - 0.6 - k * 0.14) / 0.3);
  const blk = (k, fn) => { const p = step(k); if (p <= 0) return; c.save(); c.globalAlpha = clamp(p * 1.4); c.translate(0, (1 - eo3(p)) * 70); fn(); c.restore(); };
  blk(0, () => { rr(c, 30, 100, 540, 70, 18); c.fillStyle = '#18181b'; c.fill(); txt(c, 'BRAND', 60, 136, { size: 26, weight: 900, align: 'left', color: C.red }); for (let i = 0; i < 3; i++) bar(c, 470, 122 + i * 12, 70, 6, '#fff'); });
  blk(1, () => { const g = c.createLinearGradient(30, 190, 570, 560); g.addColorStop(0, '#E50914'); g.addColorStop(1, '#2a0307'); rr(c, 30, 190, 540, 370, 26); c.fillStyle = g; c.fill(); c.beginPath(); c.arc(450, 330, 90, 0, 7); c.fillStyle = 'rgba(255,255,255,0.15)'; c.fill(); });
  blk(2, () => { txt(c, 'Жаңа деңгей', 60, 450, { size: 46, weight: 900, align: 'left' }); bar(c, 60, 490, 300, 14, 'rgba(255,255,255,0.6)'); });
  blk(3, () => { rr(c, 60, 515, 200, 30, 15); c.fillStyle = '#fff'; c.fill(); });
  for (let k = 0; k < 2; k++) blk(4 + k, () => { glass(c, 30 + k * 280, 590, 260, 300, 22, { lw: 2 }); const g = c.createLinearGradient(0, 600, 0, 760); g.addColorStop(0, k ? '#3a3a40' : '#780B14'); g.addColorStop(1, '#141416'); rr(c, 44 + k * 280, 604, 232, 150, 14); c.fillStyle = g; c.fill(); bar(c, 50 + k * 280, 790, 180, 14, '#fff'); bar(c, 50 + k * 280, 820, 130, 10); });
  blk(6, () => { rr(c, 30, 920, 540, 92, 46); c.fillStyle = C.red; c.fill(); txt(c, 'Бастау', 300, 967, { size: 32, weight: 800 }); });
  blk(7, () => { for (let k = 0; k < 3; k++) { glass(c, 30 + k * 184, 1040, 172, 110, 20, { lw: 2 }); icon(c, ['spark', 'globe', 'cube'][k], 116 + k * 184, 1095, 46); } });
};
// 8: портфолио
S[8] = (c, t) => {
  bg(c, 1, 0.5); status(c); header(c, 'Портфолио', 'Менің жұмыстарым');
  const names = ['film', 'cube', 'globe', 'text', 'spark', 'play'];
  for (let i = 0; i < 6; i++) {
    const p = pop(t, 0.1 + i * 0.12); if (p <= 0) continue;
    const x = 30 + (i % 2) * 280, y = 240 + Math.floor(i / 2) * 330;
    c.save(); c.globalAlpha = clamp(p); c.translate(x + 130, y + 150); c.scale(0.8 + 0.2 * p, 0.8 + 0.2 * p); c.translate(-x - 130, -y - 150);
    const g = c.createLinearGradient(x, y, x + 260, y + 300); g.addColorStop(0, i % 3 === 0 ? '#E50914' : i % 3 === 1 ? '#2b2b30' : '#780B14'); g.addColorStop(1, '#101012');
    rr(c, x, y, 260, 300, 26); c.fillStyle = g; c.fill(); icon(c, names[i], x + 130, y + 130, 80, '#fff');
    bar(c, x + 24, y + 240, 150, 14, 'rgba(255,255,255,0.8)'); bar(c, x + 24, y + 266, 100, 10);
    c.restore();
  }
};
// 9: тёмный экран (сцена 500 000)
S[9] = (c, t) => { c.fillStyle = '#050505'; c.fillRect(0, 0, SW, SH); starburst(c, 300, 652, 70, t * 0.3, 1, '#7a0b14', 20); };
// 10: приложение курса
S[10] = (c, t) => {
  bg(c, 0.0, 0.8); status(c);
  txt(c, 'CLAUDE', 40, 150, { size: 56, weight: 900, align: 'left', ls: 4 });
  txt(c, 'ҚАЗАҚША КУРС', 40, 205, { size: 34, weight: 900, align: 'left', color: C.red });
  const lessons = ['Claude-пен танысу', 'Видеомонтаж', 'Анимация', 'Субтитр мен эффект', 'Сайт жасау', 'Клиентпен жұмыс'];
  lessons.forEach((s, i) => {
    const p = pop(t, 0.2 + i * 0.5, 0.35); if (p <= 0) return;
    c.save(); c.globalAlpha = clamp(p); c.translate((1 - p) * 100, 0);
    glass(c, 30, 270 + i * 150, 540, 124, 26, { lw: 2 });
    c.beginPath(); c.arc(92, 332 + i * 150, 32, 0, 7); c.fillStyle = i < 2 ? C.red : 'rgba(255,255,255,0.1)'; c.fill();
    if (i < 2) icon(c, 'check', 92, 332 + i * 150, 34, '#fff', 0.12); else icon(c, 'play', 95, 332 + i * 150, 22, '#fff');
    txt(c, String(i + 1).padStart(2, '0'), 150, 314 + i * 150, { size: 22, weight: 800, align: 'left', color: C.red });
    txt(c, s, 150, 352 + i * 150, { size: 30, weight: 800, align: 'left', maxW: 380 });
    c.restore();
  });
  bar(c, 40, 1200, 520, 14); bar(c, 40, 1200, 520 * clamp(t / 6) * 0.9, 14, C.red);
};

export function drawScreen(c, si, lt, T) { c.save(); (S[si] || S[9])(c, lt, T); c.restore(); }
