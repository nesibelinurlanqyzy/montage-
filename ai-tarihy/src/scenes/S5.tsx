// 5-КӨРІНІС — 2012, НЕЙРОНДЫҚ ЖЕЛІ (36.23–41.24 с)
// Камера экран ішіне енеді → цифрлық кеңістік → суреттерді тану
import React, {useMemo} from 'react';
import {rng as rngN} from '../lib';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {Stage} from '../three/Stage';
import {Rig} from '../three/Rig';
import {getGlow, Particles, textTex} from '../three/World';
import {path, rng, clamp01, ease, prog} from '../lib';

const LAYERS = [6, 9, 12, 9, 5];
const LX = (l: number) => (l - 2) * 1.6;

const useNet = () =>
  useMemo(() => {
    const r = rng(2012);
    const nodes: THREE.Vector3[][] = LAYERS.map((n, l) =>
      Array.from({length: n}, (_, i) => new THREE.Vector3(LX(l), (i - (n - 1) / 2) * 0.5, (r() - 0.5) * 1.6)),
    );
    const edges: [THREE.Vector3, THREE.Vector3, number][] = [];
    for (let l = 0; l < LAYERS.length - 1; l++)
      nodes[l].forEach((a) => nodes[l + 1].forEach((b) => { if (r() < 0.55) edges.push([a, b, l]); }));
    // қосымша фон нейрондары (мыңдаған жарқыраған нүкте әсері)
    const bg = Array.from({length: 900}, () => new THREE.Vector3((r() - 0.5) * 30, (r() - 0.5) * 22, -6 - r() * 20));
    return {nodes, edges, bg};
  }, []);

