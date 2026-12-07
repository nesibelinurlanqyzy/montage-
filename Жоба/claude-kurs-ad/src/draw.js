// Утилиты, 2D-хелперы, иконки
export const W = 1080, H = 1920;
export const SAFE = { x0: 65, x1: 880, y0: 250, y1: 1520, cx: 472.5 };
export const C = { black: '#080808', red: '#E50914', bord: '#780B14', white: '#FFFFFF', graph: '#191919' };
export const FONT = 'Montserrat';

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const pr = (t, a, b) => clamp((t - a) / (b - a));
export const eo3 = t => 1 - Math.pow(1 - t, 3);
export const eo5 = t => 1 - Math.pow(1 - t, 5);
export const eio3 = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const eoExpo = t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
export const eiExpo = t => t <= 0 ? 0 : Math.pow(2, 10 * t - 10);
export const eioExpo = t => t <= 0 ? 0 : t >= 1 ? 1 : t < .5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2;
export const eoBack = (t, s = 1.3) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
export function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }

export function rr(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

export function font(c, size, weight = 900) { c.font = `${weight} ${size}px ${FONT}`; }

// Текст: подгонка под ширину, свечение, масштаб
export function txt(c, s, x, y, o = {}) {
  const { size = 80, weight = 900, color = '#fff', align = 'center', alpha = 1, scale = 1, glow = 0,
    glowColor = C.red, ls = 0, maxW = 790, base = 'middle', shadow = 0 } = o;
  c.save();
  c.letterSpacing = ls + 'px';
  font(c, size, weight);
  let sz = size; const w = c.measureText(s).width;
  if (w > maxW) { sz = size * maxW / w; font(c, sz, weight); }
  c.globalAlpha = alpha; c.translate(x, y); c.scale(scale, scale);
  c.textAlign = align; c.textBaseline = base;
  if (color === C.red || color === '#E50914') { c.shadowColor = 'rgba(0,0,0,0.95)'; c.shadowBlur = 18; c.fillStyle = '#000'; c.fillText(s, 0, 3); }
  if (shadow) { c.shadowColor = 'rgba(0,0,0,0.85)'; c.shadowBlur = shadow; c.shadowOffsetY = 4; c.fillStyle = color; c.fillText(s, 0, 0); c.shadowOffsetY = 0; }
  if (glow) { c.shadowColor = glowColor; c.shadowBlur = glow; }
  c.fillStyle = color; c.fillText(s, 0, 0);
  c.restore();
  return sz;
}

export function measure(c, s, size, weight = 900, ls = 0) { c.save(); c.letterSpacing = ls + 'px'; font(c, size, weight); const w = c.measureText(s).width; c.restore(); return w; }

// Кинетическое слово: въезд снизу, рост из 0.8, «шлейф» motion blur
export function kword(c, s, x, y, t, t0, o = {}) {
  const dur = o.dur || 0.38;
  const p = pr(t, t0, t0 + dur);
  if (p <= 0) return;
  const e = eoBack(p, 1.2), a = eo3(pr(t, t0, t0 + dur * 0.6));
  const out = o.out ? pr(t, o.out, o.out + 0.25) : 0;
  const alpha = a * (1 - out) * (o.alpha ?? 1);
  if (alpha <= 0) return;
  const sc = (0.78 + 0.22 * e) * (1 - out * 0.1);
  const dy = (1 - eo3(p)) * (o.dy ?? 60) - out * 30;
  if (p < 1) for (let i = 3; i >= 1; i--) txt(c, s, x, y + dy + i * 16 * (1 - p), { ...o, alpha: alpha * 0.12 * (1 - p), scale: sc, glow: 0 });
  txt(c, s, x, y + dy, { ...o, alpha, scale: sc });
}

// Объёмный (экструдированный) текст с металлом и световым бликом
const off = document.createElement('canvas'); off.width = 1080; off.height = 520; const oc = off.getContext('2d');
export function extrude(c, s, x, y, o = {}) {
  const { size = 200, maxW = 780, depth = 14, face = 'metal', alpha = 1, scale = 1, sweep = -1, glow = 60 } = o;
  oc.clearRect(0, 0, off.width, off.height);
  oc.save(); oc.letterSpacing = '-2px'; font(oc, size, 900);
  let sz = size; const w = oc.measureText(s).width; if (w > maxW) { sz = size * maxW / w; font(oc, sz, 900); }
  oc.textAlign = 'center'; oc.textBaseline = 'middle';
  const cx = 540, cy = 260;
  // глубина
  for (let i = depth; i >= 1; i--) {
    const k = i / depth;
    oc.fillStyle = `rgb(${Math.round(lerp(120, 40, k))},${Math.round(lerp(11, 4, k))},${Math.round(lerp(20, 8, k))})`;
    oc.fillText(s, cx + i * 0.6, cy + i * 1.1);
  }
  // лицевая грань
  const g = oc.createLinearGradient(0, cy - sz * 0.45, 0, cy + sz * 0.45);
  if (face === 'metal') { g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, '#e6e6e9'); g.addColorStop(0.55, '#a9a9b0'); g.addColorStop(1, '#f4f4f6'); }
  else { g.addColorStop(0, '#ff4d55'); g.addColorStop(0.5, '#E50914'); g.addColorStop(0.56, '#b0060f'); g.addColorStop(1, '#ff2a33'); }
  oc.fillStyle = g; oc.fillText(s, cx, cy);
  // блик
  if (sweep >= 0 && sweep <= 1) {
    oc.globalCompositeOperation = 'source-atop';
    const sx = lerp(-200, 1280, sweep);
    const sg = oc.createLinearGradient(sx - 120, 0, sx + 120, 0);
    sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.9)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
    oc.fillStyle = sg; oc.fillRect(0, 0, off.width, off.height);
    oc.globalCompositeOperation = 'source-over';
  }
  oc.restore();
  c.save(); c.globalAlpha = alpha; c.translate(x, y); c.scale(scale, scale);
  if (glow) { c.shadowColor = 'rgba(229,9,20,0.9)'; c.shadowBlur = glow; }
  c.drawImage(off, -540, -260);
  c.restore();
}

