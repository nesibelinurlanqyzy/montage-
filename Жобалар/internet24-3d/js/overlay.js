import { LINES, STAMPS } from './timeline.js';
import { clamp, easeOut, backOut, range, smooth, lerp } from './lib.js';

// Safe zone (CSS px on 1080x1920): top 14%, bottom 35%, sides 6%
export const SAFE = { x0: 65, x1: 1015, y0: 269, y1: 1248 };
const COL = { w: '#FFFFFF', c: '#38E8FF', y: '#FFC83A', r: '#FF3B4E' };
const SUB_Y = 1120; // subtitle baseline centre

function chunks(line) {
  // group words into chunks of <= 2-3 words / ~16 chars
  const out = []; let cur = [];
  for (const w of line.w) {
    const len = cur.reduce((a, x) => a + x[0].length + 1, 0);
    if (cur.length && (len + w[0].length > 17 || cur.length >= 3)) { out.push(cur); cur = []; }
    cur.push(w);
  }
  if (cur.length) out.push(cur);
  return out.map((c, i, arr) => ({ words: c, s: c[0][1], e: i < arr.length - 1 ? arr[i + 1][0][1] : line.e }));
}
const CH = LINES.map(l => ({ l, ch: chunks(l) }));

function drawSubtitle(g, t) {
  for (const { l, ch } of CH) {
    if (l.title || l.cta) continue;
    if (t < l.s - 0.02 || t > l.e + 0.05) continue;
    const c = ch.find(c => t >= c.s - 0.02 && t < c.e + 0.02); if (!c) continue;
    const ap = range(t, c.s - 0.02, c.s + 0.16);
    g.save();
    g.font = '900 66px Mont'; g.textAlign = 'left'; g.textBaseline = 'middle';
    // layout (wrap into lines within safe width 880)
    const words = c.words.map(w => ({ txt: w[0].toUpperCase(), at: w[1], col: w[2] || 'w', wd: g.measureText(w[0].toUpperCase()).width }));
    const sp = 28, maxW = 880; const rows = [[]]; let rw = 0;
    for (const w of words) { if (rw + w.wd > maxW && rows[rows.length - 1].length) { rows.push([]); rw = 0; } rows[rows.length - 1].push(w); rw += w.wd + sp; }
    const lh = 80, y0 = SUB_Y - (rows.length - 1) * lh / 2;
    // soft backdrop
    const bgA = 0.5 * ap; g.save(); g.translate(540, SUB_Y); g.scale(1, 0.32); const grd = g.createRadialGradient(0, 0, 30, 0, 0, 560);
    grd.addColorStop(0, `rgba(3,8,22,${bgA})`); grd.addColorStop(1, 'rgba(3,8,22,0)'); g.fillStyle = grd; g.fillRect(-560, -560, 1120, 1120); g.restore();
    rows.forEach((row, ri) => {
      const tw = row.reduce((a, w) => a + w.wd, 0) + sp * (row.length - 1); let x = 540 - tw / 2; const y = y0 + ri * lh;
      for (const w of row) {
        const wa = range(t, w.at - 0.06, w.at + 0.1); const active = t >= w.at - 0.05;
        const pop = active ? 1 + 0.12 * Math.sin(Math.PI * clamp((t - w.at + 0.05) / 0.25)) : 1;
        const col = active ? COL[w.col] : 'rgba(255,255,255,0.55)';
        g.save(); g.translate(x + w.wd / 2, y + (1 - easeOut(ap)) * 26); g.scale(pop, pop); g.globalAlpha = ap * (0.55 + 0.45 * wa);
        g.lineJoin = 'round'; g.lineWidth = 15; g.strokeStyle = 'rgba(2,6,18,0.85)'; g.strokeText(w.txt, -w.wd / 2, 0);
        if (active && w.col !== 'w') { g.shadowColor = COL[w.col]; g.shadowBlur = 26; }
        g.fillStyle = col; g.fillText(w.txt, -w.wd / 2, 0); g.restore();
        x += w.wd + sp;
      }
    });
    g.restore();
  }
}

