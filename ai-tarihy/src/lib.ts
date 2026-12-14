// Ортақ көмекші функциялар: детерминирленген кездейсоқтық, easing, уақыт
import {interpolate, Easing} from 'remotion';
import gsap from 'gsap';

export const FPS = 30;
export const W = 1080;
export const H = 1920;

// mulberry32 — әр рендерде бірдей нәтиже
export const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
export const hash = (n: number) => rng(n * 9301 + 49297)();

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const ease = {
  inOut: gsap.parseEase('power2.inOut') as (t: number) => number,
  out: gsap.parseEase('power3.out') as (t: number) => number,
  in: gsap.parseEase('power2.in') as (t: number) => number,
  back: gsap.parseEase('back.out(2.2)') as (t: number) => number,
  elastic: gsap.parseEase('elastic.out(1,0.45)') as (t: number) => number,
  expo: gsap.parseEase('expo.inOut') as (t: number) => number,
  sine: gsap.parseEase('sine.inOut') as (t: number) => number,
};
// секундпен прогресс
export const prog = (tSec: number, a: number, b: number, e: (x: number) => number = ease.inOut) =>
  e(clamp01((tSec - a) / (b - a)));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerp3 = (a: number[], b: number[], t: number) => a.map((v, i) => lerp(v, b[i], t));
// бірнеше кілттік нүкте бойынша камера жолы — Catmull-Rom/Hermite сплайн:
// жылдамдық үздіксіз, камера кілттерде тоқтамайды; басы мен соңы ғана жұмсақ баяулайды.
export type Key = {t: number; v: number[]};
export const path = (keys: Key[], tSec: number, _e?: (x: number) => number) => {
  const n = keys.length;
  if (tSec <= keys[0].t) return keys[0].v;
  if (tSec >= keys[n - 1].t) return keys[n - 1].v;
  let i = 0;
  while (i < n - 2 && tSec > keys[i + 1].t) i++;
  const a = keys[i], b = keys[i + 1];
  const h = b.t - a.t;
  const u = (tSec - a.t) / h;
  const tan = (k: number, c: number) => {
    if (k === 0 || k === n - 1) return 0;
    return (keys[k + 1].v[c] - keys[k - 1].v[c]) / (keys[k + 1].t - keys[k - 1].t);
  };
  const u2 = u * u, u3 = u2 * u;
  const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
  return a.v.map((_, c) => h00 * a.v[c] + h10 * h * tan(i, c) + h01 * b.v[c] + h11 * h * tan(i + 1, c));
};
export {interpolate, Easing};