// Логотип-«звезда» в стиле Claude (стилизованный)
const RAYS = [1, .74, .93, .68, .98, .8, .9, .7, 1, .78, .88, .72];
export function starburst(c, x, y, R, rot, prog, color = '#E50914', glow = 40) {
  c.save(); c.translate(x, y); c.rotate(rot);
  if (glow) { c.shadowColor = color; c.shadowBlur = glow; }
  c.fillStyle = color;
  const n = RAYS.length;
  for (let i = 0; i < n; i++) {
    const p = clamp(prog * n * 0.35 - i * 0.25 + 0.25);
    if (p <= 0) continue;
    const L = R * RAYS[i] * eoBack(p, 1.1), a = i / n * Math.PI * 2 + (i % 2) * 0.06;
    c.save(); c.rotate(a);
    const b = R * 0.085, tip = R * 0.045;
    c.beginPath(); c.moveTo(R * 0.05, -b); c.lineTo(L, -tip); c.arc(L, 0, tip, -Math.PI / 2, Math.PI / 2); c.lineTo(R * 0.05, b); c.closePath(); c.fill();
    c.restore();
  }
  c.beginPath(); c.arc(0, 0, R * 0.13 * clamp(prog * 3), 0, Math.PI * 2); c.fill();
  c.restore();
}

