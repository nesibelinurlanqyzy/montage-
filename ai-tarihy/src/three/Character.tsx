// 2D мультфильм кейіпкер (v2) 3D кеңістікте: референс стилі (қара контур, сопақ дене,
// домалақ бас, қызыл мұрын) + әртүрлі дене пішіні, шаш, киім, бет әлпеті,
// көлемді көлеңке/жарық, табиғи қозғалыс (салмақ ауысуы, бастың кешігуі, көз қозғалысы).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Billboard} from '@react-three/drei';
import {C} from '../theme';
import {hash} from '../lib';

export type Emotion = 'neutral' | 'happy' | 'surprised' | 'think' | 'worried' | 'focus' | 'sad' | 'excited';
export type Action = 'idle' | 'walk' | 'type' | 'talk' | 'raise' | 'point' | 'cheer' | 'hold' | 'write' | 'chin' | 'clap' | 'photo' | 'wave';
export type Hat =
  | 'none' | 'fedora' | 'cap' | 'beanie' | 'hairM' | 'hairF' | 'bald' | 'curly' | 'bun' | 'side' | 'pomp' | 'bob' | 'pony' | 'afro' | 'long' | 'buzz' | 'beret' | 'ushanka';
export type Build = 'normal' | 'slim' | 'round' | 'tall' | 'short';

export type CharProps = {
  t: number; seed?: number; position?: [number, number, number]; scale?: number;
  body?: string; coat?: 'coat' | 'lab' | 'suit' | 'hoodie' | 'dress' | 'sweater' | 'vest' | 'jacket';
  skin?: string; hat?: Hat; hatColor?: string; hair?: string; glasses?: boolean | 'round' | 'square'; tie?: string;
  mustache?: boolean; beard?: boolean; build?: Build; pants?: string; shoes?: string; scarf?: string | false;
  emotion?: Emotion; action?: Action; look?: number; facing?: number; sitting?: boolean; billboard?: boolean;
  walkSpeed?: number; shadow?: boolean; props?: 'clipboard' | 'phone' | 'camera' | 'cup' | 'none'; earrings?: boolean;
};

