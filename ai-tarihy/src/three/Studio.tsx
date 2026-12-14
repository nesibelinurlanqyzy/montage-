// 8–9-көріністерге ортақ заманауи шығармашылық студия: бос қара фон жоқ —
// қабырғалар, үлкен терезе (кешкі қала), сөрелер, өсімдіктер, неон, жылы шамдар.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Glow, textTex} from './World';
import {rng} from '../lib';

let cityTex: THREE.CanvasTexture | null = null;
const windowCity = () => {
  if (cityTex) return cityTex;
  const c = document.createElement('canvas'); c.width = 1024; c.height = 640;
  const g = c.getContext('2d')!; const r = rng(808);
  const gr = g.createLinearGradient(0, 0, 0, 640);
  gr.addColorStop(0, '#2a3a8a'); gr.addColorStop(0.55, '#c070a0'); gr.addColorStop(1, '#ffb070');
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 640);
  let x = 0;
  while (x < 1024) {
    const w = 50 + r() * 80, h = 160 + r() * 330;
    g.fillStyle = ['#2a2350', '#352a5a', '#231d44'][Math.floor(r() * 3)]; g.fillRect(x, 640 - h, w, h);
    for (let yy = 640 - h + 12; yy < 630; yy += 18) for (let xx = x + 6; xx < x + w - 8; xx += 14) if (r() > 0.5) { g.fillStyle = r() > 0.25 ? '#ffd890' : '#9fe0ff'; g.fillRect(xx, yy, 7, 9); }
    x += w + 3;
  }
  cityTex = new THREE.CanvasTexture(c); cityTex.colorSpace = THREE.SRGBColorSpace;
  return cityTex;
};
let woodTex: THREE.CanvasTexture | null = null;
const wood = () => {
  if (woodTex) return woodTex;
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d')!; const r = rng(31);
  for (let i = 0; i < 16; i++) {
    const v = 150 + r() * 30; g.fillStyle = `rgb(${v},${v * 0.72},${v * 0.5})`; g.fillRect(0, i * 32, 512, 31);
    g.fillStyle = 'rgba(80,50,30,0.25)'; g.fillRect(r() * 512, i * 32, 2, 32);
    for (let k = 0; k < 8; k++) { g.fillStyle = 'rgba(90,60,40,0.12)'; g.fillRect(0, i * 32 + r() * 30, 512, 1); }
  }
  woodTex = new THREE.CanvasTexture(c); woodTex.wrapS = woodTex.wrapT = THREE.RepeatWrapping; woodTex.repeat.set(4, 4); woodTex.colorSpace = THREE.SRGBColorSpace;
  return woodTex;
};

const Plant: React.FC<{position: [number, number, number]; t: number; s?: number; seed?: number}> = ({position, t, s = 1, seed = 1}) => {
  const leaves = useMemo(() => { const r = rng(seed); return Array.from({length: 9}, () => [r() * Math.PI * 2, 0.4 + r() * 0.5, 0.25 + r() * 0.2]); }, [seed]);
  return (
    <group position={position} scale={s}>
      <mesh position={[0, 0.2, 0]} castShadow><cylinderGeometry args={[0.2, 0.15, 0.4, 16]} /><meshStandardMaterial color="#e8dccc" /></mesh>
      {leaves.map(([a, h, l], i) => (
        <mesh key={`l${i}`} position={[Math.cos(a) * 0.2, 0.45 + h * 0.6, Math.sin(a) * 0.2]} rotation={[0, -a, 0.5 + Math.sin(t * 1.3 + i) * 0.05]} scale={[l as number, 0.06, 0.12]} castShadow>
          <sphereGeometry args={[1, 10, 8]} />
          <meshStandardMaterial color={i % 3 ? '#3f8a4a' : '#6ab85a'} />
        </mesh>
      ))}
    </group>
  );
};

