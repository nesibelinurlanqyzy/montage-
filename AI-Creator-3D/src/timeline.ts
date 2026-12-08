// Shared timeline, world layout and choreography.
// Everything is a pure function of time `t` (seconds) so every frame is deterministic.
import * as THREE from 'three';

export const FPS = 30;
export const DURATION = 20;

// ---------- math helpers ----------
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const smoother = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * t * (t * (t * 6 - 15) + 10);
};
export const easeOutCubic = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
export const easeOutExpo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp01(x)));
export const lerpAngle = (a: number, b: number, x: number) => {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * x;
};

export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- roads ----------
const V = (x: number, z: number) => new THREE.Vector3(x, 0, z);

// The gray road everybody walks on. Fork at (0,0,-12), then it bends left into the dark.
export const GRAY = new THREE.CatmullRomCurve3(
  [V(0, 46), V(0, 20), V(0, -2), V(0, -12), V(-2.6, -20), V(-8.5, -29), V(-17, -42), V(-27, -64), V(-35, -100), V(-40, -150)],
  false,
  'centripetal',
);
// The purple neon path. Branches off the gray road at the fork and runs to the AI city.
export const PURPLE = new THREE.CatmullRomCurve3(
  [V(0, -4), V(0, -12), V(1.7, -15.6), V(3.1, -18.9), V(3.6, -22.5), V(3.6, -30), V(3.6, -60), V(3.6, -110), V(3.6, -200)],
  false,
  'centripetal',
);
GRAY.arcLengthDivisions = 4000;
PURPLE.arcLengthDivisions = 4000;
export const GRAY_LEN = GRAY.getLength();
export const PURPLE_LEN = PURPLE.getLength();

function arcAt(curve: THREE.CatmullRomCurve3, len: number, target: THREE.Vector3) {
  let best = 0;
  let bd = Infinity;
  for (let i = 0; i <= 4000; i++) {
    const u = i / 4000;
    const d = curve.getPointAt(u).distanceTo(target);
    if (d < bd) {
      bd = d;
      best = u * len;
    }
  }
  return best;
}
export const FORK = V(0, -12);
export const AVE_X = 3.6; // centre of the AI-city avenue
export const S_FORK_GRAY = arcAt(GRAY, GRAY_LEN, FORK);
export const S_FORK_PURPLE = arcAt(PURPLE, PURPLE_LEN, FORK);

const _p = new THREE.Vector3();
const _t = new THREE.Vector3();
export type CurveSample = {pos: THREE.Vector3; dir: THREE.Vector3; right: THREE.Vector3; yaw: number};
export function sampleCurve(curve: THREE.CatmullRomCurve3, len: number, s: number, lateral = 0): CurveSample {
  const u = clamp01(s / len);
  curve.getPointAt(u, _p);
  curve.getTangentAt(u, _t);
  const dir = new THREE.Vector3(_t.x, 0, _t.z).normalize();
  const right = new THREE.Vector3(-dir.z, 0, dir.x);
  const pos = _p.clone().addScaledVector(right, lateral);
  // extrapolate past the end of the curve
  if (s > len) pos.addScaledVector(dir, s - len);
  return {pos, dir, right, yaw: Math.atan2(dir.x, dir.z)};
}

// ---------- main character ----------
const STRIDE = 1.45; // metres per full gait cycle
function vMain(t: number) {
  if (t < 5) return 1.35;
  if (t < 6.4) return 1.35 * (1 - smooth(5, 6.4, t));
  if (t < 8.7) return 0;
  if (t < 15.6) return 1.45 * smooth(8.7, 10.0, t);
  return 1.45 * (1 - smooth(15.6, 18.0, t));
}
const DT = 1 / 600;
const DIST: number[] = [0];
for (let i = 1; i <= DURATION / DT + 2; i++) {
  const t = i * DT;
  DIST.push(DIST[i - 1] + 0.5 * (vMain(t - DT) + vMain(t)) * DT);
}
const distAt = (t: number) => {
  const f = Math.max(0, t) / DT;
  const i = Math.min(Math.floor(f), DIST.length - 2);
  return lerp(DIST[i], DIST[i + 1], f - i);
};
const D_GRAY = distAt(8.7);
const GRAY_FORK_YAW = sampleCurve(GRAY, GRAY_LEN, S_FORK_GRAY - 0.5).yaw;

