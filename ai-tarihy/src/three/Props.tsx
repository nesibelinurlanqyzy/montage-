// Технология заттары: 1950 жж. алып компьютер шкафтары, магниттік таспа,
// пульт, CRT терминал, үстел, орындық, экран текстурасы.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {rng} from '../lib';

const metal = (c: string, r = 0.5, m = 0.3) => new THREE.MeshStandardMaterial({color: c, roughness: r, metalness: m});

// Шамдары жыпылықтайтын шкаф
export const Cabinet: React.FC<{position: [number, number, number]; t: number; seed?: number; w?: number; h?: number; color?: string; rotY?: number}> = ({
  position, t, seed = 1, w = 1.2, h = 2.6, color = '#7d8a8f', rotY = 0,
}) => {
  const lamps = useMemo(() => {
    const r = rng(seed);
    const res: {x: number; y: number; c: string; f: number; p: number}[] = [];
    const cols = 6, rows = 9;
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++)
        res.push({x: -w / 2 + 0.16 + (x * (w - 0.32)) / (cols - 1), y: h * 0.42 + (y * h * 0.48) / (rows - 1), c: ['#ff5a3c', '#ffd23f', '#7cff6b', '#ffffff'][Math.floor(r() * 4)], f: 1 + r() * 4, p: r() * 6});
    return res;
  }, [seed, w, h]);
  const body = useMemo(() => metal(color, 0.55, 0.35), [color]);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, h / 2, 0]} material={body} castShadow receiveShadow><boxGeometry args={[w, h, 0.8]} /></mesh>
      <mesh position={[0, h * 0.66, 0.41]}><planeGeometry args={[w - 0.12, h * 0.55]} /><meshStandardMaterial color="#2a2f33" roughness={0.6} /></mesh>
      {lamps.map((l, i) => {
        const on = Math.sin(t * l.f + l.p) > 0.1;
        return (
          <mesh key={i} position={[l.x, l.y, 0.42]}>
            <circleGeometry args={[0.035, 10]} />
            <meshBasicMaterial color={on ? l.c : '#3a3a3a'} toneMapped={false} />
          </mesh>
        );
      })}
      {/* төменгі панель: ауыстырғыштар */}
      {Array.from({length: 5}, (_, i) => (
        <mesh key={i} position={[-w / 2 + 0.2 + i * ((w - 0.4) / 4), h * 0.22, 0.42]}>
          <boxGeometry args={[0.08, 0.16, 0.05]} />
          <meshStandardMaterial color="#c9c2b0" />
        </mesh>
      ))}
      <mesh position={[0, h * 0.06, 0.41]}><planeGeometry args={[w - 0.1, 0.08]} /><meshStandardMaterial color="#3d4448" /></mesh>
    </group>
  );
};

// Айналатын магниттік таспа
export const TapeDrive: React.FC<{position: [number, number, number]; t: number; speed?: number; rotY?: number}> = ({position, t, speed = 3, rotY = 0}) => {
  const reel = (y: number, dir: number) => (
    <group position={[0, y, 0.42]} rotation={[0, 0, t * speed * dir]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.34, 0.34, 0.04, 32]} /><meshStandardMaterial color="#20242a" roughness={0.3} metalness={0.4} /></mesh>
      <mesh position={[0, 0, 0.025]}><ringGeometry args={[0.1, 0.32, 32]} /><meshStandardMaterial color="#5b4a3a" /></mesh>
      {[0, 1, 2].map((k) => (
        <mesh key={k} position={[0, 0, 0.03]} rotation={[0, 0, (k * Math.PI * 2) / 3]}>
          <planeGeometry args={[0.05, 0.2]} />
          <meshStandardMaterial color="#d8d8d8" metalness={0.7} roughness={0.2} />
        </mesh>
      ))}
      <mesh position={[0, 0, 0.032]}><circleGeometry args={[0.05, 16]} /><meshStandardMaterial color="#e5e5e5" /></mesh>
    </group>
  );
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 1.3, 0]} castShadow receiveShadow><boxGeometry args={[1.1, 2.6, 0.8]} /><meshStandardMaterial color="#9aa3a6" roughness={0.5} metalness={0.3} /></mesh>
      <mesh position={[0, 1.75, 0.405]}><planeGeometry args={[0.95, 1.45]} /><meshStandardMaterial color="#cfd8dc" roughness={0.2} metalness={0.2} /></mesh>
      {reel(2.1, 1)}
      {reel(1.4, -1.3)}
      <mesh position={[0, 0.65, 0.41]}><planeGeometry args={[0.8, 0.3]} /><meshStandardMaterial color="#4b5257" /></mesh>
    </group>
  );
};

