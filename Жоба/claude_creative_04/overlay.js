import { clamp, k01, sstep, eout, back, rrect, font } from './lib.js';

const CX = 472.5; // safe-zone horizontal centre
// *cyan*  ^orange^  #gold#
export const SUBS = [
  [0.05, 0.92, 'Елестетші,'],
  [0.92, 2.28, 'сенің телефоныңның ішінде'],
  [2.28, 3.38, 'кішкентай *қызметкерлер*'],
  [3.38, 4.35, 'жұмыс істеп жатыр.'],
  [4.54, 5.32, 'Біреуі сен үшін'],
  [5.32, 6.5, '*видео монтаждайды.*'],
  [6.62, 8.5, 'Екіншісі *анимация* жасайды.'],
  [8.68, 10.55, 'Үшіншісі *сайт* құрастырады.'],
  [10.72, 11.94, 'Ал сен оларға тек'],
  [11.94, 13.45, 'не істеу керектігін *айтасың.*'],
  [13.62, 15.0, 'Қызық естіледі, иә?'],
  [15.14, 17.38, 'Бірақ қазір *жасанды интеллект* арқылы'],
  [17.38, 18.95, 'мұның бәрін жасауға болады.'],
  [19.05, 20.78, 'Ол үшін саған бір ғана ^Claude^'],
  [20.78, 22.75, 'және *өз телефоның* жеткілікті.'],
  [22.88, 24.2, 'Мен тіпті ^Claude^ арқылы'],
  [24.2, 25.02, 'үйде отырып,'],
  [25.02, 26.65, '#500 000 ₸# таптым!'],
  [26.76, 28.72, 'Ал оны қалай дұрыс қолдану керектігін'],
  [28.72, 29.76, '*қазақша курсымда*'],
  [29.76, 31.5, 'қадам-қадамымен үйретемін.'],
  [31.6, 32.42, 'Курстың бағасы небәрі'],
  [32.42, 34.75, '#3 990 ₸#'],
  [34.84, 36.0, 'Ал #500 000# теңгені'],
  [36.0, 37.18, 'қалай тапқаным туралы'],
  [37.18, 38.44, 'жеке гайдымды саған'],
  [38.44, 39.5, '^сыйлыққа^ беремін!'],
  [39.6, 41.7, 'Толық ақпарат төмендегі сілтемеде.'],
];
const COL = { '*': '#38BDF8', '^': '#FF9500', '#': '#FFD166' };

function tokens(str) { // -> [{w, color}]
  const out = []; let cur = null;
  for (const raw of str.split(' ')) {
    let w = raw; let c = cur;
    const open = w[0]; if (COL[open] && !cur) { c = COL[open]; cur = c; w = w.slice(1); }
    let close = false; const last = w[w.length - 1]; const last2 = w.replace(/[.,!?]+$/, ''); const endMark = last2[last2.length - 1];
    if (cur && COL[endMark]) { w = last2.slice(0, -1) + w.slice(last2.length); close = true; }
    else if (cur && COL[last]) { w = w.slice(0, -1); close = true; }
    out.push({ w, color: c || '#FFFFFF' }); if (close) cur = null;
  }
  return out;
}