export type CharState = {
  pos: THREE.Vector3;
  yaw: number;
  dir: THREE.Vector3;
  right: THREE.Vector3;
  phase: number;
  amp: number;
  headYaw: number;
  headPitch: number;
};

export function mainState(t: number): CharState {
  const d = distAt(t);
  const v = vMain(t);
  // little in-place steps while turning towards the purple path
  const turn = Math.sin(Math.PI * clamp01((t - 8.55) / 1.1));
  let amp = Math.max(clamp01(v / 1.05), 0.55 * turn);
  const phase = (d / STRIDE) * Math.PI * 2 + Math.PI * 1.4 * smooth(8.55, 9.65, t);
  let sample: CurveSample;
  let yaw: number;
  if (t < 8.7) {
    sample = sampleCurve(GRAY, GRAY_LEN, S_FORK_GRAY - D_GRAY + d);
    yaw = t < 6 ? sample.yaw : lerpAngle(sample.yaw, GRAY_FORK_YAW, smooth(5.6, 6.4, t));
  } else {
    sample = sampleCurve(PURPLE, PURPLE_LEN, S_FORK_PURPLE + d - D_GRAY);
    yaw = lerpAngle(GRAY_FORK_YAW, sample.yaw, smooth(8.7, 9.6, t));
  }
  const dir = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
  const right = new THREE.Vector3(-dir.z, 0, dir.x);
  const headYaw = -0.62 * smooth(6.9, 7.6, t) * (1 - smooth(8.45, 9.2, t));
  const headPitch = -0.08 * smooth(9.5, 10.5, t) - 0.2 * smooth(16.4, 18.2, t);
  amp = clamp01(amp);
  return {pos: sample.pos, yaw, dir, right, phase, amp, headYaw, headPitch};
}

// ---------- crowd ----------
export type Walker = {s0: number; lat: number; speed: number; phase0: number; scale: number; pack: boolean};
export const CROWD: Walker[] = (() => {
  const r = rng(7);
  const out: Walker[] = [];
  const mcS0 = S_FORK_GRAY - D_GRAY;
  for (let row = 0; row < 26; row++) {
    const sRow = 18 + row * 1.55;
    const lanes = [-3.3, -2.2, -1.1, 0, 1.1, 2.2, 3.3];
    for (const ln of lanes) {
      if (r() < 0.38) continue;
      const lat = ln + (r() - 0.5) * 0.6;
      const s0 = sRow + (r() - 0.5) * 1.0;
      // keep a free corridor around the main character
      if (Math.abs(lat) < 0.85 && s0 < mcS0 + 2.2) continue;
      if (Math.abs(lat) < 0.85 && Math.abs(s0 - mcS0) < 2.5) continue;
      out.push({
        s0,
        lat,
        speed: 1.28 + r() * 0.2,
        phase0: r() * Math.PI * 2,
        scale: 0.9 + r() * 0.16,
        pack: r() < 0.55,
      });
    }
  }
  return out;
})();

export function crowdState(w: Walker, t: number): CharState | null {
  const s = w.s0 + w.speed * t;
  if (s > GRAY_LEN - 1) return null;
  // the crowd drifts towards the left (gray) lane after the fork
  const sm = sampleCurve(GRAY, GRAY_LEN, s, w.lat);
  return {
    pos: sm.pos,
    yaw: sm.yaw,
    dir: sm.dir,
    right: sm.right,
    phase: w.phase0 + (s / (STRIDE * w.scale)) * Math.PI * 2,
    amp: 1,
    headYaw: 0,
    headPitch: 0,
  };
}