// Иконки (рисуются в квадрате s×s с центром x,y)
export function icon(c, name, x, y, s, col = C.red, lw = 0.07) {
  c.save(); c.translate(x, y); c.scale(s / 100, s / 100);
  c.strokeStyle = col; c.fillStyle = col; c.lineWidth = lw * 100; c.lineCap = 'round'; c.lineJoin = 'round';
  const L = (pts) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); };
  switch (name) {
    case 'cap':
      L([[-48, -10], [0, -32], [48, -10], [0, 12]]); c.closePath(); c.fill();
      L([[-28, 2], [-28, 26]]); c.stroke(); c.beginPath(); c.moveTo(-28, 22); c.quadraticCurveTo(0, 42, 28, 22); c.lineTo(28, 2); c.stroke();
      L([[42, -8], [42, 26]]); c.stroke(); c.beginPath(); c.arc(42, 30, 6, 0, 7); c.fill(); break;
    case 'cal':
      rr(c, -40, -34, 80, 74, 12); c.stroke(); L([[-40, -12], [40, -12]]); c.stroke();
      L([[-20, -44], [-20, -26]]); c.stroke(); L([[20, -44], [20, -26]]); c.stroke();
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { rr(c, -26 + i * 20, 2 + j * 18, 12, 10, 3); c.fill(); } break;
    case 'note':
      rr(c, -34, -42, 68, 84, 10); c.stroke(); [-20, -2, 16].forEach(yy => { L([[-20, yy], [20, yy]]); c.stroke(); }); L([[-20, 32], [4, 32]]); c.stroke(); break;
    case 'book':
      c.beginPath(); c.moveTo(0, -26); c.quadraticCurveTo(-24, -40, -46, -30); c.lineTo(-46, 34); c.quadraticCurveTo(-24, 24, 0, 38); c.quadraticCurveTo(24, 24, 46, 34); c.lineTo(46, -30); c.quadraticCurveTo(24, -40, 0, -26); c.closePath(); c.stroke(); L([[0, -26], [0, 38]]); c.stroke(); break;
    case 'tenge':
      L([[-34, -40], [34, -40]]); c.stroke(); L([[-34, -18], [34, -18]]); c.stroke(); L([[0, -18], [0, 44]]); c.stroke(); break;
    case 'chart':
      L([[-44, 40], [44, 40]]); c.stroke(); [[-30, 18], [-8, 0], [14, -14], [36, -34]].forEach(([bx, by]) => { rr(c, bx - 8, by, 16, 40 - by, 4); c.fill(); }); break;
    case 'film':
      rr(c, -44, -32, 88, 64, 10); c.stroke(); c.beginPath(); c.moveTo(-10, -16); c.lineTo(16, 0); c.lineTo(-10, 16); c.closePath(); c.fill(); break;
    case 'cube':
      L([[0, -44], [40, -22], [40, 22], [0, 44], [-40, 22], [-40, -22]]); c.closePath(); c.stroke(); L([[-40, -22], [0, 0], [40, -22]]); c.stroke(); L([[0, 0], [0, 44]]); c.stroke(); break;
    case 'globe':
      c.beginPath(); c.arc(0, 0, 42, 0, 7); c.stroke(); c.beginPath(); c.ellipse(0, 0, 18, 42, 0, 0, 7); c.stroke(); L([[-42, 0], [42, 0]]); c.stroke(); break;
    case 'text':
      L([[-38, -34], [38, -34]]); c.stroke(); L([[0, -34], [0, 38]]); c.stroke(); break;
    case 'spark':
      for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(6, -6, 0, -46); c.quadraticCurveTo(-6, -6, 0, 0); c.fill(); c.restore(); } break;
    case 'pen':
      c.beginPath(); c.moveTo(-36, 36); c.lineTo(-30, 14); c.lineTo(22, -38); c.lineTo(38, -22); c.lineTo(-14, 30); c.closePath(); c.stroke(); break;
    case 'play':
      c.beginPath(); c.moveTo(-22, -34); c.lineTo(34, 0); c.lineTo(-22, 34); c.closePath(); c.fill(); break;
    case 'gift':
      rr(c, -40, -10, 80, 50, 6); c.stroke(); rr(c, -46, -26, 92, 18, 5); c.stroke(); L([[0, -26], [0, 40]]); c.stroke();
      c.beginPath(); c.ellipse(-14, -36, 14, 9, 0.4, 0, 7); c.stroke(); c.beginPath(); c.ellipse(14, -36, 14, 9, -0.4, 0, 7); c.stroke(); break;
    case 'check':
      L([[-30, 2], [-8, 24], [32, -22]]); c.stroke(); break;
    case 'phone':
      rr(c, -26, -46, 52, 92, 12); c.stroke(); L([[-8, -36], [8, -36]]); c.stroke(); break;
  }
  c.restore();
}

// Стеклянная карточка
export function glass(c, x, y, w, h, r = 28, o = {}) {
  c.save();
  const g = c.createLinearGradient(x, y, x + w * 0.4, y + h);
  g.addColorStop(0, o.top || 'rgba(44,44,48,0.92)'); g.addColorStop(1, o.bot || 'rgba(16,16,18,0.94)');
  rr(c, x, y, w, h, r); c.fillStyle = g; c.fill();
  const b = c.createLinearGradient(x, y, x + w, y + h);
  b.addColorStop(0, 'rgba(255,80,90,0.95)'); b.addColorStop(0.5, 'rgba(229,9,20,0.25)'); b.addColorStop(1, 'rgba(229,9,20,0.8)');
  c.lineWidth = o.lw || 3; c.strokeStyle = b; c.stroke();
  // верхний блик
  rr(c, x + 3, y + 3, w - 6, h * 0.42, r - 3); const hg = c.createLinearGradient(0, y, 0, y + h * 0.42);
  hg.addColorStop(0, 'rgba(255,255,255,0.10)'); hg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = hg; c.fill();
  c.restore();
}

export function mkCanvas(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; }
