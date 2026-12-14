// 2D мультфильм кейіпкер 3D кеңістікте (billboard): референстегідей қара контур,
// сопақ дене, домалақ бас, қызыл мұрын. Әр бөлігі жеке анимацияланады.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Billboard} from '@react-three/drei';
import {C} from '../theme';
import {hash} from '../lib';

export type Emotion = 'neutral' | 'happy' | 'surprised' | 'think' | 'worried' | 'focus';
export type Action = 'idle' | 'walk' | 'type' | 'talk' | 'raise' | 'point' | 'cheer' | 'hold' | 'write' | 'chin';
export type Hat = 'none' | 'fedora' | 'cap' | 'beanie' | 'hairM' | 'hairF' | 'bald' | 'curly' | 'bun';

export type CharProps = {
  t: number; // секунд
  seed?: number;
  position?: [number, number, number];
  scale?: number;
  body?: string;
  coat?: 'coat' | 'lab' | 'suit' | 'hoodie' | 'dress';
  skin?: string;
  hat?: Hat;
  hatColor?: string;
  glasses?: boolean;
  tie?: string;
  emotion?: Emotion;
  action?: Action;
  look?: number; // қарашықтың бағыты -1..1
  facing?: number; // бұрылу: 0 — көрерменге, ±1 — профиль жаққа
  sitting?: boolean;
  billboard?: boolean;
  walkSpeed?: number;
  shadow?: boolean;
};

const mats = new Map<string, THREE.MeshBasicMaterial>();
const M = (color: string, opacity = 1) => {
  const k = color + opacity;
  if (!mats.has(k)) {
    mats.set(k, new THREE.MeshBasicMaterial({color, transparent: opacity < 1, opacity, toneMapped: false}));
  }
  return mats.get(k)!;
};
const circle = new THREE.CircleGeometry(1, 48);
const plane = new THREE.PlaneGeometry(1, 1);
const halfCircle = new THREE.CircleGeometry(1, 32, 0, Math.PI);
const ringArc = (a0: number, a1: number) => new THREE.RingGeometry(0.75, 1, 24, 1, a0, a1 - a0);
const smileGeo = ringArc(Math.PI * 1.15, Math.PI * 1.85);
const frownGeo = ringArc(Math.PI * 0.2, Math.PI * 0.8);

// контурмен эллипс
const Blob: React.FC<{w: number; h: number; color: string; z?: number; line?: number; x?: number; y?: number; rot?: number}> = ({
  w, h, color, z = 0, line = 0.028, x = 0, y = 0, rot = 0,
}) => (
  <group position={[x, y, z]} rotation={[0, 0, rot]}>
    <mesh geometry={circle} material={M(C.outline)} scale={[w / 2 + line, h / 2 + line, 1]} position={[0, 0, -0.001]} />
    <mesh geometry={circle} material={M(color)} scale={[w / 2, h / 2, 1]} />
  </group>
);
const Rect: React.FC<{w: number; h: number; color: string; x?: number; y?: number; z?: number; rot?: number; line?: number}> = ({
  w, h, color, x = 0, y = 0, z = 0, rot = 0, line = 0,
}) => (
  <group position={[x, y, z]} rotation={[0, 0, rot]}>
    {line > 0 && <mesh geometry={plane} material={M(C.outline)} scale={[w + line * 2, h + line * 2, 1]} position={[0, 0, -0.001]} />}
    <mesh geometry={plane} material={M(color)} scale={[w, h, 1]} />
  </group>
);
// тармақ: иық нүктесінен айналатын таяқ + қол
const Limb: React.FC<{x: number; y: number; z: number; rot: number; len: number; hand?: string; thick?: number; sleeve?: string}> = ({
  x, y, z, rot, len, hand, thick = 0.045, sleeve,
}) => (
  <group position={[x, y, z]} rotation={[0, 0, rot]}>
    <mesh geometry={plane} material={M(C.outline)} scale={[thick, len, 1]} position={[0, -len / 2, 0]} />
    {sleeve && <mesh geometry={plane} material={M(sleeve)} scale={[thick * 0.55, len * 0.45, 1]} position={[0, -len * 0.22, 0.001]} />}
    {hand && <Blob w={0.1} h={0.1} color={hand} y={-len} z={0.002} line={0.018} />}
  </group>
);