const mats = new Map<string, THREE.MeshBasicMaterial>();
const M = (color: string, opacity = 1) => {
  const k = color + opacity;
  if (!mats.has(k)) mats.set(k, new THREE.MeshBasicMaterial({color, transparent: opacity < 1, opacity, toneMapped: false, depthWrite: opacity >= 1}));
  return mats.get(k)!;
};
const circle = new THREE.CircleGeometry(1, 40);
const plane = new THREE.PlaneGeometry(1, 1);
const half = new THREE.CircleGeometry(1, 28, 0, Math.PI);
const arc = (a0: number, a1: number, inner = 0.72) => new THREE.RingGeometry(inner, 1, 20, 1, a0, a1 - a0);
const smileGeo = arc(Math.PI * 1.15, Math.PI * 1.85);
const frownGeo = arc(Math.PI * 0.2, Math.PI * 0.8);
const ringGeo = new THREE.RingGeometry(0.8, 1, 28);
const LINE = C.outline;
const mixCache = new Map<string, string>();
const mix = (a: string, b: string, k: number) => {
  const key = a + b + k;
  if (!mixCache.has(key)) mixCache.set(key, '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString());
  return mixCache.get(key)!;
};

const Blob: React.FC<{w: number; h: number; color: string; z?: number; line?: number; x?: number; y?: number; rot?: number; op?: number}> = ({
  w, h, color, z = 0, line = 0.026, x = 0, y = 0, rot = 0, op = 1,
}) => (
  <group position={[x, y, z]} rotation={[0, 0, rot]}>
    {line > 0 && <mesh geometry={circle} material={M(LINE)} scale={[w / 2 + line, h / 2 + line, 1]} position={[0, 0, -0.001]} />}
    <mesh geometry={circle} material={M(color, op)} scale={[w / 2, h / 2, 1]} />
  </group>
);
const Rect: React.FC<{w: number; h: number; color: string; x?: number; y?: number; z?: number; rot?: number; line?: number; op?: number}> = ({
  w, h, color, x = 0, y = 0, z = 0, rot = 0, line = 0, op = 1,
}) => (
  <group position={[x, y, z]} rotation={[0, 0, rot]}>
    {line > 0 && <mesh geometry={plane} material={M(LINE)} scale={[w + line * 2, h + line * 2, 1]} position={[0, 0, -0.001]} />}
    <mesh geometry={plane} material={M(color, op)} scale={[w, h, 1]} />
  </group>
);
// иықтан айналатын екі буынды қол (шынтақ бүгіледі)
const Arm: React.FC<{x: number; y: number; z: number; a: number; b: number; len: number; hand: string; sleeve: string; prop?: React.ReactNode}> = ({x, y, z, a, b, len, hand, sleeve, prop}) => {
  const L = len / 2;
  return (
    <group position={[x, y, z]} rotation={[0, 0, a]}>
      <mesh geometry={plane} material={M(LINE)} scale={[0.07, L + 0.02, 1]} position={[0, -L / 2, -0.001]} />
      <mesh geometry={plane} material={M(sleeve)} scale={[0.042, L, 1]} position={[0, -L / 2, 0]} />
      <group position={[0, -L, 0.001]} rotation={[0, 0, b]}>
        <mesh geometry={plane} material={M(LINE)} scale={[0.07, L + 0.02, 1]} position={[0, -L / 2, -0.001]} />
        <mesh geometry={plane} material={M(sleeve)} scale={[0.042, L * 0.7, 1]} position={[0, -L * 0.35, 0]} />
        <Blob w={0.105} h={0.1} color={hand} y={-L} z={0.003} line={0.018} />
        {prop && <group position={[0, -L - 0.03, 0.006]}>{prop}</group>}
      </group>
    </group>
  );
};

const BUILD: Record<Build, {w: number; h: number; head: number; leg: number}> = {
  normal: {w: 0.56, h: 0.74, head: 1, leg: 0.34},
  slim: {w: 0.46, h: 0.8, head: 0.95, leg: 0.38},
  round: {w: 0.7, h: 0.72, head: 1.03, leg: 0.3},
  tall: {w: 0.52, h: 0.88, head: 0.97, leg: 0.42},
  short: {w: 0.56, h: 0.62, head: 1.05, leg: 0.27},
};

export const Character: React.FC<CharProps> = (p) => {
  const r = useMemo(() => hash(p.seed ?? 1), [p.seed]);
  const r2 = hash((p.seed ?? 1) + 17);
  const {
    t, seed = 1, position = [0, 0, 0], scale = 1, body = C.coats[seed % C.coats.length], coat = 'coat',
    skin = [C.skin, C.skin, C.skin2, C.skin3][Math.floor(r2 * 4)], hat = 'none', hatColor = '#5a3b2a', hair = ['#2b1a12', '#3a2418', '#5a3a22', '#1a1a1a', '#8a5a2a'][Math.floor(r * 5)],
    glasses = false, tie, mustache = false, beard = false, build = 'normal', pants = '#2a2a33', shoes = '#1a1414', scarf,
    emotion = 'neutral', action = 'idle', look = 0, facing = 0, sitting = false, billboard = true, walkSpeed = 1, shadow = true, props = 'none', earrings = false,
  } = p;
  const B = BUILD[build];
  const ph = r * 10;
  const walk = action === 'walk';
  const wc = t * 5.0 * walkSpeed + ph;
  // салмақ ауысуы мен тыныс
  const breathe = Math.sin(t * 2.1 + ph) * 0.012;
  const shift = Math.sin(t * 0.7 + ph) * 0.018;
  const bob = walk ? Math.abs(Math.sin(wc)) * 0.055 : breathe;
  const sway = walk ? Math.sin(wc) * 0.05 : shift;
  const leg = walk ? Math.sin(wc) * 0.5 : 0;
  const excited = emotion === 'excited' || action === 'cheer';
  const hop = excited ? Math.max(0, Math.sin(t * 9 + ph)) * 0.06 : 0;
  // қолдар: [иық, шынтақ]
  let L: [number, number] = [0.22 + Math.sin(t * 1.6 + ph) * 0.04, 0.15], R: [number, number] = [-0.22 - Math.sin(t * 1.4 + ph) * 0.04, -0.15];
  let len = 0.46;
  if (walk) { L = [0.15 - leg * 0.75, 0.25]; R = [-0.15 - leg * 0.75, -0.25]; }
  if (action === 'type') { L = [0.9, 0.9 + Math.sin(t * 21 + ph) * 0.18]; R = [-0.9, -0.9 + Math.sin(t * 18 + ph + 1) * 0.18]; len = 0.42; }
  if (action === 'write') { R = [-2.2 + Math.sin(t * 8) * 0.12, -0.5 + Math.sin(t * 11) * 0.2]; }
  if (action === 'raise') { R = [-2.9 + Math.sin(t * 5 + ph) * 0.1, 0.2 + Math.sin(t * 7) * 0.15]; }
  if (action === 'point') { R = [-1.6 + Math.sin(t * 2) * 0.04, -0.1]; len = 0.5; }
  if (action === 'wave') { R = [-2.6, 0.5 + Math.sin(t * 9) * 0.5]; }
  if (action === 'cheer') { L = [2.5 + Math.sin(t * 9 + ph) * 0.2, 0.3]; R = [-2.5 - Math.sin(t * 9 + ph) * 0.2, -0.3]; }
  if (action === 'clap') { const c = Math.abs(Math.sin(t * 11 + ph)); L = [0.9, 1.4 + c * 0.4]; R = [-0.9, -1.4 - c * 0.4]; }
  if (action === 'hold' || action === 'photo') { L = [0.75, 1.5]; R = [-0.75, -1.5]; len = 0.4; }
  if (action === 'chin') { R = [-0.5, -2.6]; len = 0.44; L = [0.6, 1.3]; }
  if (action === 'talk') { R = [-0.5 - Math.abs(Math.sin(t * 2.6 + ph)) * 0.7, -0.6 - Math.sin(t * 3.1 + ph) * 0.4]; L = [0.3 + Math.sin(t * 1.9 + ph) * 0.15, 0.3]; }
  // көз: жыпылықтау + сакадалар
  const per = 2.4 + r * 1.8;
  const blink = ((t + ph) % per) / per > 0.955 ? 0.08 : 1;
  const sacc = Math.floor((t + ph) / 1.3);
  const saccX = (hash(sacc + seed) - 0.5) * 0.4, saccY = (hash(sacc * 3 + seed) - 0.5) * 0.25;
  const lookX = (look + saccX * 0.5) * 0.022 + facing * 0.03;
  const lookY = saccY * 0.012 + (emotion === 'think' ? 0.022 : 0) + (emotion === 'sad' ? -0.015 : 0);
  const surprised = emotion === 'surprised';
  const eyeS = surprised ? 1.28 : emotion === 'focus' ? 0.88 : excited ? 1.12 : 1;
  const eyeSY = emotion === 'happy' ? 0.82 : 1;
  const talking = action === 'talk' || action === 'cheer' || action === 'wave';
  const mouth = talking ? 0.35 + Math.abs(Math.sin(t * 12 + ph)) * 0.65 * Math.abs(Math.sin(t * 3.3 + ph)) : 0;
  // бас: кешігіп ілеседі (secondary motion)
  const headTilt = (emotion === 'think' ? 0.14 : emotion === 'sad' ? -0.08 : 0) + (walk ? Math.sin(wc - 0.6) * 0.05 : Math.sin(t * 0.9 + ph) * 0.05) + (surprised ? -0.04 : 0);
  const headLift = surprised ? 0.03 : 0;

  const bw = B.w * (coat === 'dress' ? 1.08 : 1), bh = B.h;
  const legLen = B.leg;
  const bodyY = (sitting ? 0.38 : legLen + bh / 2 - 0.06) + bob + hop;
  const hr = 0.25 * B.head;
  const headY = bodyY + bh / 2 + hr * 0.62 + headLift;
  const sleeve = coat === 'lab' ? '#eef1f4' : body;
  const handProp =
    props === 'clipboard' ? <Rect w={0.16} h={0.22} color="#d9b98a" line={0.014} /> :
    props === 'phone' ? <Rect w={0.09} h={0.16} color="#1d2230" line={0.012} /> :
    props === 'camera' ? <group><Rect w={0.2} h={0.13} color="#2a2a2a" line={0.014} /><Blob w={0.08} h={0.08} color="#5b8bd0" z={0.004} line={0.012} /></group> :
    props === 'cup' ? <Rect w={0.08} h={0.1} color="#f2f2f2" line={0.012} /> : undefined;

  const coatDetails = (() => {
    switch (coat) {
      case 'lab':
        return (
          <>
            <mesh geometry={plane} material={M('#c9d3de')} scale={[0.014, bh * 0.78, 1]} position={[0, bodyY - 0.04, 0.004]} />
            <Rect w={0.1} h={0.18} color="#dbe3ea" x={-0.08} y={bodyY + bh * 0.3} z={0.004} rot={-0.5} />
            <Rect w={0.1} h={0.18} color="#dbe3ea" x={0.08} y={bodyY + bh * 0.3} z={0.004} rot={0.5} />
            <Rect w={0.11} h={0.08} color="#dbe3ea" x={0.12} y={bodyY + 0.06} z={0.005} line={0.008} />
            <Rect w={0.012} h={0.07} color="#2f5d9e" x={0.1} y={bodyY + 0.11} z={0.006} />
            <Rect w={0.012} h={0.07} color="#d7263d" x={0.125} y={bodyY + 0.11} z={0.006} />
          </>
        );
      case 'coat':
        return (
          <>
            {[0.12, -0.02, -0.16].map((yy, i) => <Blob key={i} w={0.035} h={0.035} color="#1d1d1d" x={0.04} y={bodyY + yy} z={0.004} line={0} />)}
            <Rect w={0.016} h={bh * 0.7} color={mix(body, '#000000', 0.2)} x={0.0} y={bodyY - 0.05} z={0.003} />
            <Rect w={bw * 0.85} h={0.05} color={mix(body, '#000000', 0.2)} y={bodyY - 0.08} z={0.003} />
            <Rect w={0.1} h={0.06} color={mix(body, '#000000', 0.2)} x={-0.13} y={bodyY - 0.18} z={0.003} />
          </>
        );
      case 'suit':
        return (
          <>
            <mesh geometry={plane} material={M('#f4f4f4')} scale={[0.15, 0.3, 1]} position={[0, bodyY + bh * 0.22, 0.003]} />
            <Rect w={0.1} h={0.26} color={body} x={-0.08} y={bodyY + bh * 0.2} z={0.004} rot={-0.35} />
            <Rect w={0.1} h={0.26} color={body} x={0.08} y={bodyY + bh * 0.2} z={0.004} rot={0.35} />
            <Rect w={0.045} h={0.22} color={tie || C.red} y={bodyY + bh * 0.18} z={0.005} line={0.008} />
            <Rect w={0.07} h={0.012} color="#f4f4f4" x={-0.15} y={bodyY + 0.12} z={0.005} />
          </>
        );
      case 'hoodie':
        return (
          <>
            <Blob w={bw * 0.66} h={0.13} color={body} y={bodyY + bh / 2 - 0.04} z={0.004} line={0.018} />
            <Rect w={0.012} h={0.13} color="#f2f2f2" x={-0.05} y={bodyY + bh / 2 - 0.13} z={0.006} />
            <Rect w={0.012} h={0.11} color="#f2f2f2" x={0.05} y={bodyY + bh / 2 - 0.12} z={0.006} />
            <Rect w={bw * 0.55} h={0.12} color={mix(body, '#000000', 0.2)} y={bodyY - 0.14} z={0.004} />
          </>
        );
      case 'dress':
        return (
          <>
            <Blob w={0.22} h={0.09} color="#f6f2ea" y={bodyY + bh / 2 - 0.06} z={0.004} line={0.012} />
            <Rect w={bw * 0.92} h={0.05} color={mix(body, '#000000', 0.2)} y={bodyY - 0.02} z={0.004} />
            {[-0.18, -0.06, 0.06, 0.18].map((x, i) => <Blob key={i} w={0.03} h={0.03} color={mix(body, '#ffffff', 0.5)} x={x} y={bodyY - 0.2 + (i % 2) * 0.06} z={0.004} line={0} />)}
          </>
        );
      case 'sweater':
        return (
          <>
            {[-0.08, 0.04].map((yy, i) => <Rect key={i} w={bw * 0.92} h={0.045} color={i ? mix(body, '#ffffff', 0.55) : mix(body, '#000000', 0.25)} y={bodyY + yy} z={0.004} />)}
            <Blob w={0.2} h={0.08} color="#f6f2ea" y={bodyY + bh / 2 - 0.05} z={0.004} line={0.012} />
          </>
        );
      case 'vest':
        return (
          <>
            <mesh geometry={plane} material={M('#f4f4f4')} scale={[0.16, bh * 0.75, 1]} position={[0, bodyY + 0.02, 0.003]} />
            {[0.1, 0, -0.1].map((yy, i) => <Blob key={i} w={0.03} h={0.03} color="#222" y={bodyY + yy} z={0.005} line={0} />)}
            {tie && <Rect w={0.04} h={0.12} color={tie} y={bodyY + bh * 0.3} z={0.006} line={0.008} />}
          </>
        );
      case 'jacket':
        return (
          <>
            <Rect w={0.02} h={bh * 0.8} color="#c9c9c9" y={bodyY - 0.03} z={0.004} />
            <Rect w={0.12} h={0.12} color="#ffffff" y={bodyY + bh * 0.3} z={0.003} />
            <Rect w={0.09} h={0.05} color={mix(body, '#000000', 0.2)} x={-0.14} y={bodyY - 0.1} z={0.004} />
            <Rect w={0.09} h={0.05} color={mix(body, '#000000', 0.2)} x={0.14} y={bodyY - 0.1} z={0.004} />
          </>
        );
    }
  })();

  const scarfColor = scarf === undefined ? (coat === 'coat' ? (r2 > 0.5 ? '#d9b31f' : '#c8322d') : false) : scarf;
  const hc = hair;
  const hairBack =
    hat === 'hairF' || hat === 'long' ? <Blob w={hr * 2.5} h={hr * 2.9} color={hc} y={-hr * 0.35} z={-0.01} line={0.026} /> :
    hat === 'bob' ? <Blob w={hr * 2.6} h={hr * 2.3} color={hc} y={-hr * 0.08} z={-0.01} line={0.026} /> :
    hat === 'pony' ? <Blob w={hr * 0.7} h={hr * 1.4} color={hc} x={hr * 0.95} y={-hr * 0.2} z={-0.01} rot={-0.5 + Math.sin(t * 3 + ph) * 0.15} line={0.022} /> :
    hat === 'bun' ? <Blob w={hr * 0.8} h={hr * 0.75} color={hc} y={hr * 1.15} z={-0.01} line={0.022} /> :
    hat === 'afro' ? <Blob w={hr * 2.7} h={hr * 2.5} color={hc} y={hr * 0.25} z={-0.01} line={0.026} /> : null;

  const inner = (
    <group rotation={[0, 0, sway * 0.35]}>
      {/* аяқтар мен аяқ киім */}
      {!sitting ? (
        <>
          {[-1, 1].map((s) => {
            const a = s * leg;
            const fx = s * 0.11 + Math.sin(a) * legLen;
            const fy = bodyY - bh / 2 + 0.06 - legLen * Math.cos(a) - bob - hop;
            return (
              <group key={s}>
                <group position={[s * 0.11, bodyY - bh / 2 + 0.06, -0.02]} rotation={[0, 0, a]}>
                  <mesh geometry={plane} material={M(LINE)} scale={[0.075, legLen, 1]} position={[0, -legLen / 2, -0.001]} />
                  <mesh geometry={plane} material={M(pants)} scale={[0.045, legLen * 0.9, 1]} position={[0, -legLen / 2, 0]} />
                </group>
                <Blob w={0.17} h={0.08} color={shoes} x={fx + s * 0.02 + facing * 0.03} y={fy + bob + hop + 0.0} z={-0.012} line={0.016} />
              </group>
            );
          })}
        </>
      ) : (
        <>
          {[-1, 1].map((s) => (
            <group key={s}>
              <Rect w={0.075} h={0.22} color={pants} x={s * 0.12} y={bodyY - bh / 2 - 0.05} z={0.03} line={0.016} />
              <Blob w={0.16} h={0.08} color={shoes} x={s * 0.13 + 0.02} y={bodyY - bh / 2 - 0.17} z={0.035} line={0.016} />
            </group>
          ))}
        </>
      )}
      {/* артқы қол */}
      <Arm x={-bw / 2 + 0.05} y={bodyY + bh * 0.22} z={-0.012} a={L[0]} b={L[1]} len={len} hand={skin} sleeve={sleeve} />
      {/* дене + көлем (жарық/көлеңке) */}
      <Blob w={bw} h={bh} color={body} y={bodyY} line={0.03} />
      <Blob w={bw * 0.34} h={bh * 0.3} color={mix(body, '#ffffff', 0.16)} x={-bw * 0.2} y={bodyY + bh * 0.18} z={0.0015} line={0} rot={0.4} />
      <Blob w={bw * 0.86} h={bh * 0.4} color={mix(body, '#000000', 0.16)} x={bw * 0.06} y={bodyY - bh * 0.27} z={0.0012} line={0} />
      {coatDetails}
      {scarfColor && (
        <>
          <Rect w={bw * 0.5} h={0.07} color={scarfColor} y={bodyY + bh / 2 - 0.05} z={0.007} line={0.012} />
          <Rect w={0.07} h={0.17 + Math.sin(t * 2 + ph) * 0.01} color={scarfColor} x={bw * 0.14} y={bodyY + bh / 2 - 0.15} z={0.008} rot={0.12 + sway} line={0.012} />
        </>
      )}
      {/* мойын көлеңкесі */}
      <Blob w={hr * 1.3} h={0.06} color={mix(body, '#000000', 0.3)} y={bodyY + bh / 2 - 0.02} z={0.006} line={0} />
      {/* алдыңғы қол */}
      <Arm x={bw / 2 - 0.05} y={bodyY + bh * 0.22} z={0.02} a={R[0]} b={R[1]} len={len} hand={skin} sleeve={sleeve} prop={handProp} />
      {/* бас */}
      <group position={[facing * 0.04, headY, 0.03]} rotation={[0, 0, headTilt]}>
        {hairBack}
        <Blob w={hr * 2.1} h={hr * 2.0} color={skin} line={0.03} />
        <Blob w={hr * 0.7} h={hr * 0.45} color={mix(skin, '#ffffff', 0.25)} x={-hr * 0.45} y={hr * 0.5} z={0.001} line={0} rot={0.5} />
        {/* құлақ */}
        {!['hairF', 'long', 'bob', 'afro', 'beanie', 'ushanka'].includes(hat) && [-1, 1].map((s) => (
          <Blob key={s} w={hr * 0.38} h={hr * 0.5} color={skin} x={s * hr * 1.03 + facing * 0.02} y={-hr * 0.05} z={-0.004} line={0.018} />
        ))}
        {earrings && [-1, 1].map((s) => <Blob key={s} w={0.035} h={0.035} color="#ffd21f" x={s * hr * 1.02} y={-hr * 0.42} z={0.002} line={0.008} />)}
        {/* көздер */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * hr * 0.38 + facing * 0.05, hr * 0.14, 0.004]} scale={[eyeS, eyeS * blink * eyeSY, 1]}>
            <Blob w={hr * 0.52} h={hr * 0.58} color="#ffffff" line={0.016} />
            <Blob w={hr * 0.23} h={hr * 0.25} color="#1d1410" x={lookX} y={lookY} z={0.002} line={0} />
            <Blob w={hr * 0.08} h={hr * 0.08} color="#ffffff" x={lookX + 0.012} y={lookY + 0.013} z={0.003} line={0} />
          </group>
        ))}
        {/* қастар */}
        {[-1, 1].map((s) => {
          const tilt = emotion === 'worried' || emotion === 'sad' ? s * -0.38 : emotion === 'focus' ? s * 0.32 : emotion === 'think' ? (s > 0 ? 0.28 : -0.05) : 0;
          const lift = surprised ? 0.06 : emotion === 'happy' || excited ? 0.025 : 0;
          return <Rect key={s} w={hr * 0.4} h={0.024 + (mustache ? 0.008 : 0)} color={hat === 'bald' ? '#7a7a7a' : LINE} x={s * hr * 0.4 + facing * 0.05} y={hr * 0.62 + lift} z={0.007} rot={tilt} />;
        })}
        {/* мұрын, бет ұшы */}
        <Blob w={hr * (0.3 + r * 0.08)} h={hr * 0.28} color={C.nose} x={facing * 0.07} y={-hr * 0.15} z={0.012} line={0.014} />
        <Blob w={0.018} h={0.014} color="#ffffff" x={facing * 0.07 - 0.012} y={-hr * 0.1} z={0.013} line={0} />
        <Blob w={hr * 0.36} h={hr * 0.22} color={C.cheek} x={-hr * 0.6} y={-hr * 0.28} z={0.005} line={0} />
        <Blob w={hr * 0.36} h={hr * 0.22} color={C.cheek} x={hr * 0.6} y={-hr * 0.28} z={0.005} line={0} />
        {mustache && <Blob w={hr * 0.75} h={hr * 0.18} color={hc} x={facing * 0.06} y={-hr * 0.38} z={0.014} line={0.012} />}
        {beard && <mesh geometry={half} material={M(hc)} scale={[hr * 0.85, hr * 0.55, 1]} position={[facing * 0.04, -hr * 0.45, 0.003]} rotation={[0, 0, Math.PI]} />}
        {/* ауыз */}
        <group position={[facing * 0.05, -hr * 0.56, 0.011]}>
          {surprised || mouth > 0 ? (
            <>
              <Blob w={hr * 0.3 + mouth * 0.02} h={surprised ? hr * 0.34 : 0.02 + mouth * 0.06} color="#5a1a1a" line={0.012} />
              {mouth > 0.4 && <Blob w={hr * 0.18} h={0.02} color="#e86a7a" y={-0.01} z={0.001} line={0} />}
            </>
          ) : emotion === 'worried' || emotion === 'sad' ? (
            <mesh geometry={frownGeo} material={M(LINE)} scale={[0.055, 0.035, 1]} position={[0, -0.035, 0]} />
          ) : emotion === 'happy' || excited ? (
            <>
              <mesh geometry={half} material={M('#5a1a1a')} scale={[hr * 0.3, hr * 0.26, 1]} rotation={[0, 0, Math.PI]} />
              <mesh geometry={plane} material={M('#ffffff')} scale={[hr * 0.4, 0.014, 1]} position={[0, -0.006, 0.001]} />
            </>
          ) : emotion === 'focus' ? (
            <Rect w={hr * 0.25} h={0.016} color={LINE} />
          ) : (
            <mesh geometry={smileGeo} material={M(LINE)} scale={[0.05, 0.035, 1]} position={[0, 0.028, 0]} />
          )}
        </group>
        {glasses && [-1, 1].map((s) => (
          <group key={s} position={[s * hr * 0.38 + facing * 0.05, hr * 0.14, 0.016]}>
            {glasses === 'square' ? (
              <>
                <Rect w={hr * 0.66} h={0.022} color={LINE} y={hr * 0.3} />
                <Rect w={hr * 0.66} h={0.022} color={LINE} y={-hr * 0.3} />
                <Rect w={0.022} h={hr * 0.62} color={LINE} x={-hr * 0.32} />
                <Rect w={0.022} h={hr * 0.62} color={LINE} x={hr * 0.32} />
              </>
            ) : (
              <mesh geometry={ringGeo} material={M(LINE)} scale={hr * 0.36} />
            )}
          </group>
        ))}
        {glasses && <Rect w={hr * 0.16} h={0.016} color={LINE} x={facing * 0.05} y={hr * 0.18} z={0.016} />}
        {/* шаш / бас киім (алдыңғы бөлігі) */}
        {(() => {
          switch (hat) {
            case 'fedora':
              return (
                <group position={[0, hr * 0.8, 0.014]}>
                  <Rect w={hr * 2.7} h={0.05} color={hatColor} line={0.02} />
                  <Blob w={hr * 1.6} h={hr * 1.05} color={hatColor} y={hr * 0.32} z={-0.002} line={0.024} />
                  <Rect w={hr * 1.6} h={0.045} color="#1f1f1f" y={0.045} z={0.002} />
                </group>
              );
            case 'beret':
              return <Blob w={hr * 2.2} h={hr * 0.7} color={hatColor} x={-hr * 0.15} y={hr * 0.88} z={0.014} rot={0.15} line={0.022} />;
            case 'cap':
              return (
                <group position={[0, hr * 0.78, 0.014]}>
                  <Blob w={hr * 2.0} h={hr * 0.95} color={hatColor} y={0.04} line={0.024} />
                  <Rect w={hr * 1.1} h={0.045} color={hatColor} x={hr * 0.8} y={-0.04} line={0.016} />
                </group>
              );
            case 'beanie':
            case 'ushanka':
              return (
                <group position={[0, hr * 0.7, 0.014]}>
                  <Blob w={hr * 2.15} h={hr * 1.2} color={hatColor} y={0.06} line={0.024} />
                  <Rect w={hr * 2.15} h={0.07} color={hat === 'ushanka' ? '#6b4a2e' : '#f1efe9'} y={-0.04} z={0.004} line={0.016} />
                  {hat === 'beanie' && <Blob w={0.09} h={0.09} color="#f1efe9" y={hr * 0.72} z={-0.003} line={0.014} />}
                  {hat === 'ushanka' && [-1, 1].map((s) => <Rect key={s} w={0.09} h={0.2} color="#6b4a2e" x={s * hr * 1.05} y={-0.17} line={0.014} />)}
                </group>
              );
            case 'hairM':
              return <mesh geometry={half} material={M(hc)} scale={[hr * 1.08, hr * 0.62, 1]} position={[0, hr * 0.42, 0.009]} />;
            case 'side':
              return (
                <group position={[0, hr * 0.45, 0.009]}>
                  <mesh geometry={half} material={M(hc)} scale={[hr * 1.08, hr * 0.6, 1]} />
                  <Blob w={hr * 1.1} h={hr * 0.45} color={hc} x={hr * 0.35} y={hr * 0.08} rot={-0.25} line={0} />
                  <Rect w={0.012} h={hr * 0.5} color={mix(hc, '#ffffff', 0.3)} x={-hr * 0.35} y={hr * 0.22} />
                </group>
              );
            case 'pomp':
              return (
                <group position={[0, hr * 0.5, 0.009]}>
                  <mesh geometry={half} material={M(hc)} scale={[hr * 1.08, hr * 0.55, 1]} />
                  <Blob w={hr * 1.5} h={hr * 0.75} color={hc} x={hr * 0.15} y={hr * 0.42} line={0.02} />
                </group>
              );
            case 'buzz':
              return <mesh geometry={half} material={M(hc)} scale={[hr * 1.04, hr * 0.48, 1]} position={[0, hr * 0.5, 0.009]} />;
            case 'hairF':
            case 'long':
            case 'bob':
            case 'pony':
            case 'bun':
              return (
                <group position={[0, hr * 0.46, 0.009]}>
                  <mesh geometry={half} material={M(hc)} scale={[hr * 1.1, hr * 0.62, 1]} />
                  <Blob w={hr * 0.9} h={hr * 0.42} color={hc} x={-hr * 0.42} y={-hr * 0.02} rot={0.35} line={0} />
                </group>
              );
            case 'curly':
              return <>{[-0.75, -0.25, 0.25, 0.75].map((x, i) => <Blob key={i} w={hr * 0.68} h={hr * 0.66} color={hc} x={x * hr} y={hr * (0.85 - Math.abs(x) * 0.28)} z={0.009} line={0.016} />)}</>;
            case 'afro':
              return null;
            case 'bald':
              return <>{[-1, 1].map((s) => <Rect key={s} w={hr * 0.3} h={hr * 0.55} color="#9a9a9a" x={s * hr * 0.93} y={hr * 0.15} z={0.007} />)}</>;
            default:
              return null;
          }
        })()}
      </group>
    </group>
  );
  return (
    <group position={position} scale={scale}>
      {shadow && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]} geometry={circle} material={M('#000000', 0.3)} scale={[0.38 + bw * 0.2, 0.17, 1]} />}
      {billboard ? <Billboard lockX lockZ>{inner}</Billboard> : inner}
    </group>
  );
};