export const Desk: React.FC<{position: [number, number, number]; w?: number; d?: number; h?: number; color?: string; rotY?: number}> = ({
  position, w = 2, d = 0.9, h = 0.78, color = '#8a5a3c', rotY = 0,
}) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, h, 0]} castShadow receiveShadow><boxGeometry args={[w, 0.07, d]} /><meshStandardMaterial color={color} roughness={0.7} /></mesh>
    {[-1, 1].map((sx) => [-1, 1].map((sz) => (
      <mesh key={`${sx}${sz}`} position={[sx * (w / 2 - 0.08), h / 2, sz * (d / 2 - 0.08)]} castShadow><boxGeometry args={[0.07, h, 0.07]} /><meshStandardMaterial color="#3b2a20" /></mesh>
    )))}
  </group>
);

export const Chair: React.FC<{position: [number, number, number]; rotY?: number; color?: string}> = ({position, rotY = 0, color = '#5a3b2a'}) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.45, 0]} castShadow><boxGeometry args={[0.5, 0.06, 0.5]} /><meshStandardMaterial color={color} /></mesh>
    <mesh position={[0, 0.8, -0.23]} castShadow><boxGeometry args={[0.5, 0.65, 0.05]} /><meshStandardMaterial color={color} /></mesh>
    {[-1, 1].map((sx) => [-1, 1].map((sz) => (
      <mesh key={`${sx}${sz}`} position={[sx * 0.2, 0.22, sz * 0.2]}><boxGeometry args={[0.04, 0.45, 0.04]} /><meshStandardMaterial color="#2a1d15" /></mesh>
    )))}
  </group>
);

// Канваспен салынатын экран (әр кадрда қайта салынады)
export const useScreen = (w: number, h: number, draw: (g: CanvasRenderingContext2D, W: number, H: number) => void, deps: unknown[]) => {
  const canvas = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }, [w, h]);
  const tex = useMemo(() => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [canvas]);
  const g = canvas.getContext('2d')!;
  draw(g, w, h);
  tex.needsUpdate = true;
  void deps;
  return tex;
};

// Ескі CRT терминал (1966)
export const CRT: React.FC<{position: [number, number, number]; tex: THREE.Texture; rotY?: number; scale?: number; color?: string}> = ({
  position, tex, rotY = 0, scale = 1, color = '#d8cdb4',
}) => (
  <group position={position} rotation={[0, rotY, 0]} scale={scale}>
    <mesh position={[0, 0.45, -0.1]} castShadow><boxGeometry args={[0.95, 0.8, 0.8]} /><meshStandardMaterial color={color} roughness={0.6} /></mesh>
    <mesh position={[0, 0.48, 0.305]}><planeGeometry args={[0.74, 0.56]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
    <mesh position={[0, 0.48, 0.3]}><planeGeometry args={[0.82, 0.64]} /><meshStandardMaterial color="#2b2b2b" /></mesh>
    {/* пернетақта */}
    <mesh position={[0, 0.05, 0.62]} rotation={[-0.12, 0, 0]} castShadow><boxGeometry args={[0.95, 0.08, 0.36]} /><meshStandardMaterial color={color} /></mesh>
    {Array.from({length: 30}, (_, i) => (
      <mesh key={i} position={[-0.4 + (i % 10) * 0.089, 0.1 - Math.floor(i / 10) * 0.012, 0.52 + Math.floor(i / 10) * 0.09]}>
        <boxGeometry args={[0.07, 0.03, 0.07]} />
        <meshStandardMaterial color="#6b6257" />
      </mesh>
    ))}
  </group>
);

// Кабель (иілген түтік)
export const Cable: React.FC<{pts: [number, number, number][]; color?: string; r?: number}> = ({pts, color = '#222', r = 0.03}) => {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 40, r, 6, false), [pts, r]);
  return <mesh geometry={geo}><meshStandardMaterial color={color} roughness={0.6} /></mesh>;
};