// Мультфильм стиліндегі мысық / ит / көлік суреттері (canvas)
const drawObj = (kind: 'cat' | 'dog' | 'car') => {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = kind === 'cat' ? '#ffd9a8' : kind === 'dog' ? '#cfe8ff' : '#d9f2d0';
  g.fillRect(0, 0, 512, 512);
  g.lineWidth = 14;
  g.strokeStyle = '#1a1414';
  const blob = (x: number, y: number, rx: number, ry: number, col: string) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); g.stroke(); };
  if (kind === 'cat') {
    g.fillStyle = '#f08a2b';
    g.beginPath(); g.moveTo(150, 200); g.lineTo(180, 90); g.lineTo(240, 170); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(362, 200); g.lineTo(332, 90); g.lineTo(272, 170); g.fill(); g.stroke();
    blob(256, 400, 150, 100, '#f08a2b');
    blob(256, 250, 130, 110, '#f08a2b');
    blob(210, 240, 22, 28, '#fff'); blob(302, 240, 22, 28, '#fff');
    blob(214, 244, 9, 12, '#1a1414'); blob(306, 244, 9, 12, '#1a1414');
    blob(256, 285, 14, 10, '#e0453a');
    g.beginPath(); g.moveTo(150, 290); g.lineTo(60, 275); g.moveTo(150, 305); g.lineTo(60, 315); g.moveTo(362, 290); g.lineTo(452, 275); g.moveTo(362, 305); g.lineTo(452, 315); g.lineWidth = 6; g.stroke();
  } else if (kind === 'dog') {
    blob(256, 410, 150, 90, '#b9824a');
    blob(256, 250, 125, 115, '#c9955a');
    blob(140, 250, 45, 90, '#6b4428'); blob(372, 250, 45, 90, '#6b4428');
    blob(210, 230, 20, 24, '#fff'); blob(302, 230, 20, 24, '#fff');
    blob(214, 234, 9, 11, '#1a1414'); blob(306, 234, 9, 11, '#1a1414');
    blob(256, 290, 30, 22, '#1a1414');
    blob(256, 335, 22, 26, '#e86a7a');
  } else {
    g.fillStyle = '#d64545';
    g.beginPath(); (g as any).roundRect(60, 250, 392, 120, 40); g.fill(); g.stroke();
    g.beginPath(); (g as any).roundRect(140, 170, 230, 110, 50); g.fill(); g.stroke();
    g.fillStyle = '#9fd0ef'; g.fillRect(170, 195, 75, 60); g.fillRect(265, 195, 75, 60);
    blob(150, 380, 50, 50, '#2a2a2a'); blob(362, 380, 50, 50, '#2a2a2a');
    blob(150, 380, 18, 18, '#ccc'); blob(362, 380, 18, 18, '#ccc');
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

const OBJS: {kind: 'cat' | 'dog' | 'car'; at: number}[] = [
  {kind: 'cat', at: 37.4},
  {kind: 'dog', at: 38.6},
  {kind: 'car', at: 39.8},
];

export const S5: React.FC<{t: number}> = ({t}) => {
  const {nodes, edges, bg} = useNet();
  const texs = useMemo(() => OBJS.map((o) => drawObj(o.kind)), []);
  // байланыс сызықтары: деректер толқыны солдан оңға жүреді
  const wave = ((t - 36.2) * 1.3) % 1.6;
  const lineGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(edges.length * 6);
    edges.forEach(([a, b], i) => { pos.set([a.x, a.y, a.z, b.x, b.y, b.z], i * 6); });
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(edges.length * 6), 3));
    return g;
  }, [edges]);
  const col = lineGeo.getAttribute('color') as THREE.BufferAttribute;
  edges.forEach(([, , l], i) => {
    const k = clamp01(1 - Math.abs(wave * (LAYERS.length - 1) / 1.6 * 1.6 - l - 0.5) * 1.2);
    const c = 0.18 + k * 0.82;
    col.setXYZ(i * 2, 0.15 * c, 0.55 * c, 1 * c);
    col.setXYZ(i * 2 + 1, 0.2 * c, 0.7 * c, 1 * c);
  });
  col.needsUpdate = true;
  // импульстер сызықтар бойымен
  const pulses = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(160 * 3), 3));
    return g;
  }, []);
  const pp = pulses.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < 160; i++) {
    const [a, b] = edges[(i * 37) % edges.length];
    const f = (t * (0.9 + (i % 5) * 0.2) + i * 0.13) % 1;
    pp.setXYZ(i, a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f, a.z + (b.z - a.z) * f);
  }
  pp.needsUpdate = true;
  const bgGeo = useMemo(() => new THREE.BufferGeometry().setFromPoints(bg), [bg]);
  const v = path(
    [
      {t: 36.2, v: [0, 0, 1.2, 0, 0, -6]},
      {t: 37.2, v: [-1.8, 0.8, 7.5, 0, 0, 0]},
      {t: 41.3, v: [1.6, -0.4, 6.6, 0.2, 0, 0]},
    ],
    t,
    ease.out,
  );
  return (
    <AbsoluteFill>
      <Stage bg="#0c1a44" exposure={1.15}>
        <Rig pos={v.slice(0, 3)} look={v.slice(3)} fov={52} roll={Math.sin(t * 0.7) * 0.04} />
        <color attach="background" args={['#0c1a44']} />
        <Nebula t={t} />
        {/* цифрлық еден торы */}
        <gridHelper args={[60, 60, '#3d8bff', '#1d3a7a']} position={[0, -3.2, 0]} />
        <points geometry={bgGeo}>
          <pointsMaterial size={0.09} color="#4f8bff" map={getGlow()} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </points>
        <lineSegments geometry={lineGeo}>
          <lineBasicMaterial vertexColors transparent opacity={0.85} blending={THREE.AdditiveBlending} toneMapped={false} />
        </lineSegments>
        {nodes.flat().map((n, i) => {
          const l = Math.round(n.x / 1.6 + 2);
          const k = clamp01(1 - Math.abs(wave * (LAYERS.length - 1) - l) * 0.9);
          return (
            <group key={i} position={n}>
              <mesh><sphereGeometry args={[0.07 + k * 0.03, 12, 12]} /><meshBasicMaterial color={k > 0.4 ? '#ffffff' : '#69a8ff'} toneMapped={false} /></mesh>
              <sprite scale={[0.5 + k * 0.6, 0.5 + k * 0.6, 1]}><spriteMaterial map={getGlow()} color="#3d8bff" transparent opacity={0.5 + k * 0.5} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></sprite>
            </group>
          );
        })}
        <points geometry={pulses}>
          <pointsMaterial size={0.22} color="#b8f0ff" map={getGlow()} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </points>
        {/* кіріс суреттері — желінің сол жағына ұшып келеді */}
        {OBJS.map((o, i) => {
          const a = ease.back(clamp01((t - o.at) / 0.45));
          const out = clamp01((t - (OBJS[i + 1]?.at ?? 99)) / 0.4);
          if (a <= 0 || out >= 1) return null;
          return (
            <group key={i} position={[0.15 + out * -3, 0.2, 2.6]} rotation={[0, 0.12, 0]} scale={a * (1 - out) * 0.66}>
              <mesh position={[0, 0, -0.01]}><planeGeometry args={[1.95, 1.95]} /><meshBasicMaterial color="#ffffff" toneMapped={false} /></mesh>
              <mesh><planeGeometry args={[1.8, 1.8]} /><meshBasicMaterial map={texs[i]} toneMapped={false} /></mesh>
              <RecogFrame t={t} at={o.at} i={i} />
            </group>
          );
        })}
        <Particles t={t} count={200} box={[20, 14, 14]} center={[0, 0, -2]} color="#6fb6ff" size={0.06} rise={0.3} />
      </Stage>
      {/* экранға кіру: жарық тесік */}
      <AbsoluteFill style={{background: '#bfe0ff', opacity: 0.45 * (1 - prog(t, 36.23, 36.6))}} />
    </AbsoluteFill>
  );
};