export const Character: React.FC<CharProps> = (p) => {
  const {
    t, seed = 1, position = [0, 0, 0], scale = 1, body = C.coats[seed % C.coats.length], coat = 'coat',
    skin = C.skin, hat = 'none', hatColor = '#5a3b2a', glasses = false, tie, emotion = 'neutral', action = 'idle',
    look = 0, facing = 0, sitting = false, billboard = true, walkSpeed = 1, shadow = true,
  } = p;
  const r = useMemo(() => hash(seed), [seed]);
  const ph = r * 10; // фаза
  // --- анимация параметрлері ---
  const walk = action === 'walk';
  const wcyc = (t * 5.2 * walkSpeed + ph) ;
  const bob = walk ? Math.abs(Math.sin(wcyc)) * 0.05 : Math.sin(t * 2 + ph) * 0.012; // тыныс алу
  const sway = walk ? Math.sin(wcyc) * 0.04 : Math.sin(t * 1.3 + ph) * 0.02;
  const legA = walk ? Math.sin(wcyc) * 0.45 : 0;
  // қолдар
  let armL = 0.18 + Math.sin(t * 1.7 + ph) * 0.03, armR = -0.18 - Math.sin(t * 1.5 + ph) * 0.03;
  let lenL = 0.42, lenR = 0.42;
  if (walk) { armL = 0.2 - legA * 0.8; armR = -0.2 - legA * 0.8; }
  if (action === 'type') { armL = 1.15 + Math.sin(t * 22 + ph) * 0.12; armR = -1.15 + Math.sin(t * 19 + ph + 1) * 0.12; lenL = lenR = 0.34; }
  if (action === 'write') { armR = -2.3 + Math.sin(t * 9) * 0.25; armL = 0.25; }
  if (action === 'raise') { armR = -2.8 + Math.sin(t * 6 + ph) * 0.12; }
  if (action === 'point') { armR = -1.75; lenR = 0.46; }
  if (action === 'cheer') { armL = 2.6 + Math.sin(t * 10 + ph) * 0.2; armR = -2.6 - Math.sin(t * 10 + ph) * 0.2; }
  if (action === 'hold') { armL = 1.0; armR = -1.0; lenL = lenR = 0.3; }
  if (action === 'chin') { armR = -2.55; lenR = 0.34; }
  if (action === 'talk') { armR = -0.6 - Math.abs(Math.sin(t * 3 + ph)) * 0.6; armL = 0.4 + Math.sin(t * 2.3 + ph) * 0.15; }
  // көз жыпылықтау (әр 2.5–4 сек)
  const per = 2.6 + r * 1.6;
  const bl = ((t + ph) % per) / per;
  const blink = bl > 0.955 ? 0.1 : 1;
  const surprised = emotion === 'surprised';
  const eyeS = surprised ? 1.3 : emotion === 'focus' ? 0.85 : 1;
  const talking = action === 'talk' || action === 'cheer';
  const mouthOpen = talking ? 0.4 + Math.abs(Math.sin(t * 13 + ph)) * 0.6 : 0;
  const headTilt = emotion === 'think' ? 0.12 : walk ? sway * 0.8 : Math.sin(t * 0.9 + ph) * 0.04;
  const lookX = look * 0.022 + facing * 0.03;

  const bw = coat === 'dress' ? 0.62 : 0.56, bh = 0.74;
  const bodyY = (sitting ? 0.36 : 0.62) + bob;
  const headY = bodyY + bh / 2 + 0.17;

  const inner = (
    <group rotation={[0, 0, sway * 0.4]}>
      {/* аяқтар */}
      {!sitting ? (
        <>
          <Limb x={-0.11} y={bodyY - bh / 2 + 0.08} z={-0.02} rot={legA} len={0.34} thick={0.055} />
          <Limb x={0.11} y={bodyY - bh / 2 + 0.08} z={-0.02} rot={-legA} len={0.34} thick={0.055} />
          <Blob w={0.15} h={0.07} color={C.outline} x={-0.11 + Math.sin(legA) * 0.34 - 0.02} y={bodyY - bh / 2 - 0.25 + (1 - Math.cos(legA)) * 0.34} z={-0.015} line={0} />
          <Blob w={0.15} h={0.07} color={C.outline} x={0.11 - Math.sin(legA) * 0.34 + 0.02} y={bodyY - bh / 2 - 0.25 + (1 - Math.cos(legA)) * 0.34} z={-0.015} line={0} />
        </>
      ) : (
        <>
          <Rect w={0.06} h={0.18} color={C.outline} x={-0.12} y={bodyY - bh / 2 - 0.02} z={0.03} />
          <Rect w={0.06} h={0.18} color={C.outline} x={0.12} y={bodyY - bh / 2 - 0.02} z={0.03} />
        </>
      )}
      {/* артқы қол */}
      <Limb x={-bw / 2 + 0.04} y={bodyY + 0.16} z={-0.01} rot={armL} len={lenL} hand={skin} sleeve={undefined} />
      {/* дене */}
      <Blob w={bw} h={bh} color={body} y={bodyY} z={0} line={0.032} />
      {coat === 'lab' && (
        <>
          <Rect w={0.018} h={bh * 0.75} color="#c9d3de" y={bodyY - 0.04} z={0.004} />
          <Blob w={0.08} h={0.06} color="#7fb7e6" x={0.12} y={bodyY + 0.1} z={0.004} line={0.012} />
        </>
      )}
      {coat === 'coat' && (
        <>
          {[0.12, -0.02, -0.16].map((yy, i) => (
            <Blob key={i} w={0.035} h={0.035} color="#1d1d1d" y={bodyY + yy} z={0.004} line={0} />
          ))}
        </>
      )}
      {coat === 'suit' && (
        <>
          <mesh geometry={plane} material={M('#f2f2f2')} scale={[0.14, 0.3, 1]} position={[0, bodyY + 0.2, 0.003]} />
          <Rect w={0.045} h={0.22} color={tie || C.red} y={bodyY + 0.16} z={0.005} />
        </>
      )}
      {coat === 'hoodie' && <Blob w={0.36} h={0.12} color={body} y={bodyY + bh / 2 - 0.04} z={0.004} line={0.02} />}
      {tie && coat !== 'suit' && <Rect w={0.04} h={0.18} color={tie} y={bodyY + 0.22} z={0.005} />}
      {/* шарф (референстегідей) */}
      {coat === 'coat' && <Rect w={0.26} h={0.06} color={hash(seed + 3) > 0.5 ? '#d9b31f' : '#c8322d'} y={bodyY + bh / 2 - 0.04} z={0.006} line={0.012} />}
      {/* алдыңғы қол */}
      <Limb x={bw / 2 - 0.04} y={bodyY + 0.16} z={0.02} rot={armR} len={lenR} hand={skin} />
      {/* бас */}
      <group position={[facing * 0.04, headY, 0.03]} rotation={[0, 0, headTilt]}>
        {hat === 'hairF' && <Blob w={0.62} h={0.66} color="#3a2418" y={-0.06} z={-0.008} line={0.026} />}
        {hat === 'bun' && <Blob w={0.2} h={0.18} color="#3a2418" y={0.3} z={-0.008} line={0.022} />}
        <Blob w={0.52} h={0.5} color={skin} line={0.03} />
        {/* көздер */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.095 + facing * 0.05, 0.04, 0.004]} scale={[eyeS, eyeS * blink, 1]}>
            <Blob w={0.13} h={0.14} color="#ffffff" line={0.016} />
            <Blob w={0.055} h={0.06} color={C.outline} x={lookX} y={emotion === 'think' ? 0.025 : 0} z={0.002} line={0} />
            <Blob w={0.018} h={0.018} color="#ffffff" x={lookX + 0.012} y={0.015} z={0.003} line={0} />
          </group>
        ))}
        {/* қастар */}
        {[-1, 1].map((s) => {
          const tilt = emotion === 'worried' ? s * -0.35 : emotion === 'focus' ? s * 0.3 : emotion === 'think' ? (s > 0 ? 0.25 : -0.05) : 0;
          const lift = surprised ? 0.05 : emotion === 'happy' ? 0.02 : 0;
          return <Rect key={s} w={0.09} h={0.022} color={C.outline} x={s * 0.1 + facing * 0.05} y={0.15 + lift} z={0.006} rot={tilt} />;
        })}
        {/* мұрын, ұрт */}
        <Blob w={0.075} h={0.07} color={C.nose} x={facing * 0.07} y={-0.04} z={0.009} line={0.014} />
        <Blob w={0.09} h={0.06} color={C.cheek} x={-0.15} y={-0.07} z={0.005} line={0} />
        <Blob w={0.09} h={0.06} color={C.cheek} x={0.15} y={-0.07} z={0.005} line={0} />
        {/* ауыз */}
        <group position={[facing * 0.05, -0.135, 0.008]}>
          {surprised || mouthOpen > 0 ? (
            <Blob w={0.07 + mouthOpen * 0.02} h={surprised ? 0.085 : 0.02 + mouthOpen * 0.06} color="#5a1a1a" line={0.012} />
          ) : emotion === 'worried' ? (
            <mesh geometry={frownGeo} material={M(C.outline)} scale={[0.06, 0.04, 1]} position={[0, -0.04, 0]} />
          ) : emotion === 'happy' ? (
            <>
              <mesh geometry={halfCircle} material={M('#5a1a1a')} scale={[0.07, 0.06, 1]} rotation={[0, 0, Math.PI]} />
            </>
          ) : (
            <mesh geometry={smileGeo} material={M(C.outline)} scale={[0.055, 0.04, 1]} position={[0, 0.03, 0]} />
          )}
        </group>
        {glasses && (
          <>
            {[-1, 1].map((s) => (
              <mesh key={s} geometry={new THREE.RingGeometry(0.075, 0.09, 28)} material={M(C.outline)} position={[s * 0.095 + facing * 0.05, 0.04, 0.012]} />
            ))}
            <Rect w={0.04} h={0.014} color={C.outline} x={facing * 0.05} y={0.045} z={0.012} />
          </>
        )}
        {/* бас киім / шаш */}
        {hat === 'fedora' && (
          <group position={[0, 0.2, 0.012]}>
            <Rect w={0.66} h={0.05} color={hatColor} y={0} line={0.02} />
            <Blob w={0.4} h={0.26} color={hatColor} y={0.08} z={-0.002} line={0.024} />
            <Rect w={0.4} h={0.04} color="#1f1f1f" y={0.04} z={0.002} />
          </group>
        )}
        {hat === 'cap' && (
          <group position={[0, 0.2, 0.012]}>
            <Blob w={0.5} h={0.24} color={hatColor} y={0.04} line={0.024} />
            <Rect w={0.28} h={0.04} color={hatColor} x={0.2} y={-0.04} line={0.016} />
          </group>
        )}
        {hat === 'beanie' && (
          <group position={[0, 0.17, 0.012]}>
            <Blob w={0.54} h={0.3} color={hatColor} y={0.05} line={0.024} />
            <Rect w={0.54} h={0.07} color="#f1efe9" y={-0.04} line={0.016} />
          </group>
        )}
        {hat === 'hairM' && <mesh geometry={halfCircle} material={M('#2b1a12')} scale={[0.27, 0.16, 1]} position={[0, 0.1, 0.007]} />}
        {(hat === 'hairF' || hat === 'bun') && <mesh geometry={halfCircle} material={M('#3a2418')} scale={[0.27, 0.15, 1]} position={[0, 0.11, 0.007]} />}
        {hat === 'curly' && [-0.18, -0.06, 0.06, 0.18].map((x, i) => <Blob key={i} w={0.15} h={0.15} color="#2b1a12" x={x} y={0.2 - Math.abs(x) * 0.3} z={0.007} line={0.016} />)}
        {hat === 'bald' && <Rect w={0.1} h={0.12} color="#9a9a9a" x={-0.24} y={0.02} z={0.007} />}
      </group>
    </group>
  );
  return (
    <group position={position} scale={scale}>
      {shadow && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} geometry={circle} material={M('#000000', 0.28)} scale={[0.38, 0.16, 1]} />
      )}
      {billboard ? <Billboard lockX lockZ>{inner}</Billboard> : inner}
    </group>
  );
};