// ---------- camera ----------
type Key = {t: number; pos: THREE.Vector3; look: THREE.Vector3};
const Y = (y: number) => new THREE.Vector3(0, y, 0);
function key(t: number, f: (c: CharState) => [THREE.Vector3, THREE.Vector3]): Key {
  const c = mainState(t);
  const [pos, look] = f(c);
  return {t, pos, look};
}
const off = (c: CharState, fwd: number, right: number, up: number) =>
  c.pos.clone().addScaledVector(c.dir, fwd).addScaledVector(c.right, right).add(Y(up));
const W = (c: CharState, x: number, y: number, z: number) => c.pos.clone().add(new THREE.Vector3(x, y, z));

export const CAM_KEYS: Key[] = [
  key(0, (c) => [W(c, 0.4, 8.2, 14.5), W(c, 0, 0.5, -12)]),
  key(2, (c) => [W(c, 0.9, 7.2, 11.5), W(c, 0.2, 0.6, -12)]),
  key(4, (c) => [W(c, 1.5, 6.4, 8.6), W(c, 0.6, 0.6, -8)]),
  key(6, (c) => [W(c, 1.0, 3.1, 5.0), W(c, 1.4, 1.1, -7)]),
  key(7.9, (c) => [W(c, -0.8, 1.9, 3.4), W(c, 2.2, 1.35, -6)]),
  key(9.2, (c) => [W(c, 2.5, 1.7, 1.2), W(c, 0, 1.4, -0.6)]),
  key(10.6, (c) => [off(c, 3.4, 0.9, 1.55), off(c, 0, 0, 1.3)]),
  key(11.9, (c) => [off(c, 3.0, 1.3, 1.6), off(c, 0, 0, 1.3)]),
  key(13.1, (c) => [off(c, 0.8, 3.0, 1.85), off(c, 3, 0, 1.5)]),
  key(14.4, (c) => [off(c, -3.8, 0.6, 2.1), off(c, 8, 0, 2.0)]),
  key(16, (c) => [off(c, -3.0, 0.3, 1.7), off(c, 12, 0, 3.2)]),
  key(20, (c) => [W(c, -0.5, 2.4, 8.2), new THREE.Vector3(AVE_X + 0.4, 15, -150)]),
];

function hermite(keys: Key[], t: number, prop: 'pos' | 'look', out: THREE.Vector3) {
  const n = keys.length;
  if (t <= keys[0].t) return out.copy(keys[0][prop]);
  if (t >= keys[n - 1].t) return out.copy(keys[n - 1][prop]);
  let i = 0;
  while (t > keys[i + 1].t) i++;
  const k0 = keys[i];
  const k1 = keys[i + 1];
  const h = k1.t - k0.t;
  const tan = (j: number) => {
    if (j === n - 1) return new THREE.Vector3(); // ease out on the last key
    if (j === 0) return keys[1][prop].clone().sub(keys[0][prop]).divideScalar(keys[1].t - keys[0].t);
    return keys[j + 1][prop].clone().sub(keys[j - 1][prop]).divideScalar(keys[j + 1].t - keys[j - 1].t);
  };
  const m0 = tan(i).multiplyScalar(h);
  const m1 = tan(i + 1).multiplyScalar(h);
  const u = (t - k0.t) / h;
  const u2 = u * u;
  const u3 = u2 * u;
  out.set(0, 0, 0)
    .addScaledVector(k0[prop], 2 * u3 - 3 * u2 + 1)
    .addScaledVector(m0, u3 - 2 * u2 + u)
    .addScaledVector(k1[prop], -2 * u3 + 3 * u2)
    .addScaledVector(m1, u3 - u2);
  return out;
}

export function cameraAt(t: number) {
  const pos = hermite(CAM_KEYS, t, 'pos', new THREE.Vector3());
  const look = hermite(CAM_KEYS, t, 'look', new THREE.Vector3());
  // very subtle hand-held breathing
  pos.x += 0.025 * Math.sin(t * 1.3) + 0.012 * Math.sin(t * 3.1);
  pos.y += 0.02 * Math.sin(t * 1.7 + 1.0);
  return {pos, look};
}

export const FINAL_CAM = {pos: CAM_KEYS[CAM_KEYS.length - 1].pos.clone(), look: CAM_KEYS[CAM_KEYS.length - 1].look.clone()};