function drawSub(c, t) {
  const s = SUBS.find(s => t >= s[0] && t < s[1]); if (!s) return;
  const k = eout(k01(t, s[0], s[0] + 0.14)); const ko = 1 - k01(t, s[1] - 0.08, s[1]);
  const toks = tokens(s[2]); const fs = 52; c.font = font(fs, 800);
  const maxW = 740; const lines = [[]]; let lw = 0; const sp = c.measureText(' ').width;
  for (const tk of toks) { const w = c.measureText(tk.w).width; if (lw + w > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push({ ...tk, wd: w }); lw += w + sp; }
  const lh = 64; const cy = 1430; const top = cy - lines.length * lh / 2;
  const widths = lines.map(l => l.reduce((a, b) => a + b.wd, 0) + sp * (l.length - 1));
  const bw = Math.max(...widths) + 52, bh = lines.length * lh + 22;
  c.save(); c.globalAlpha = k * ko; c.translate(CX, cy); const sc = 0.92 + 0.08 * k; c.scale(sc, sc); c.translate(-CX, -cy);
  c.fillStyle = 'rgba(23,37,84,0.80)'; c.shadowColor = 'rgba(15,23,42,0.35)'; c.shadowBlur = 18; rrect(c, CX - bw / 2, top - 11, bw, bh, 26); c.fill(); c.shadowBlur = 0;
  c.strokeStyle = 'rgba(56,189,248,0.55)'; c.lineWidth = 2.5; rrect(c, CX - bw / 2, top - 11, bw, bh, 26); c.stroke();
  c.textBaseline = 'middle';
  lines.forEach((l, i) => { let x = CX - widths[i] / 2; const y = top + lh * i + lh / 2 + 2; for (const tk of l) { c.fillStyle = tk.color; c.fillText(tk.w, x, y); x += tk.wd + sp; } });
  c.restore();
}

function pill(c, text, cx, cy, size, t0, t1, t, style = 'blue') {
  if (t < t0 || t > t1) return;
  const k = back(k01(t, t0, t0 + 0.35)); const ko = 1 - k01(t, t1 - 0.2, t1);
  c.save(); c.font = font(size, 800); const w = c.measureText(text).width + size * 1.3, h = size * 1.75;
  c.globalAlpha = clamp(k01(t, t0, t0 + 0.15) * ko); c.translate(cx, cy); const s = Math.max(0.01, k) * (1 - 0.1 * (1 - ko)); c.scale(s, s);
  let bg, fg = '#fff', br = 'rgba(125,216,255,0.9)';
  if (style === 'blue') { bg = c.createLinearGradient(0, -h / 2, 0, h / 2); bg.addColorStop(0, '#3b82f6'); bg.addColorStop(1, '#1d4ed8'); }
  else if (style === 'navy') { bg = 'rgba(23,37,84,0.88)'; }
  else if (style === 'orange') { bg = c.createLinearGradient(0, -h / 2, 0, h / 2); bg.addColorStop(0, '#ffb340'); bg.addColorStop(1, '#ff8a00'); br = 'rgba(255,220,150,0.9)'; }
  else if (style === 'white') { bg = 'rgba(255,255,255,0.96)'; fg = '#172554'; br = 'rgba(56,189,248,0.9)'; }
  c.shadowColor = 'rgba(37,99,235,0.45)'; c.shadowBlur = 26; c.fillStyle = bg; rrect(c, -w / 2, -h / 2, w, h, h / 2); c.fill(); c.shadowBlur = 0;
  c.strokeStyle = br; c.lineWidth = 3; rrect(c, -w / 2, -h / 2, w, h, h / 2); c.stroke();
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 0, size * 0.04);
  c.restore();
}

function burst(c, x, y, r, lw) { c.save(); c.translate(x, y); c.strokeStyle = '#FF9500'; c.lineWidth = lw; c.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const rr = i % 3 === 0 ? r : r * 0.86; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.28, Math.sin(a) * r * 0.28); c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); c.stroke(); } c.restore(); }

function claudeLogo(c, cx, cy, s, a) {
  c.save(); c.globalAlpha = a; c.translate(cx, cy); c.scale(s, s);
  c.font = font(64, 800); const tw = c.measureText('Claude').width; const w = tw + 150, h = 112;
  c.shadowColor = 'rgba(56,189,248,0.6)'; c.shadowBlur = 30; c.fillStyle = 'rgba(255,255,255,0.97)'; rrect(c, -w / 2, -h / 2, w, h, h / 2); c.fill(); c.shadowBlur = 0;
  c.strokeStyle = '#7dd8ff'; c.lineWidth = 4; rrect(c, -w / 2, -h / 2, w, h, h / 2); c.stroke();
  burst(c, -w / 2 + 62, 0, 32, 9);
  c.fillStyle = '#172554'; c.textBaseline = 'middle'; c.fillText('Claude', -w / 2 + 108, 3);
  c.restore();
}

