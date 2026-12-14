// 4-КӨРІНІС — 1997, DEEP BLUE (29.56–36.23 с)
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {Stage} from '../three/Stage';
import {Rig, Lights} from '../three/Rig';
import {Glow, Particles, textTex} from '../three/World';
import {Character, Hat} from '../three/Character';
import {Chair, useScreen} from '../three/Props';
import {path, prog, ease, clamp01, rng, lerp} from '../lib';
import {C} from '../theme';

const lathe = (pts: [number, number][]) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 20);
const GEO = {
  pawn: lathe([[0, 0], [0.16, 0], [0.16, 0.04], [0.09, 0.08], [0.06, 0.2], [0.1, 0.24], [0.09, 0.3], [0, 0.36]]),
  king: lathe([[0, 0], [0.19, 0], [0.19, 0.05], [0.11, 0.1], [0.08, 0.4], [0.13, 0.45], [0.1, 0.52], [0.03, 0.56], [0, 0.6]]),
  queen: lathe([[0, 0], [0.18, 0], [0.18, 0.05], [0.1, 0.1], [0.07, 0.38], [0.13, 0.44], [0.08, 0.5], [0, 0.54]]),
  rook: lathe([[0, 0], [0.17, 0], [0.17, 0.05], [0.11, 0.1], [0.11, 0.3], [0.15, 0.32], [0.15, 0.42], [0, 0.42]]),
  bishop: lathe([[0, 0], [0.16, 0], [0.16, 0.05], [0.09, 0.1], [0.06, 0.3], [0.1, 0.38], [0.04, 0.48], [0, 0.5]]),
};
const SQ = 0.19;

const Board: React.FC<{t: number}> = ({t}) => {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const g = c.getContext('2d')!;
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#6b4428' : '#efd9b4'; g.fillRect(x * 64, y * 64, 64, 64); }
    const tx = new THREE.CanvasTexture(c);
    tx.colorSpace = THREE.SRGBColorSpace;
    return tx;
  }, []);
  const pieces = useMemo(() => {
    const r = rng(1997);
    const list: {k: keyof typeof GEO; x: number; z: number; white: boolean}[] = [];
    const kinds: (keyof typeof GEO)[] = ['rook', 'pawn', 'bishop', 'queen', 'pawn', 'pawn'];
    for (let i = 0; i < 14; i++) list.push({k: kinds[Math.floor(r() * kinds.length)], x: Math.floor(r() * 8), z: Math.floor(r() * 8), white: i % 2 === 0});
    return list;
  }, []);
  const sq = (n: number) => (n - 3.5) * SQ;
  // Deep Blue жүрісі (33.2 с) және ақ патшаның құлауы (35.8 с)
  const mv = prog(t, 33.2, 33.9, ease.inOut);
  const hop = Math.sin(mv * Math.PI) * 0.25;
  const fall = prog(t, 35.75, 36.15, ease.in);
  const mat = (w: boolean) => new THREE.MeshStandardMaterial({color: w ? '#f4efe4' : '#22232a', roughness: 0.35, metalness: 0.1});
  const mW = useMemo(() => mat(true), []);
  const mB = useMemo(() => mat(false), []);
  return (
    <group position={[0, 0.82, 0]}>
      <mesh position={[0, -0.03, 0]} castShadow receiveShadow><boxGeometry args={[SQ * 8 + 0.16, 0.06, SQ * 8 + 0.16]} /><meshStandardMaterial color="#3a2414" /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} receiveShadow><planeGeometry args={[SQ * 8, SQ * 8]} /><meshStandardMaterial map={tex} roughness={0.5} /></mesh>
      {pieces.map((p, i) => (
        <mesh key={i} geometry={GEO[p.k]} material={p.white ? mW : mB} position={[sq(p.x), 0, sq(p.z)]} scale={0.5} castShadow />
      ))}
      {/* Deep Blue (қара) ферзі жүреді */}
      <mesh geometry={GEO.queen} material={mB} position={[lerp(sq(1), sq(5), mv), hop, lerp(sq(1), sq(5), mv)]} scale={0.5} castShadow />
      {/* ақ патша құлайды */}
      <group position={[sq(6), 0, sq(6)]} rotation={[0, 0, -fall * Math.PI / 2.1]}>
        <mesh geometry={GEO.king} material={mW} scale={0.5} castShadow />
      </group>
    </group>
  );
};