// Түрлі-түсті цифрлық тұмандық — бос қара фон болмасын
let nebTex: THREE.CanvasTexture | null = null;
const Nebula: React.FC<{t: number}> = ({t}) => {
  if (!nebTex) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
    const g = c.getContext('2d')!;
    const gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, '#0a1440'); gr.addColorStop(0.45, '#1a3a8a'); gr.addColorStop(0.6, '#3a2a8a'); gr.addColorStop(1, '#0a1030');
    g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
    const r = rngN(5);
    for (let i = 0; i < 26; i++) {
      const x = r() * 1024, y = 120 + r() * 280, rad = 60 + r() * 160;
      const rg = g.createRadialGradient(x, y, 0, x, y, rad);
      const col = ['rgba(80,160,255,', 'rgba(170,90,255,', 'rgba(40,220,220,', 'rgba(255,120,200,'][i % 4];
      rg.addColorStop(0, col + '0.35)'); rg.addColorStop(1, col + '0)');
      g.fillStyle = rg; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(220,235,255,${r()})`; g.fillRect(r() * 1024, r() * 512, 1.5, 1.5); }
    nebTex = new THREE.CanvasTexture(c); nebTex.colorSpace = THREE.SRGBColorSpace;
  }
  return (
    <mesh rotation={[0, t * 0.02, 0]}>
      <sphereGeometry args={[40, 48, 24]} />
      <meshBasicMaterial map={nebTex} side={THREE.BackSide} toneMapped={false} fog={false} />
    </mesh>
  );
};

// Тану рамкасы, атауы және иллюстрациялық пайыз — сурет жанында, 3D
const LABELS = [
  {name: 'МЫСЫҚ', p: 98},
  {name: 'ИТ', p: 96},
  {name: 'КӨЛІК', p: 94},
];
const RecogFrame: React.FC<{t: number; at: number; i: number}> = ({t, at, i}) => {
  const a = clamp01((t - at - 0.35) / 0.3);
  if (a <= 0) return null;
  const scan = clamp01((t - at - 0.15) / 0.5);
  const pct = Math.round(LABELS[i].p * ease.out(clamp01((t - at - 0.4) / 0.5)));
  const s = 1.15 - 0.15 * ease.back(a);
  const G = '#2dff8a';
  const bar = (x: number, y: number, w: number, h: number) => (
    <mesh position={[x, y, 0.03]}><planeGeometry args={[w, h]} /><meshBasicMaterial color={G} toneMapped={false} transparent opacity={a} /></mesh>
  );
  const tex = textTex(`${LABELS[i].name} · ${pct}%`, {bg: G, color: '#04140a', size: 120, radius: 40, w: 1100, h: 220});
  return (
    <group scale={s}>
      {bar(0, 0.92, 1.9, 0.06)}{bar(0, -0.92, 1.9, 0.06)}{bar(-0.92, 0, 0.06, 1.9)}{bar(0.92, 0, 0.06, 1.9)}
      {scan < 1 && <mesh position={[0, 0.9 - scan * 1.8, 0.04]}><planeGeometry args={[1.8, 0.04]} /><meshBasicMaterial color="#d8ffe8" toneMapped={false} /></mesh>}
      <mesh position={[0, -1.2, 0.05]}><planeGeometry args={[1.6, 0.32]} /><meshBasicMaterial map={tex} transparent opacity={a} toneMapped={false} /></mesh>
      <sprite position={[0, 0, -0.05]} scale={[3.4, 3.4, 1]}><spriteMaterial map={getGlow()} color={G} transparent opacity={0.35 * a} blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>
    </group>
  );
};
