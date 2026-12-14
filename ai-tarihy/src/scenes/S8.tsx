// 8-КӨРІНІС — БҮГІНГІ ЖАСАНДЫ ИНТЕЛЛЕКТ (52.30–57.96 с)
// Шығармашылық студия: кейіпкер Claude-қа тапсырма береді, айналасында сурет,
// музыка, анимациялық кейіпкер, монтаж таймлайны, 3D ғимараттар, графика, сайт пайда болады.
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {Stage} from '../three/Stage';
import {Rig, Lights} from '../three/Rig';
import {Glow, Particles, Building, getGlow} from '../three/World';
import {Character} from '../three/Character';
import {Desk, Chair, useScreen} from '../three/Props';
import {path, prog, ease, clamp01} from '../lib';
import {C} from '../theme';

// Claude логотипі (қызғылт сары жұлдызша) — canvas
export const drawClaudeMark = (g: CanvasRenderingContext2D, cx: number, cy: number, r: number, rot = 0) => {
  g.save();
  g.translate(cx, cy);
  g.rotate(rot);
  g.fillStyle = C.claude;
  const n = 12;
  for (let i = 0; i < n; i++) {
    g.save();
    g.rotate((i / n) * Math.PI * 2);
    const len = r * (i % 2 ? 0.82 : 1);
    g.beginPath();
    g.moveTo(-r * 0.075, 0);
    g.quadraticCurveTo(-r * 0.09, -len * 0.6, 0, -len);
    g.quadraticCurveTo(r * 0.09, -len * 0.6, r * 0.075, 0);
    g.fill();
    g.restore();
  }
  g.beginPath();
  g.arc(0, 0, r * 0.16, 0, Math.PI * 2);
  g.fill();
  g.restore();
};

export const ClaudeScreen: React.FC<{t: number; prompt: string; start: number; w?: number; h?: number}> = ({t, prompt, start, w = 1.6, h = 1.0}) => {
  const tex = useScreen(800, 500, (g, W, H) => {
    g.fillStyle = '#f5f0e8';
    g.fillRect(0, 0, W, H);
    // жан панель
    g.fillStyle = '#ebe4d8';
    g.fillRect(0, 0, 180, H);
    drawClaudeMark(g, 50, 46, 26, t * 0.4);
    g.fillStyle = '#2b2b2b';
    g.font = '800 30px Montserrat';
    g.fillText('Claude', 84, 57);
    g.fillStyle = '#cfc6b8';
    for (let i = 0; i < 6; i++) g.fillRect(20, 110 + i * 42, 140, 18);
    // тапсырма
    const p = prompt.slice(0, Math.floor(clamp01((t - start) / 1.0) * prompt.length));
    g.fillStyle = '#ffffff';
    g.beginPath();
    (g as any).roundRect(220, 40, 550, 90, 20);
    g.fill();
    g.fillStyle = '#222';
    g.font = '700 24px Montserrat';
    let y = 78, line = '';
    p.split(' ').forEach((wd) => { if (g.measureText(line + wd).width > 510) { g.fillText(line, 240, y); y += 30; line = ''; } line += wd + ' '; });
    g.fillText(line, 240, y);
    // жауап: код жолдары
    const k = clamp01((t - start - 1.0) / 2.5);
    const cols = ['#d97757', '#5b8bd0', '#3f7f6e', '#8a2e5c', '#c9a227'];
    for (let i = 0; i < Math.floor(k * 9); i++) {
      g.fillStyle = cols[i % 5];
      g.fillRect(230 + (i % 3) * 24, 170 + i * 34, 120 + ((i * 53) % 300), 16);
    }
    // кіріс өрісі
    g.strokeStyle = '#d97757';
    g.lineWidth = 3;
    g.beginPath();
    (g as any).roundRect(220, H - 70, 550, 50, 25);
    g.stroke();
  }, [t]);
  return (
    <group>
      <mesh position={[0, 0, -0.02]}><boxGeometry args={[w + 0.08, h + 0.08, 0.04]} /><meshStandardMaterial color="#1c1c22" metalness={0.5} roughness={0.3} /></mesh>
      <mesh position={[0, 0, 0.006]}><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
    </group>
  );
};

