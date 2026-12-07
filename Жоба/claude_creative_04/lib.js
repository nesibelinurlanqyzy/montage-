// helpers: easing, tracks, seeded random, canvas text
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const k01 = (t, a, b) => clamp((t - a) / (b - a));
export const sstep = (t, a, b) => { const x = k01(t, a, b); return x * x * (3 - 2 * x); };
export const eio = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const eout = x => 1 - Math.pow(1 - x, 3);
export const ein = x => x * x * x;
export const back = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
export const elastic = x => x === 0 ? 0 : x === 1 ? 1 : Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * (2 * Math.PI) / 3) + 1;
export const bounceIn = (t, a, d = 0.45) => back(k01(t, a, a + d)); // 0 -> overshoot -> 1

// keys: [[t, [v...]], ...] eased piecewise
export function track(keys, t, ease = eio) {
  if (t <= keys[0][0]) return keys[0][1].slice();
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
    if (t <= t1) { const e = ease(k01(t, t0, t1)); return v0.map((v, j) => lerp(v, v1[j], e)); }
  }
  return keys[keys.length - 1][1].slice();
}

export function rng(seed) {
  return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

export function rrect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

export const FONT = 'Inter';
export function font(size, weight = 800) { return `${weight} ${size}px ${FONT}`; }