const Clock: React.FC<{t: number}> = ({t}) => (
  <group position={[0.55, 0.82, 0.25]} rotation={[0, -0.9, 0]}>
    <mesh position={[0, 0.12, 0]} castShadow><boxGeometry args={[0.5, 0.24, 0.16]} /><meshStandardMaterial color="#5a3a24" /></mesh>
    {[-0.12, 0.12].map((x, i) => (
      <group key={i} position={[x, 0.13, 0.085]}>
        <mesh><circleGeometry args={[0.09, 24]} /><meshStandardMaterial color="#f4efe4" /></mesh>
        <mesh position={[0, 0, 0.005]} rotation={[0, 0, -(i ? t * 3 : t * 0.5)]}>
          <planeGeometry args={[0.012, 0.15]} />
          <meshBasicMaterial color="#d7263d" />
        </mesh>
      </group>
    ))}
  </group>
);

const DeepBlue: React.FC<{t: number}> = ({t}) => {
  const screen = useScreen(512, 384, (g, W, H) => {
    g.fillStyle = '#071433';
    g.fillRect(0, 0, W, H);
    g.font = '700 30px "DejaVu Sans Mono", monospace';
    g.fillStyle = '#7fb2ff';
    g.fillText('DEEP BLUE', 20, 44);
    g.fillStyle = '#c8dcff';
    g.font = '700 26px Montserrat, sans-serif';
    g.fillText('СЕКУНДЫНА ≈200 МЛН', 20, 100);
    g.fillText('ПОЗИЦИЯ ЕСЕПТЕЙДІ', 20, 136);
    // есептеу жолақтары
    for (let i = 0; i < 5; i++) {
      const w = (0.35 + 0.65 * Math.abs(Math.sin(t * 3 + i * 1.7))) * (W - 40);
      g.fillStyle = '#16305e'; g.fillRect(20, 176 + i * 38, W - 40, 22);
      g.fillStyle = i % 2 ? '#3d8bff' : '#7fb2ff'; g.fillRect(20, 176 + i * 38, w, 22);
    }
  }, [t]);
  const lbl = textTex('DEEP BLUE', {bg: '#0b2a6b', color: '#ffffff', size: 120, radius: 20});
  return (
    <group position={[0.7, 0, -2.6]} rotation={[0, -0.15, 0]}>
      {[-0.55, 0.55].map((x, i) => (
        <group key={i} position={[x, 0, 0]}>
          <mesh position={[0, 1.1, 0]} castShadow><boxGeometry args={[0.95, 2.2, 0.9]} /><meshStandardMaterial color="#111621" roughness={0.3} metalness={0.5} /></mesh>
          {Array.from({length: 10}, (_, k) => (
            <mesh key={k} position={[0, 0.3 + k * 0.18, 0.455]}>
              <planeGeometry args={[0.7, 0.04]} />
              <meshBasicMaterial color={Math.sin(t * 6 + k + i * 2) > 0.2 ? '#3d8bff' : '#16264a'} toneMapped={false} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[0, 2.38, 0.3]}><planeGeometry args={[1.9, 0.48]} /><meshBasicMaterial map={lbl} toneMapped={false} /></mesh>
      <Glow position={[0, 1.2, 0.8]} size={3} color="#3d6bff" opacity={0.35} />
      {/* монитор (5-көрініске өту осы экран арқылы) */}
      <group position={[-1.75, 0.8, 0.6]} rotation={[0, 0.5, 0]}>
        <mesh position={[0, 0.3, 0]} castShadow><boxGeometry args={[0.7, 0.55, 0.45]} /><meshStandardMaterial color="#2a2e38" /></mesh>
        <mesh position={[0, 0.3, 0.226]}><planeGeometry args={[0.6, 0.45]} /><meshBasicMaterial map={screen} toneMapped={false} /></mesh>
      </group>
    </group>
  );
};

export const S4: React.FC<{t: number}> = ({t}) => {
  const crowd = useMemo(() => {
    const r = rng(97);
    const hats: Hat[] = ['hairM', 'long', 'bald', 'curly', 'bun', 'cap', 'pomp', 'bob', 'afro', 'side', 'pony', 'buzz'];
    return Array.from({length: 26}, (_, i) => ({
      x: (i % 2 ? 1 : -1) * (3.9 + (Math.floor(i / 2) % 3) * 0.75 + (r() - 0.5) * 0.2), z: -1.6 + Math.floor(i / 6) * 0.85 + (r() - 0.5) * 0.3, hat: hats[i % hats.length], body: C.coats[Math.floor(r() * C.coats.length)], seed: 400 + i,
      photo: i % 5 === 2, build: (['normal', 'slim', 'round', 'tall', 'short'] as const)[i % 5], glasses: i % 4 === 1, skin: [C.skin, C.skin2, C.skin3][i % 3],
      hair: ['#1a1410', '#5a3a1a', '#c08a3a', '#8a8a8a'][i % 4],
    }));
  }, []);
  const v = path(
    [
      {t: 29.56, v: [1.2, 4.6, 7.8, 0, 1.0, -0.6]},
      {t: 31.6, v: [0.8, 2.8, 5.0, -0.3, 0.45, -0.1]},
      {t: 33.1, v: [0.1, 4.5, 5.2, 0.0, 0.0, 0.1]},
      {t: 35.7, v: [0.05, 4.3, 4.9, 0.0, 0.05, 0.0]},
      {t: 36.25, v: [0.2, 4.5, 5.1, 0.05, 0.1, 0.0]},
    ],
    t,
  );
  const impact = clamp01(1 - (t - 35.75) / 0.5) * (t >= 35.75 ? 1 : 0);
  const shake = impact * 0.06;
  const sx = Math.sin(t * 90) * shake, sy = Math.cos(t * 77) * shake;
  const tense = prog(t, 31.6, 33.1);
  // фотоаппарат жарқылдары
  const flashes = crowd.filter((c) => c.photo).map((c, i) => {
    const ph = ((t * 1.7 + i * 0.37) % 1);
    const on = t > 35.75 ? ph < 0.18 : ph < 0.06 && i % 2 === 0;
    return {c, on};
  });
  return (
    <AbsoluteFill>
      <Stage fog={['#1c2244', 12, 28]} exposure={1.2}>
        <Rig pos={[v[0] + sx, v[1] + sy, v[2]]} look={v.slice(3)} fov={46 - tense * 4} />
        <color attach="background" args={['#1c2244']} />
        <Lights sun="#ffffff" sunPos={[0, 10, 2]} sunI={1.6 - tense * 0.4} ambI={0.7} amb="#6a70a8" hemiTop="#8090c0" hemiBottom="#141018" shadowSize={6} />
        <spotLight position={[0, 6, 1]} angle={0.45} penumbra={0.6} intensity={60} color="#fff1d6" castShadow target-position={[0, 0.8, 0]} />
        <pointLight position={[0, 2, 0]} intensity={tense * 6 + impact * 30} color={impact > 0 ? '#ffffff' : '#ff3b3b'} distance={6} />
        {/* сахна */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[30, 30]} /><meshStandardMaterial color="#5a2a32" roughness={0.9} /></mesh>
        {/* сатылы орындықтар, перде, прожекторлар */}
        {[0, 1, 2].map((k) => <mesh key={k} position={[0, 0.25 + k * 0.5, -5.2 - k * 0.9]} receiveShadow><boxGeometry args={[16, 0.5 + k, 0.9]} /><meshStandardMaterial color={['#3a3f6a', '#343960', '#2e3356'][k]} /></mesh>)}
        {Array.from({length: 24}, (_, i) => {
          const k = i % 3, x = -7 + Math.floor(i / 3) * 2 + (k % 2) * 0.6;
          return <mesh key={i} position={[x, 0.75 + k * 0.5 + Math.sin(t * 3 + i) * 0.02, -5.1 - k * 0.9]}><sphereGeometry args={[0.2, 12, 12]} /><meshStandardMaterial color={['#e0a87a', '#c98d68', '#f0c8a8'][i % 3]} /></mesh>;
        })}
        {[-1, 1].map((sd) => Array.from({length: 6}, (_, i) => <mesh key={`${sd}${i}`} position={[sd * (5 + i * 0.35), 3, -3.3 + i * 0.05]} rotation={[0, sd * 0.3, 0]}><cylinderGeometry args={[0.2, 0.2, 6, 10, 1, true, 0, Math.PI]} /><meshStandardMaterial color="#8a1e2a" side={2} roughness={0.8} /></mesh>))}
        {[-3, 0, 3].map((x) => <group key={x} position={[x, 5.6, 0]}><mesh><cylinderGeometry args={[0.15, 0.25, 0.4, 12]} /><meshStandardMaterial color="#222" /></mesh><Glow position={[0, -0.25, 0]} size={1.4} color="#fff3d6" /></group>)}
        <mesh position={[0, 0.1, 0]} receiveShadow><cylinderGeometry args={[3.4, 3.5, 0.2, 48]} /><meshStandardMaterial color="#2a2f4a" /></mesh>
        <mesh position={[0, 3, -3.5]}><planeGeometry args={[14, 6]} /><meshStandardMaterial color="#2a3468" /></mesh>
        {/* үлкен демонстрациялық тақта */}
        <mesh position={[-3.2, 2.6, -3.44]}><planeGeometry args={[1.8, 1.8]} /><meshBasicMaterial map={textTex('♔ ♕ ♖', {bg: '#efd9b4', color: '#3a2414', size: 160, w: 512, h: 512})} /></mesh>
        <mesh position={[0, 4.6, -3.45]}><planeGeometry args={[6, 0.9]} /><meshBasicMaterial map={textTex('1997 · NEW YORK', {bg: '#0f1430', color: '#9fb6ff', size: 110})} toneMapped={false} /></mesh>
        {/* үстел */}
        <mesh position={[0, 0.79, 0]} castShadow receiveShadow><boxGeometry args={[1.6, 0.06, 2.9]} /><meshStandardMaterial color="#2a1a10" /></mesh>
        <mesh position={[0, 0.45, 0]}><boxGeometry args={[1.3, 0.7, 2.6]} /><meshStandardMaterial color="#1c120c" /></mesh>
        <Board t={t} />
        <Clock t={t} />
        <DeepBlue t={t} />
        <Chair position={[-0.42, 0.2, 1.55]} rotY={0} color="#3a1a1a" />
        {/* әлем чемпионы (мультфильм бейнесі) */}
        <Character
          t={t} seed={41} position={[-0.42, 0.22, 1.85]} coat="suit" body="#2a2f3a" hat="side" hair="#1a1410" tie="#8a2e2e" build="normal" sitting
          action={t > 35.75 ? 'chin' : t > 33.9 ? 'chin' : 'idle'} emotion={t > 35.75 ? 'worried' : t > 31.6 ? 'focus' : 'think'} look={1} facing={0.4}
        />
        {/* оператор (Deep Blue жүрісін тақтаға қояды) */}
        <Character t={t} seed={42} position={[0.75, 0.22, -1.45]} coat="suit" body="#1f3a6b" hat="buzz" hair="#2a2a2a" glasses="square" skin={C.skin2} sitting action={t > 33.1 && t < 33.9 ? 'point' : 'idle'} emotion="neutral" look={-1} facing={-0.3} />
        {/* көрермендер, журналистер, фотографтар */}
        {crowd.map((c, i) => (
          <Character key={i} t={t} seed={c.seed} position={[c.x, 0, c.z]} scale={0.95} hat={c.hat} body={c.body} coat={(['suit', 'jacket', 'sweater', 'dress', 'coat', 'vest'] as const)[i % 6]}
            build={c.build} glasses={c.glasses} skin={c.skin} hair={c.hair} props={c.photo ? 'camera' : i % 7 === 3 ? 'clipboard' : 'none'}
            action={c.photo ? 'hold' : t > 35.75 ? (i % 2 ? 'cheer' : 'raise') : 'idle'} emotion={t > 35.75 ? 'surprised' : t > 31.6 ? 'worried' : 'neutral'} look={i % 2 ? -1 : 1} facing={i % 2 ? -0.5 : 0.5} />
        ))}
        {flashes.map(({c, on}, i) => on ? <Glow key={i} position={[c.x + 0.15, 1.45, c.z - 0.2]} size={2.4} color="#ffffff" opacity={1} /> : null)}
        <Particles t={t} count={120} box={[10, 5, 6]} center={[0, 2.5, -1.8]} color="#bcd0ff" size={0.05} rise={0.1} />
      </Stage>
      <AbsoluteFill style={{background: '#ffffff', opacity: impact * 0.28}} />
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, transparent 45%, rgba(120,0,0,0.55) 100%)', opacity: tense * (1 - impact)}} />
    </AbsoluteFill>
  );
};