// Қалқып тұратын шығармашылық панель
const Panel: React.FC<{t: number; at: number; pos: [number, number, number]; rot?: number; w?: number; h?: number; draw: (g: CanvasRenderingContext2D, W: number, H: number) => void}> = ({
  t, at, pos, rot = 0, w = 1.2, h = 0.8, draw,
}) => {
  const tex = useScreen(480, Math.round((480 * h) / w), draw, [t]);
  const a = ease.back(clamp01((t - at) / 0.45));
  if (a <= 0) return null;
  const fl = Math.sin(t * 1.6 + at) * 0.06;
  return (
    <group position={[pos[0], pos[1] + fl, pos[2]]} rotation={[0, rot + Math.sin(t * 0.8 + at) * 0.06, 0]} scale={a}>
      <mesh position={[0, 0, -0.01]}><planeGeometry args={[w + 0.06, h + 0.06]} /><meshBasicMaterial color="#ffffff" toneMapped={false} /></mesh>
      <mesh><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      <sprite position={[0, 0, -0.1]} scale={[w * 2.2, h * 2.2, 1]}><spriteMaterial map={getGlow()} color="#ffb48a" transparent opacity={0.35} blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>
    </group>
  );
};

// Сөздер: сурет 53.70 · музыка 54.66 · видео 55.80 · сайт 56.80
export const S8: React.FC<{t: number}> = ({t}) => {
  const v = path(
    [
      {t: 52.3, v: [0, 2.0, 2.6, 0, 1.4, 0]},
      {t: 53.6, v: [-1.8, 2.4, 4.6, 0, 1.6, 0]},
      {t: 55.6, v: [1.9, 2.6, 4.8, 0, 1.7, 0]},
      {t: 57.96, v: [0, 3.0, 5.8, 0, 1.8, 0]},
    ],
    t,
  );
  const city = prog(t, 56.2, 57.4, ease.out);
  const bars = useMemo(() => Array.from({length: 22}, (_, i) => i), []);
  return (
    <AbsoluteFill>
      <Stage fog={['#1a1024', 10, 28]} bg="#160e20">
        <Rig pos={v.slice(0, 3)} look={v.slice(3)} fov={50} />
        <color attach="background" args={['#160e20']} />
        <Lights sun="#ffe0cc" sunPos={[3, 7, 5]} sunI={1.1} ambI={0.45} amb="#a080c0" hemiTop="#ffc8a8" hemiBottom="#201030" shadowSize={8} />
        <pointLight position={[0, 1.4, 0.4]} intensity={6} color="#ffb48a" distance={5} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[12, 64]} /><meshStandardMaterial color="#2a1e36" roughness={0.6} /></mesh>
        <Desk position={[0, 0, -0.1]} w={2.0} d={0.9} color="#e8e0d4" />
        <group position={[0, 1.42, -0.35]}>
          <ClaudeScreen t={t} start={52.4} prompt="1950 жылдардағы қаланы анимацияла" w={1.3} h={0.82} />
        </group>
        <mesh position={[0, 0.98, -0.45]}><boxGeometry args={[0.06, 0.4, 0.06]} /><meshStandardMaterial color="#1c1c22" /></mesh>
        <Chair position={[-0.85, 0, -0.08]} rotY={0.35} color="#d97757" />
        <Character t={t} seed={81} position={[-0.85, 0.04, 0.35]} coat="hoodie" body="#3f7f6e" hat="hairF" action={t < 56 ? 'type' : 'cheer'} sitting emotion={t > 53.7 ? 'happy' : 'focus'} look={1} facing={0.8} />
        {/* сурет */}
        <Panel t={t} at={53.6} pos={[-1.5, 2.3, -0.6]} rot={0.4} w={1.2} h={0.85} draw={(g, W, H) => {
          const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ffb36b'); gr.addColorStop(1, '#ff6f91'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
          g.fillStyle = '#fff2a8'; g.beginPath(); g.arc(W * 0.7, H * 0.38, 46, 0, 7); g.fill();
          g.fillStyle = '#5b3f8c'; g.beginPath(); g.moveTo(0, H); g.lineTo(W * 0.3, H * 0.45); g.lineTo(W * 0.55, H); g.fill();
          g.fillStyle = '#3f2a6c'; g.beginPath(); g.moveTo(W * 0.35, H); g.lineTo(W * 0.7, H * 0.55); g.lineTo(W, H); g.fill();
        }} />
        {/* музыка толқындары */}
        <Panel t={t} at={54.6} pos={[1.55, 2.35, -0.6]} rot={-0.4} w={1.2} h={0.7} draw={(g, W, H) => {
          g.fillStyle = '#1b1030'; g.fillRect(0, 0, W, H);
          bars.forEach((i) => { const hh = (0.2 + 0.8 * Math.abs(Math.sin(t * 6 + i * 0.7))) * H * 0.7; g.fillStyle = i % 2 ? '#ff7ab6' : '#7ad7ff'; g.fillRect(14 + i * 21, (H - hh) / 2, 14, hh); });
        }} />
        {/* видео монтаж таймлайны */}
        <Panel t={t} at={55.7} pos={[-1.75, 1.15, 0.2]} rot={0.55} w={1.3} h={0.55} draw={(g, W, H) => {
          g.fillStyle = '#20232b'; g.fillRect(0, 0, W, H);
          const cols = ['#5b8bd0', '#d97757', '#3f7f6e', '#c9a227'];
          for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) { g.fillStyle = cols[(r + k) % 4]; g.fillRect(10 + k * 115 + r * 20, 20 + r * 60, 100, 44); }
          g.fillStyle = '#ff3b3b'; g.fillRect(((t * 120) % W), 0, 4, H);
        }} />
        {/* заманауи сайт */}
        <Panel t={t} at={56.7} pos={[1.8, 1.2, 0.2]} rot={-0.55} w={1.2} h={0.85} draw={(g, W, H) => {
          g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
          g.fillStyle = '#d97757'; g.fillRect(0, 0, W, 50);
          g.fillStyle = '#222'; g.font = '900 40px Montserrat'; g.fillText('MY SITE', 24, 120);
          g.fillStyle = '#ddd'; g.fillRect(24, 140, 260, 16); g.fillRect(24, 170, 200, 16);
          g.fillStyle = '#5b8bd0'; g.fillRect(24, 210, 160, 50);
          g.fillStyle = '#f0e2d0'; g.fillRect(310, 80, 140, 200);
        }} />
        {/* анимациялық кейіпкер (секіреді) */}
        {t > 55.1 && (
          <group position={[0.45, 0.0, 1.35]} scale={0.45 * ease.back(clamp01((t - 55.1) / 0.4))}>
            <Character t={t} seed={82} position={[0, Math.abs(Math.sin(t * 5)) * 0.5, 0]} body="#ffd21f" hat="beanie" hatColor="#d7263d" action="cheer" emotion="happy" />
          </group>
        )}
        {/* 3D ғимараттар өседі */}
        <group position={[1.35, 0, 0.9]} scale={0.18}>
          {[[-2, 0], [0, -1], [2, 0.5], [-0.5, 2]].map(([x, z], i) => (
            <Building key={i} position={[x, 0, z]} size={[1.6, Math.max(0.01, city * (4 + i * 2)), 1.6]} base={['#5f7fa6', '#d97757', '#7c95b8', '#3f7f6e'][i]} seed={i} glass litRatio={0.6} />
          ))}
        </group>
        {/* динамикалық графика: айналатын диаграмма сақинасы */}
        {t > 54.1 && (
          <group position={[0, 2.55, -0.7]} rotation={[0, 0, t * 0.8]} scale={ease.back(clamp01((t - 54.1) / 0.4)) * 0.35}>
            {[0, 1, 2, 3].map((k) => (
              <mesh key={k}><ringGeometry args={[0.7, 1, 32, 1, k * 1.6, 1.3]} /><meshBasicMaterial color={['#d97757', '#ffd21f', '#5b8bd0', '#ff7ab6'][k]} toneMapped={false} side={2} /></mesh>
            ))}
          </group>
        )}
        <Glow position={[0, 1.42, -0.2]} size={2.6} color="#ffb48a" opacity={0.35} />
        <Particles t={t} count={150} box={[8, 4, 4]} center={[0, 2, -1.6]} color="#ffc8a8" size={0.05} rise={0.2} />
      </Stage>
    </AbsoluteFill>
  );
};