// extruded "volumetric" text
function extrude(g, txt, x, y, depth, front, side, ang = 0.6) {
  for (let i = depth; i > 0; i--) { g.fillStyle = side(i / depth); g.fillText(txt, x + Math.cos(ang) * i, y + Math.sin(ang) * i); }
  g.fillStyle = front; g.fillText(txt, x, y);
}
function drawStamp(g, t) {
  for (const s of STAMPS) {
    if (t < s.s || t > s.e) continue;
    const k = range(t, s.s, s.s + 0.45), out = range(t, s.e - 0.25, s.e);
    const a = (1 - out);
    const col = COL[s.col];
    g.save();
    const cx = 540, cy = 560;
    const sc = lerp(0.6, 1, backOut(k)) * (1 + out * 0.25) * (1 + (t - s.s) * 0.03);
    g.translate(cx, cy); g.scale(sc, sc);
    // tilt: perspective-like skew that settles
    const tilt = (1 - easeOut(k)) * 0.35 + Math.sin(t * 1.3) * 0.02; g.transform(1, tilt * 0.25, -tilt * 0.4, 1, 0, 0);
    g.globalAlpha = a * clamp(k * 3);
    const bd = g.createRadialGradient(0, 0, 60, 0, 0, 380); bd.addColorStop(0, 'rgba(3,8,22,.7)'); bd.addColorStop(1, 'rgba(3,8,22,0)'); g.fillStyle = bd; g.fillRect(-400, -400, 800, 800);
    // ring HUD
    g.save(); g.rotate(t * 0.6); g.strokeStyle = col; g.globalAlpha *= 0.55; g.lineWidth = 3; g.setLineDash([18, 14]);
    g.beginPath(); g.arc(0, 0, 250, 0, Math.PI * 2 * easeOut(k)); g.stroke(); g.setLineDash([]); g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 278, -0.5, -0.5 + 1.2 * easeOut(k)); g.stroke(); g.restore();
    // big number with extrusion
    g.font = `900 ${s.big.length > 1 ? 300 : 340}px Mont`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const depth = 26; const ang = 0.9 + Math.sin(t * 0.8) * 0.15;
    g.shadowColor = col; g.shadowBlur = 0;
    extrude(g, s.big, 0, -20, depth, '#fff', f => `rgba(${s.col === 'y' ? '120,80,10' : s.col === 'c' ? '10,80,120' : '90,95,120'},${1 - f * 0.5})`, ang);
    g.save(); g.shadowBlur = 60; g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.35; g.fillStyle = col; g.fillText(s.big, 0, -20); g.restore();
    // pre + unit labels
    g.font = '800 50px Mont'; g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 24;
    if (s.pre) g.fillText(s.pre, 0, -250 + (1 - easeOut(range(t, s.s + 0.1, s.s + 0.5))) * 30);
    g.font = '900 64px Mont'; g.fillStyle = '#fff'; g.shadowBlur = 0;
    const uy = 200 + (1 - easeOut(range(t, s.s + 0.15, s.s + 0.55))) * 40;
    g.lineWidth = 10; g.strokeStyle = 'rgba(2,6,18,.8)'; g.strokeText(s.unit, 0, uy); g.fillText(s.unit, 0, uy);
    g.restore();
  }
}

