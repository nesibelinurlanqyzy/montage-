// Canvas-generated textures: building windows, hologram UI screens, soft dots.
import * as THREE from 'three';
import {rng} from '../timeline';

const canvas = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!] as const;
};

export function windowTexture(seed: number, palette: 'gray' | 'purple') {
  const [c, g] = canvas(128, 512);
  const r = rng(seed);
  g.fillStyle = '#000';
  g.fillRect(0, 0, 128, 512);
  const cols = 8;
  const rows = 48;
  const purple = ['#b06bff', '#7c5cff', '#d9a8ff', '#5ec8ff', '#ff7ad9'];
  for (let y = 0; y < rows; y++) {
    const floorLit = r() < 0.75;
    for (let x = 0; x < cols; x++) {
      if (!floorLit || r() < 0.45) continue;
      const b = 0.25 + r() * 0.75;
      if (palette === 'gray') {
        const v = Math.floor(150 + 105 * b);
        g.fillStyle = `rgba(${v},${v},${Math.min(255, v + 12)},${b})`;
      } else {
        g.fillStyle = purple[Math.floor(r() * purple.length)];
        g.globalAlpha = b;
      }
      g.fillRect(x * 16 + 3, y * (512 / rows) + 2, 10, 512 / rows - 5);
      g.globalAlpha = 1;
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

export function dotTexture() {
  const [c, g] = canvas(64, 64);
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.35, 'rgba(255,255,255,0.45)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export function glowTexture(inner = 'rgba(190,120,255,0.9)', outer = 'rgba(80,20,160,0)') {
  const [c, g] = canvas(256, 256);
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, inner);
  grd.addColorStop(1, outer);
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

// ---------- hologram screens ----------
export type HoloKind = 'video' | 'image' | 'web' | 'wave' | 'code' | 'chip' | 'gate';

const LINE = 'rgba(226,200,255,1)';
const SOFT = 'rgba(190,140,255,0.55)';
const ACC = 'rgba(255,255,255,1)';

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

export function holoTexture(kind: HoloKind, aspect: number, seed: number) {
  const W = 640;
  const H = Math.round(W / aspect);
  const [c, g] = canvas(W, H);
  const r = rng(seed);
  const pad = 18;
  // glass body
  const body = g.createLinearGradient(0, 0, W, H);
  body.addColorStop(0, 'rgba(150,90,255,0.30)');
  body.addColorStop(0.5, 'rgba(90,40,200,0.14)');
  body.addColorStop(1, 'rgba(170,110,255,0.28)');
  roundRect(g, pad, pad, W - pad * 2, H - pad * 2, 26);
  g.fillStyle = body;
  g.fill();
  // glowing frame
  g.shadowColor = 'rgba(176,100,255,1)';
  g.shadowBlur = 16;
  g.lineWidth = 4;
  g.strokeStyle = LINE;
  g.stroke();
  g.shadowBlur = 10;

  // corner brackets
  g.lineWidth = 6;
  g.strokeStyle = ACC;
  const b = 34;
  for (const [x, y, dx, dy] of [
    [pad + 6, pad + 6, 1, 1],
    [W - pad - 6, pad + 6, -1, 1],
    [pad + 6, H - pad - 6, 1, -1],
    [W - pad - 6, H - pad - 6, -1, -1],
  ]) {
    g.beginPath();
    g.moveTo(x, y + dy * b);
    g.lineTo(x, y);
    g.lineTo(x + dx * b, y);
    g.stroke();
  }

  if (kind !== 'gate') {
    // window header
    g.fillStyle = SOFT;
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.arc(pad + 34 + i * 22, pad + 30, 6, 0, Math.PI * 2);
      g.fill();
    }
    g.fillRect(pad + 110, pad + 26, W * 0.35, 8);
  }
  const cx = W / 2;
  const cy = H / 2 + 14;
  const s = Math.min(W, H);
  g.strokeStyle = LINE;
  g.fillStyle = LINE;
  g.lineWidth = 5;
  g.lineJoin = 'round';
  g.lineCap = 'round';

  if (kind === 'video') {
    g.beginPath();
    g.arc(cx, cy - 18, s * 0.2, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.moveTo(cx - s * 0.06, cy - 18 - s * 0.1);
    g.lineTo(cx + s * 0.11, cy - 18);
    g.lineTo(cx - s * 0.06, cy - 18 + s * 0.1);
    g.closePath();
    g.fill();
    const y = H - pad - 46;
    g.fillStyle = SOFT;
    g.fillRect(pad + 40, y, W - pad * 2 - 80, 6);
    g.fillStyle = ACC;
    g.fillRect(pad + 40, y, (W - pad * 2 - 80) * 0.62, 6);
    g.beginPath();
    g.arc(pad + 40 + (W - pad * 2 - 80) * 0.62, y + 3, 11, 0, Math.PI * 2);
    g.fill();
  } else if (kind === 'image') {
    const fw = W * 0.6;
    const fh = H * 0.48;
    roundRect(g, cx - fw / 2, cy - fh / 2 - 10, fw, fh, 14);
    g.stroke();
    g.beginPath();
    g.moveTo(cx - fw / 2 + 14, cy + fh / 2 - 24);
    g.lineTo(cx - fw * 0.12, cy - fh * 0.08);
    g.lineTo(cx + fw * 0.06, cy + fh * 0.14);
    g.lineTo(cx + fw * 0.2, cy + fh * 0.02);
    g.lineTo(cx + fw / 2 - 14, cy + fh / 2 - 24);
    g.stroke();
    g.beginPath();
    g.arc(cx + fw * 0.24, cy - fh * 0.24, 18, 0, Math.PI * 2);
    g.fill();
    // sparkle = generated
    const sx = cx + fw / 2 + 4;
    const sy = cy - fh / 2 - 8;
    g.beginPath();
    g.moveTo(sx, sy - 26);
    g.quadraticCurveTo(sx, sy, sx + 26, sy);
    g.quadraticCurveTo(sx, sy, sx, sy + 26);
    g.quadraticCurveTo(sx, sy, sx - 26, sy);
    g.quadraticCurveTo(sx, sy, sx, sy - 26);
    g.fillStyle = ACC;
    g.fill();
  } else if (kind === 'web') {
    const x0 = pad + 40;
    const w = W - pad * 2 - 80;
    roundRect(g, x0, pad + 64, w, H - pad * 2 - 100, 12);
    g.stroke();
    g.fillStyle = SOFT;
    g.fillRect(x0 + 20, pad + 92, w * 0.4, 18);
    g.fillRect(x0 + 20, pad + 126, w * 0.6, 10);
    g.fillRect(x0 + 20, pad + 146, w * 0.5, 10);
    g.fillStyle = 'rgba(200,150,255,0.35)';
    for (let i = 0; i < 3; i++) g.fillRect(x0 + 20 + i * (w - 40) / 3, H - pad - 110, (w - 40) / 3 - 14, 60);
    g.fillStyle = ACC;
    g.font = `700 ${Math.round(s * 0.2)}px Unbounded, sans-serif`;
    g.textAlign = 'right';
    g.fillText('</>', x0 + w - 20, pad + 64 + s * 0.24);
  } else if (kind === 'wave') {
    const n = 34;
    const w = W - pad * 2 - 90;
    for (let i = 0; i < n; i++) {
      const env = Math.sin((i / (n - 1)) * Math.PI);
      const hgt = (0.15 + 0.85 * r()) * env * H * 0.3 + 6;
      const x = pad + 45 + (i * w) / (n - 1);
      g.fillStyle = i % 5 === 0 ? ACC : LINE;
      roundRect(g, x - 4, cy - hgt, 8, hgt * 2, 4);
      g.fill();
    }
  } else if (kind === 'code') {
    g.font = `700 ${Math.round(s * 0.16)}px Unbounded, sans-serif`;
    g.fillStyle = ACC;
    g.textAlign = 'left';
    g.fillText('{ }', pad + 40, pad + 60 + s * 0.16);
    for (let i = 0; i < 6; i++) {
      const ind = [0, 1, 2, 2, 1, 0][i] * 34;
      g.fillStyle = i % 2 ? SOFT : 'rgba(220,180,255,0.85)';
      g.fillRect(pad + 50 + ind, pad + 110 + s * 0.12 + i * 26, (0.25 + r() * 0.45) * W, 11);
    }
  } else if (kind === 'chip' || kind === 'gate') {
    const cs = kind === 'gate' ? W * 0.5 : s * 0.42;
    const ccy = kind === 'gate' ? H * 0.42 : cy;
    g.lineWidth = kind === 'gate' ? 7 : 5;
    roundRect(g, cx - cs / 2, ccy - cs / 2, cs, cs, 18);
    g.stroke();
    for (let i = 0; i < 4; i++) {
      const o = -cs * 0.3 + (i * cs * 0.6) / 3;
      for (const [x1, y1, x2, y2] of [
        [cx + o, ccy - cs / 2, cx + o, ccy - cs / 2 - 22],
        [cx + o, ccy + cs / 2, cx + o, ccy + cs / 2 + 22],
        [cx - cs / 2, ccy + o, cx - cs / 2 - 22, ccy + o],
        [cx + cs / 2, ccy + o, cx + cs / 2 + 22, ccy + o],
      ]) {
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
        g.stroke();
      }
    }
    g.fillStyle = ACC;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `700 ${Math.round(cs * 0.36)}px Unbounded, sans-serif`;
    g.fillText('AI', cx, ccy + cs * 0.02);
    if (kind === 'gate') {
      // circuit traces
      g.lineWidth = 3;
      g.strokeStyle = SOFT;
      for (let i = 0; i < 10; i++) {
        const y = H * 0.66 + i * (H * 0.28) / 10;
        const x = pad + 30 + r() * W * 0.2;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + W * (0.2 + r() * 0.3), y);
        g.lineTo(x + W * (0.25 + r() * 0.35), y - 18);
        g.stroke();
        g.beginPath();
        g.arc(x + W * (0.25 + r() * 0.35), y - 18, 4, 0, Math.PI * 2);
        g.fill();
      }
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
