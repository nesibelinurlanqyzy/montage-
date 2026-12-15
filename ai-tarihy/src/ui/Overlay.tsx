// Экрандағы жазулар: динамикалық субтитр, үлкен жыл, пилюля-белгі, әйнек карточка.
// Барлығы Instagram Reels safe zone ішінде.
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT, SAFE} from '../theme';
import {ease, clamp01} from '../lib';

export type Word = {w: string; s: number; e: number; key?: boolean};

export const stroke = (px: number, color = '#141010') =>
  // қалың контур (референстегідей)
  Array.from({length: 16}, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return `${(Math.cos(a) * px).toFixed(1)}px ${(Math.sin(a) * px).toFixed(1)}px 0 ${color}`;
  }).join(',');

// Montserrat 900 бас әріптің шамамен ені (em бірлігінде) — мәтін экранға сыяды ма, тексеру үшін
const NARROW = /[ІіIilj1.,:!'·½ ]/;
const WIDE = /[ШЩЖМЮWMФЫ]/i;
export const fitW = (text: string) =>
  [...text].reduce((a, ch) => a + (NARROW.test(ch) ? 0.34 : WIDE.test(ch) ? 0.95 : /[0-9]/.test(ch) ? 0.66 : ch === ch.toUpperCase() ? 0.74 : 0.62), 0);

// Субтитр: 1–3 сөзден топ, ақ мәтін, кілт сөздер сары, pop + scale
export const Subtitles: React.FC<{words: Word[]; y?: number; hide?: (t: number) => boolean}> = ({words, y = 1280, hide}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  if (hide && hide(t)) return null;
  // топтарға бөлу: максимум 3 сөз / 18 әріп, пауза > 0.35 — жаңа топ
  const groups: Word[][] = [];
  let cur: Word[] = [];
  words.forEach((w, i) => {
    const prev = words[i - 1];
    const len = cur.reduce((a, b) => a + b.w.length, 0) + w.w.length;
    if (cur.length && (cur.length >= 3 || len > 15 || (prev && w.s - prev.e > 0.35) || /[.!?…]$/.test(prev?.w || ''))) {
      groups.push(cur);
      cur = [];
    }
    cur.push(w);
  });
  if (cur.length) groups.push(cur);
  const g = groups.find((gr, i) => {
    const end = groups[i + 1] ? Math.min(groups[i + 1][0].s, gr[gr.length - 1].e + 0.5) : gr[gr.length - 1].e + 0.6;
    return t >= gr[0].s - 0.05 && t < end;
  });
  if (!g) return null;
  // бір жол сыйса — бір жол; шрифт 70 px-тен кішірейетін болса — екі қысқа жолға бөлеміз
  const safeW = SAFE.right - SAFE.left - 20;
  const MIN = 70;
  const lineFs = (ws: Word[]) => Math.min(84, safeW / (fitW(ws.map((w) => w.w.replace(/[,.]$/, '')).join(' ')) + 0.02));
  let lines: Word[][] = [g];
  if (lineFs(g) < MIN && g.length > 1) {
    let best = 1, bestD = 1e9;
    for (let k = 1; k < g.length; k++) {
      const d = Math.abs(fitW(g.slice(0, k).map((w) => w.w).join(' ')) - fitW(g.slice(k).map((w) => w.w).join(' ')));
      if (d < bestD) { bestD = d; best = k; }
    }
    lines = [g.slice(0, best), g.slice(best)];
  }
  const fs = Math.max(56, Math.min(...lines.map(lineFs)));
  const lh = fs * 1.12;
  // екі жол болса — жоғары көтереміз, төменгі шекара safe zone-нан шықпайды
  const top = y + (84 - fs) / 2 - (lines.length - 1) * lh;
  return (
    <div style={{position: 'absolute', left: SAFE.left, width: SAFE.right - SAFE.left, top}}>
      {lines.map((ln, li) => (
        <div key={li} style={{display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', gap: `0 ${fs * 0.34}px`, height: lh}}>
          {ln.map((w, i) => {
            const a = clamp01((t - w.s + 0.05) / 0.16);
            const active = t >= w.s - 0.03 && t < w.e + 0.08;
            const sc = (0.55 + 0.45 * ease.back(a)) * (active ? 1.04 : 1);
            return (
              <span
                key={i}
                style={{
                  fontFamily: FONT, fontWeight: 900, fontSize: fs, lineHeight: 1.12, letterSpacing: -0.5,
                  color: w.key ? C.yellow : C.white, opacity: a,
                  transform: `scale(${sc}) translateY(${(1 - a) * 18}px)`, display: 'inline-block',
                  textShadow: `${stroke(6)}, 0 10px 24px rgba(0,0,0,0.45)`,
                }}
              >
                {w.w.replace(/[,.]$/, '')}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

// Үлкен көлемді жыл/атау (референстегі «1986» сияқты)
export const BigTitle: React.FC<{text: string; from: number; to: number; y?: number; size?: number; color?: string; sub?: string; subColor?: string}> = ({
  text, from, to, y = 300, size = 190, color = C.yellow, sub, subColor = C.red,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  if (t < from - 0.01 || t > to + 0.4) return null;
  const a = ease.back(clamp01((t - from) / 0.45));
  const out = clamp01((t - to) / 0.35);
  const sa = ease.back(clamp01((t - from - 0.25) / 0.4));
  const ext = Array.from({length: 10}, (_, i) => `0 ${i + 1}px 0 #8a5a00`).join(',');
  const fs = Math.min(size, (SAFE.right - SAFE.left - 30) / fitW(text));
  return (
    <div style={{position: 'absolute', left: SAFE.left, width: SAFE.right - SAFE.left, top: y, textAlign: 'center', opacity: 1 - out, transform: `translateY(${-out * 40}px)`}}>
      <div
        style={{
          fontFamily: FONT, fontWeight: 900, fontSize: fs, lineHeight: 1, color, letterSpacing: -2, whiteSpace: 'nowrap',
          transform: `scale(${0.3 + 0.7 * a}) rotate(${(1 - a) * -6}deg)`, display: 'inline-block',
          textShadow: `${stroke(9)}, ${ext}, 0 22px 40px rgba(0,0,0,0.5)`,
        }}
      >
        {text}
      </div>
      {sub && (
        <div style={{marginTop: 26, display: 'flex', justifyContent: 'center'}}>
          <Pill text={sub} color={subColor} scale={sa} />
        </div>
      )}
    </div>
  );
};

export const Pill: React.FC<{text: string; color?: string; scale?: number; size?: number}> = ({text, color = C.red, scale = 1, size = 44}) => (
  <div
    style={{
      background: color, color: '#fff', fontFamily: FONT, fontWeight: 800, fontSize: size, padding: '10px 34px', borderRadius: 999,
      transform: `scale(${scale})`, boxShadow: '0 8px 22px rgba(0,0,0,0.35), inset 0 -4px 0 rgba(0,0,0,0.18)', whiteSpace: 'nowrap', letterSpacing: 0.5,
    }}
  >
    {text}
  </div>
);

// Күңгірт әйнек ақпарат карточкасы
export const InfoCard: React.FC<{title: string; lines?: string[]; from: number; to: number; y?: number; accent?: string}> = ({
  title, lines = [], from, to, y = 300, accent = C.yellow,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  if (t < from || t > to + 0.4) return null;
  const a = ease.back(clamp01((t - from) / 0.4));
  const out = clamp01((t - to) / 0.3);
  return (
    <div style={{position: 'absolute', left: 0, width: 1080 - 120, top: y, display: 'flex', justifyContent: 'center', opacity: 1 - out}}>
      <div
        style={{
          background: 'rgba(16,18,24,0.72)', border: '3px solid rgba(255,255,255,0.18)', borderRadius: 28, padding: '22px 44px',
          transform: `scale(${0.6 + 0.4 * a})`, opacity: a, textAlign: 'center', backdropFilter: 'blur(10px)', boxShadow: '0 16px 40px rgba(0,0,0,0.4)',
        }}
      >
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 64, color: accent, lineHeight: 1.05}}>{title}</div>
        {lines.map((l, i) => (
          <div key={i} style={{fontFamily: FONT, fontWeight: 700, fontSize: 34, color: '#fff', marginTop: 8, opacity: 0.92}}>{l}</div>
        ))}
      </div>
    </div>
  );
};

// Тексеру үшін ғана: safe zone сызықтары (дайын видеода көрсетілмейді)
export const SafeGuides: React.FC = () => (
  <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
    <div style={{position: 'absolute', left: SAFE.left, top: SAFE.top, width: SAFE.right - SAFE.left, height: SAFE.bottom - SAFE.top, border: '4px dashed #00ff88'}} />
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: SAFE.top, background: 'rgba(255,0,80,0.18)'}} />
    <div style={{position: 'absolute', left: 0, top: SAFE.bottom, width: 1080, height: 1920 - SAFE.bottom, background: 'rgba(255,0,80,0.18)'}} />
    <div style={{position: 'absolute', left: SAFE.right, top: SAFE.top, width: 1080 - SAFE.right, height: SAFE.bottom - SAFE.top, background: 'rgba(255,0,80,0.18)'}} />
  </div>
);