export const StudioRoom: React.FC<{t: number; dim?: number}> = ({t, dim = 0}) => {
  const neon = textTex('CREATE', {bg: 'rgba(0,0,0,0)', color: '#ff7ab6', size: 150, w: 1024, h: 256});
  const books = useMemo(() => { const r = rng(12); return Array.from({length: 36}, (_, i) => ({h: 0.22 + r() * 0.12, c: ['#d97757', '#5b8bd0', '#ffd21f', '#3f7f6e', '#e8e0d4', '#8a5ac0'][i % 6]})); }, []);
  return (
    <group>
      {/* еден: ағаш */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[16, 16]} /><meshStandardMaterial map={wood()} roughness={0.55} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0.3]} receiveShadow><circleGeometry args={[2.2, 48]} /><meshStandardMaterial color="#e9d8c4" roughness={1} /></mesh>
      {/* артқы қабырға + үлкен терезе */}
      <mesh position={[0, 3, -3.2]} receiveShadow><boxGeometry args={[16, 6, 0.2]} /><meshStandardMaterial color="#efe3d6" /></mesh>
      <mesh position={[0, 2.5, -3.08]}><planeGeometry args={[5.2, 3.2]} /><meshBasicMaterial map={windowCity()} toneMapped={false} /></mesh>
      {[-1.3, 0, 1.3].map((x) => <mesh key={x} position={[x, 2.5, -3.04]}><boxGeometry args={[0.07, 3.2, 0.05]} /><meshStandardMaterial color="#3a3040" /></mesh>)}
      {[[0, 4.12], [0, 0.88]].map(([x, y], i) => <mesh key={i} position={[x, y, -3.03]}><boxGeometry args={[5.4, 0.1, 0.08]} /><meshStandardMaterial color="#3a3040" /></mesh>)}
      {[-2.65, 2.65].map((x) => <mesh key={x} position={[x, 2.5, -3.03]}><boxGeometry args={[0.1, 3.4, 0.08]} /><meshStandardMaterial color="#3a3040" /></mesh>)}
      {/* бүйір қабырғалар */}
      <mesh position={[-5, 3, 0]} receiveShadow><boxGeometry args={[0.2, 6, 12]} /><meshStandardMaterial color="#e6d6ea" /></mesh>
      <mesh position={[5, 3, 0]} receiveShadow><boxGeometry args={[0.2, 6, 12]} /><meshStandardMaterial color="#d6e2ea" /></mesh>
      {/* сөрелер мен кітаптар */}
      {[-3.9, 3.9].map((x, s) => (
        <group key={x} position={[x, 0, -2.9]}>
          {[0.9, 1.7, 2.5].map((y) => <mesh key={y} position={[0, y, 0]} castShadow><boxGeometry args={[1.6, 0.06, 0.4]} /><meshStandardMaterial color="#8a5a3c" /></mesh>)}
          {books.slice(s * 18, s * 18 + 18).map((b, i) => <mesh key={i} position={[-0.65 + (i % 6) * 0.17, 0.93 + Math.floor(i / 6) * 0.8 + b.h / 2, 0]} castShadow><boxGeometry args={[0.13, b.h, 0.28]} /><meshStandardMaterial color={b.c} /></mesh>)}
        </group>
      ))}
      {/* неон жазу */}
      <mesh position={[3.9, 3.6, -3.08]}><planeGeometry args={[1.8, 0.45]} /><meshBasicMaterial map={neon} transparent toneMapped={false} opacity={0.75 + 0.25 * Math.abs(Math.sin(t * 3))} /></mesh>
      <Glow position={[3.9, 3.6, -2.9]} size={2.2} color="#ff7ab6" opacity={0.35 * (1 - dim)} />
      {/* плакаттар */}
      {[[-3.9, 3.6, '#5b8bd0'], [-2.9, 3.5, '#ffd21f']].map(([x, y, c], i) => (
        <group key={i} position={[x as number, y as number, -3.09]}>
          <mesh><planeGeometry args={[0.7, 0.9]} /><meshStandardMaterial color={c as string} /></mesh>
          <mesh position={[0, 0.1, 0.01]}><circleGeometry args={[0.18, 20]} /><meshStandardMaterial color="#ffffff" /></mesh>
        </group>
      ))}
      <Plant position={[-2.3, 0, -1.6]} t={t} s={1.6} seed={3} />
      <Plant position={[2.4, 0, -1.8]} t={t} s={1.3} seed={7} />
      <Plant position={[-3.4, 0, 1.2]} t={t} s={1.2} seed={9} />
      {/* жылы аспалы шамдар */}
      {[-1.6, 1.6].map((x) => (
        <group key={x} position={[x, 3.3, -0.6]}>
          <mesh position={[0, 0.8, 0]}><cylinderGeometry args={[0.01, 0.01, 1.6]} /><meshStandardMaterial color="#222" /></mesh>
          <mesh><coneGeometry args={[0.22, 0.22, 20, 1, true]} /><meshStandardMaterial color="#d97757" side={2} /></mesh>
          <Glow position={[0, -0.12, 0]} size={1.2} color="#ffd0a0" opacity={0.8} />
        </group>
      ))}
    </group>
  );
};