function giftIcon(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#fff';
  c.fillRect(-16, -6, 32, 22); c.fillRect(-19, -13, 38, 9); c.fillStyle = '#ff8a00'; c.fillRect(-3, -13, 6, 29);
  c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.ellipse(-7, -17, 7, 5, -0.5, 0, 7); c.ellipse(7, -17, 7, 5, 0.5, 0, 7); c.stroke(); c.restore();
}

export function drawOverlay(c, t, o) {
  const { W, H } = o; c.clearRect(0, 0, W, H);
  const badge = t > 26.7 && t < 39.45;
  const LY = badge ? 395 : 335;
  // scene labels
  pill(c, 'Видео монтаж', CX, LY, 50, 4.75, 6.5, t);
  pill(c, 'Анимациялық видео', CX, LY, 50, 6.75, 8.55, t);
  pill(c, 'Сайт жасау', CX, LY, 50, 8.85, 10.6, t);
  pill(c, 'Жасанды интеллект', CX, LY, 54, 15.55, 18.85, t);
  if (t > 15.9 && t < 18.85) { // request -> results
    const k = eout(k01(t, 15.9, 16.2)); const ko = 1 - k01(t, 18.6, 18.85);
    c.save(); c.globalAlpha = k * ko; c.font = font(36, 700); const tx = '«Маған видео жасап бер»'; const w = c.measureText(tx).width + 60;
    c.fillStyle = 'rgba(255,255,255,0.95)'; rrect(c, CX - w / 2, 448, w, 70, 35); c.fill(); c.fillStyle = '#172554'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tx, CX, 485); c.restore();
    const items = ['Видео', 'Анимация', 'Сайт']; items.forEach((s, i) => pill(c, s, CX + (i - 1) * 262, 1245, 38, 16.35 + i * 0.3, 18.85, t, i === 1 ? 'orange' : 'blue'));
  }
  pill(c, 'Бір ғана Claude', CX, LY, 56, 19.75, 22.7, t, 'white');
  pill(c, 'Өз телефоныңмен', CX, LY + 112, 48, 21.05, 22.7, t, 'blue');
  // scene 9
  pill(c, 'Claude арқылы тапқан табысым', CX, LY, 44, 23.0, 26.6, t, 'navy');
  if (t > 23.3 && t < 26.6) { c.save(); c.globalAlpha = k01(t, 23.3, 23.6) * (1 - k01(t, 26.4, 26.6)); c.font = font(26, 600); c.textAlign = 'center'; c.fillStyle = '#172554'; c.shadowColor = 'rgba(255,255,255,0.9)'; c.shadowBlur = 10; c.fillText('автордың жеке нәтижесі', CX, LY + 70); c.restore(); }
  // badge 500 000 ₸
  if (badge) {
    const k = back(k01(t, 26.7, 27.05)); const ko = 1 - k01(t, 39.25, 39.45);
    c.save(); c.globalAlpha = ko; c.translate(CX, 292); c.scale(k, k); c.font = font(38, 900); const tx = '500 000 ₸'; const w = c.measureText(tx).width + 120;
    c.fillStyle = 'rgba(23,37,84,0.9)'; rrect(c, -w / 2, -34, w, 68, 34); c.fill(); c.strokeStyle = '#FFD166'; c.lineWidth = 3; rrect(c, -w / 2, -34, w, 68, 34); c.stroke();
    c.fillStyle = '#FFD166'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tx, 22, 2); burst(c, -w / 2 + 40, 0, 18, 5); c.restore();
  }
  pill(c, 'Қазақша курс', CX, LY, 56, 26.95, 31.45, t, 'blue');
  pill(c, 'Қадам-қадамымен', CX, LY + 112, 44, 29.7, 31.45, t, 'orange');
  pill(c, 'Курстың бағасы', CX, LY, 54, 31.75, 34.75, t, 'navy');
  pill(c, 'ГАЙД СЫЙЛЫҚҚА', CX, LY, 60, 37.55, 39.45, t, 'orange');
  // final composition
  if (t > 39.5) {
    const a = k01(t, 39.5, 39.75);
    claudeLogo(c, CX, 322, 0.82 * back(k01(t, 39.5, 39.85)), a);
    pill(c, 'Қазақша курс', CX, 455, 52, 39.62, 99, t, 'navy');
    pill(c, '3 990 ₸', CX - 180, 1112, 46, 39.8, 99, t, 'blue');
    if (t > 39.9) { pill(c, '   Гайд сыйлыққа', CX + 150, 1112, 38, 39.9, 99, t, 'orange'); const k = back(k01(t, 39.9, 40.25)); if (k > 0.3) { c.save(); c.globalAlpha = clamp(k); giftIcon(c, CX + 150 - 152 * k, 1114, 0.9 * k); c.restore(); } }
    // CTA button
    if (t > 40.05) {
      const k = back(k01(t, 40.05, 40.4)); const pulse = 1 + 0.035 * Math.sin((t - 40.4) * 9) * (t > 40.4 ? 1 : 0);
      c.save(); c.translate(CX, 1240); c.scale(k * pulse, k * pulse); const w = 560, h = 100;
      c.shadowColor = 'rgba(37,99,235,0.6)'; c.shadowBlur = 34; const g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#3b82f6'); g.addColorStop(1, '#1d4ed8'); c.fillStyle = g; rrect(c, -w / 2, -h / 2, w, h, h / 2); c.fill(); c.shadowBlur = 0;
      c.strokeStyle = '#ffffff'; c.lineWidth = 4; rrect(c, -w / 2, -h / 2, w, h, h / 2); c.stroke();
      c.fillStyle = '#fff'; c.font = font(46, 800); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Толық ақпарат', -24, 2);
      // arrow down
      const ay = Math.sin(t * 8) * 6; c.strokeStyle = '#FFD166'; c.lineWidth = 8; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(w / 2 - 62, -20 + ay); c.lineTo(w / 2 - 62, 18 + ay); c.moveTo(w / 2 - 78, 4 + ay); c.lineTo(w / 2 - 62, 20 + ay); c.lineTo(w / 2 - 46, 4 + ay); c.stroke();
      c.restore();
    }
  }
  drawSub(c, t);
  if (o.debug) {
    const S = o.SAFE; c.save(); c.strokeStyle = 'rgba(255,0,0,0.9)'; c.lineWidth = 3; c.setLineDash([16, 10]); c.strokeRect(S.x0, S.y0, S.x1 - S.x0, S.y1 - S.y0); c.setLineDash([]);
    c.fillStyle = 'rgba(255,0,0,0.12)'; c.fillRect(0, 0, W, S.y0); c.fillRect(0, S.y1, W, H - S.y1); c.fillRect(0, S.y0, S.x0, S.y1 - S.y0); c.fillRect(S.x1, S.y0, W - S.x1, S.y1 - S.y0);
    for (const b of o.project()) { const out = b.x0 < S.x0 || b.x1 > S.x1 || b.y0 < S.y0 || b.y1 > S.y1; c.strokeStyle = out ? '#ff00ff' : '#00e676'; c.lineWidth = 3; c.strokeRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0); c.fillStyle = c.strokeStyle; c.font = '700 22px sans-serif'; c.fillText(b.n, b.x0 + 4, b.y0 + 22); }
    c.fillStyle = '#ff0000'; c.font = '700 34px monospace'; c.fillText('t=' + t.toFixed(2), 80, 220); c.restore();
  }
}
