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
// бірнеше кілттік нүкте бойынша камера жолы
export type Key = {t: number; v: number[]};
export const path = (keys: Key[], tSec: number, e = ease.inOut) => {
  if (tSec <= keys[0].t) return keys[0].v;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (tSec <= b.t) return lerp3(a.v, b.v, e((tSec - a.t) / (b.t - a.t)));
  }
  return keys[keys.length - 1].v;
};
export {interpolate, Easing};