// simulated clock (HUD) between 5.5s and 33s
const CLOCK = [[5.45, 0], [6.9, 60], [10.45, 300], [11.9, 3600], [16.08, 4 * 3600], [17.8, 6 * 3600], [22.62, 10 * 3600], [24.2, 12 * 3600], [26.42, 20 * 3600], [28.3, 24 * 3600]];
function simSeconds(t) {
  if (t <= CLOCK[0][0]) return 0; for (let i = 0; i < CLOCK.length - 1; i++) { const [a, va] = CLOCK[i], [b, vb] = CLOCK[i + 1]; if (t < b) return va + (vb - va) * smooth(range(t, a, b)); }
  return 24 * 3600;
}
function drawHud(g, t) {
  if (t < 5.4 || t > 33.0) return;
  const a = clamp(range(t, 5.4, 5.8)) * (1 - range(t, 32.5, 33.0));
  const sec = Math.floor(simSeconds(t)); const hh = String(Math.floor(sec / 3600)).padStart(2, '0'), mm = String(Math.floor(sec / 60) % 60).padStart(2, '0'), ss = String(sec % 60).padStart(2, '0');
  g.save(); g.globalAlpha = a; const x = 90, y = 300;
  const off = t < 26.4; const col = off ? COL.r : COL.y;
  rrect(g, x, y, 420, 74, 18); g.fillStyle = 'rgba(6,14,34,0.62)'; g.fill(); g.strokeStyle = off ? 'rgba(255,59,78,.55)' : 'rgba(255,200,58,.6)'; g.lineWidth = 2; g.stroke();
  // blinking dot
  g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 18; g.globalAlpha = a * (0.5 + 0.5 * (Math.sin(t * 6) > 0 ? 1 : 0.2));
  g.beginPath(); g.arc(x + 34, y + 37, 9, 0, 7); g.fill(); g.globalAlpha = a; g.shadowBlur = 0;
  g.font = '700 22px Mono'; g.fillStyle = 'rgba(220,232,255,.75)'; g.textBaseline = 'middle'; g.fillText(off ? 'ИНТЕРНЕТ ЖОҚ' : 'ИНТЕРНЕТСІЗ', x + 58, y + 24);
  g.font = '700 34px Mono'; g.fillStyle = '#fff'; g.fillText(`${hh}:${mm}:${ss}`, x + 58, y + 52);
  // 24h progress
  const p = sec / 86400; g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 250, y + 46, 150, 8); g.fillStyle = col; g.fillRect(x + 250, y + 46, 150 * p, 8);
  g.font = '600 18px Mono'; g.fillStyle = 'rgba(220,232,255,.6)'; g.fillText('24 САҒ', x + 250, y + 26);
  g.restore();
}
function rrect(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

function drawCTA(g, t) {
  if (t < 41.1) return;
  const L = [
    { txt: 'СЕН ДЕ ОСЫНДАЙ', at: 41.18, f: '800 58px Mont', col: '#fff' },
    { txt: 'ВИДЕОЛАР', at: 42.18, f: '900 118px Mont', col: COL.c, glow: true },
    { txt: 'ЖАСАҒЫҢ КЕЛСЕ', at: 42.68, f: '800 58px Mont', col: '#fff' },
  ];
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  let y = 560;
  const ys = [560, 680, 800];
  L.forEach((l, i) => {
    const k = range(t, l.at - 0.05, l.at + 0.4); if (k <= 0) return;
    g.save(); g.beginPath(); g.rect(0, ys[i] - 75, 1080, 150); g.clip();
    g.font = l.f; g.globalAlpha = k; const yy = ys[i] + (1 - easeOut(k)) * 110;
    if (l.glow) { g.shadowColor = l.col; g.shadowBlur = 40; }
    // letter-spacing reveal
    g.letterSpacing = `${lerp(18, 2, easeOut(k))}px`;
    g.fillStyle = l.col; g.fillText(l.txt, 540, yy); g.restore();
  });
  // divider line
  const kd = range(t, 43.3, 43.8); if (kd > 0) { g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(540 - 200 * easeOut(kd), 885); g.lineTo(540 + 200 * easeOut(kd), 885); g.stroke(); }
  g.font = '600 40px Mont'; const kt = range(t, 43.5, 43.9); g.globalAlpha = kt; g.fillStyle = 'rgba(230,238,255,.9)'; g.fillText('төмендегі', 540, 940 + (1 - easeOut(kt)) * 20);
  // button
  const kb = range(t, 44.15, 44.6);
  if (kb > 0) {
    const bw = 520, bh = 112, bx = 540 - bw / 2, by = 1000; const pulse = 1 + 0.03 * Math.sin((t - 44.6) * 6) * (t > 44.6 ? 1 : 0);
    g.save(); g.translate(540, by + bh / 2); g.scale(backOut(kb) * pulse, backOut(kb) * pulse); g.translate(-540, -(by + bh / 2)); g.globalAlpha = clamp(kb * 2);
    const gr = g.createLinearGradient(bx, by, bx + bw, by + bh); gr.addColorStop(0, '#FFD25A'); gr.addColorStop(1, '#FFAE1F');
    g.shadowColor = 'rgba(255,190,50,.8)'; g.shadowBlur = 50; rrect(g, bx, by, bw, bh, 56); g.fillStyle = gr; g.fill(); g.shadowBlur = 0;
    // sheen
    const sx = bx - 200 + ((t - 44.5) % 1.6) / 1.6 * (bw + 400); const sh = g.createLinearGradient(sx - 80, 0, sx + 80, 0); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(.5, 'rgba(255,255,255,.55)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
    g.save(); rrect(g, bx, by, bw, bh, 56); g.clip(); g.fillStyle = sh; g.fillRect(bx, by, bw, bh); g.restore();
    g.font = '900 56px Mont'; g.fillStyle = '#1a1205'; g.letterSpacing = '1px'; g.fillText('ТОЛЫҒЫРАҚ', 540, by + bh / 2 + 3);
    g.restore();
    // arrow chevrons pointing down
    const ka = range(t, 44.8, 45.2);
    for (let i = 0; i < 3; i++) {
      const ph = ((t * 1.6 - i * 0.22) % 1 + 1) % 1; const ay = 1158 + i * 26 + ph * 14;
      g.save(); g.globalAlpha = ka * (0.35 + 0.65 * Math.sin(ph * Math.PI)); g.strokeStyle = COL.y; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round';
      g.shadowColor = COL.y; g.shadowBlur = 16; g.beginPath(); g.moveTo(510, ay); g.lineTo(540, ay + 22); g.lineTo(570, ay); g.stroke(); g.restore();
    }
  }
  g.restore();
}

function drawClaude(g, t) {
  // small premium badge during "Сен жаңа ғана Claude жасаған анимацияны көрдің"
  if (t < 39.3 || t > 41.15) return;
  const k = range(t, 39.3, 39.7), o = range(t, 40.95, 41.15);
  g.save(); g.globalAlpha = k * (1 - o); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 150px Mont'; g.letterSpacing = `${lerp(40, 6, easeOut(k))}px`;
  g.shadowColor = COL.c; g.shadowBlur = 50; g.fillStyle = '#fff'; g.fillText('CLAUDE', 540, 560);
  g.shadowBlur = 0; g.font = '700 36px Mono'; g.letterSpacing = '10px'; g.fillStyle = COL.c; g.fillText('ANIMATION', 540, 670);
  g.restore();
}

export function drawOverlay(g, t, sc) {
  g.save(); g.scale(sc, sc);
  drawHud(g, t); drawStamp(g, t); drawClaude(g, t); drawSubtitle(g, t); drawCTA(g, t);
  if (window.__safe) { g.strokeStyle = 'rgba(255,0,255,.8)'; g.lineWidth = 3; g.strokeRect(SAFE.x0, SAFE.y0, SAFE.x1 - SAFE.x0, SAFE.y1 - SAFE.y0); }
  g.restore();
}
