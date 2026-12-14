// 3-КӨРІНІС — 1966, ELIZA (19.93–29.56 с)
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Stage} from '../three/Stage';
import {Rig, Lights} from '../three/Rig';
import {Glow, Particles, textTex, checkerTex} from '../three/World';
import {Character} from '../three/Character';
import {CRT, Desk, Chair, Cabinet, TapeDrive, useScreen} from '../three/Props';
import {path, prog, ease, clamp01, lerp} from '../lib';

// Диалог (ELIZA-ның DOCTOR сценарийі стилінде, қазақша)
export const ELIZA_LINES: {who: 'u' | 'e'; text: string; at: number}[] = [
  {who: 'u', text: 'СӘЛЕМ, ELIZA.', at: 21.0},
  {who: 'e', text: 'СӘЛЕМ. НЕ МАЗАЛАП ЖҮР?', at: 22.6},
  {who: 'u', text: 'МЕН БҮГІН ШАРШАДЫМ.', at: 24.0},
  {who: 'e', text: 'НЕГЕ ШАРШАДЫҢЫЗ? АЙТЫП БЕРІҢІЗШІ.', at: 25.4},
  {who: 'u', text: 'СЕН МЕНІ ТҮСІНЕСІҢ БЕ?', at: 27.0},
  {who: 'e', text: 'СІЗ ҮШІН БҰЛ МАҢЫЗДЫ МА?', at: 28.2},
];

const Screen: React.FC<{t: number}> = ({t}) => {
  const tex = useScreen(640, 480, (g, W, H) => {
    g.fillStyle = '#04140a';
    g.fillRect(0, 0, W, H);
    g.font = '700 26px "DejaVu Sans Mono", monospace';
    let y = 46;
    g.fillStyle = '#4dff88';
    g.fillText('ELIZA  —  MIT, 1966', 24, y);
    y += 46;
    ELIZA_LINES.forEach((l) => {
      if (t < l.at) return;
      const n = Math.floor(clamp01((t - l.at) / 0.9) * l.text.length);
      const s = (l.who === 'u' ? '> ' : '') + l.text.slice(0, n);
      g.fillStyle = l.who === 'u' ? '#d8ffe4' : '#4dff88';
      // жол ұзын болса — бөлеміз
      const words = s.split(' ');
      let line = '';
      words.forEach((w) => {
        if ((line + w).length > 30) { g.fillText(line, 24, y); y += 34; line = ''; }
        line += w + ' ';
      });
      g.fillText(line, 24, y);
      y += 46;
    });
    if (Math.floor(t * 2.5) % 2) g.fillRect(24, y - 24, 16, 28);
    // CRT жолақтары
    g.fillStyle = 'rgba(0,0,0,0.18)';
    for (let i = 0; i < H; i += 4) g.fillRect(0, i, W, 2);
  }, [t]);
  return <>{/* текстура CRT-ке беріледі */}<CRT position={[-0.55, 0.78, -0.2]} rotY={0.55} tex={tex} scale={1.05} /></>;
};

// Экраннан ұшып шығатын диалог бұлттары
const Bubbles: React.FC<{t: number}> = ({t}) => (
  <group>
    {ELIZA_LINES.slice(0, 4).map((l, i) => {
      const a = clamp01((t - l.at - 0.2) / 0.5);
      if (a <= 0) return null;
      const life = t - l.at;
      const y = 1.62 + life * 0.05 + (i % 2) * 0.04;
      const x = l.who === 'u' ? 0.75 : -0.7;
      const op = 1 - clamp01((life - 1.9) / 0.5);
      const tex = textTex(l.text.length > 22 ? l.text.slice(0, 22) + '…' : l.text, {
        w: 1400, h: 220, bg: l.who === 'u' ? '#ffffff' : '#2fd36b', color: '#111', size: 78, radius: 110,
      });
      return (
        <sprite key={i} position={[x, y, 0.3]} scale={[1.75 * ease.back(a), 0.275 * ease.back(a), 1]}>
          <spriteMaterial map={tex} transparent opacity={op} toneMapped={false} depthTest={false} />
        </sprite>
      );
    })}
  </group>
);

export const S3: React.FC<{t: number}> = ({t}) => {
  const v = path(
    [
      {t: 19.93, v: [3.8, 2.9, 6.8, 0, 1.35, -0.4]},
      {t: 22.0, v: [2.5, 2.1, 4.6, -0.1, 1.3, -0.3]},
      {t: 24.4, v: [1.4, 1.8, 3.4, -0.3, 1.35, -0.3]},
      {t: 25.6, v: [1.3, 2.1, 4.2, -0.2, 1.35, -0.3]},
      {t: 29.6, v: [0.6, 2.8, 6.4, 0, 1.4, -0.5]},
    ],
    t,
  );
  const lean = prog(t, 24.4, 25.0); // бас кейіпкер экранға жақындайды
  const gather = prog(t, 25.6, 27.4, ease.out);
  return (
    <AbsoluteFill>
      <Stage fog={['#0f1626', 10, 26]}>
        <Rig pos={v.slice(0, 3)} look={v.slice(3)} fov={44} />
        <color attach="background" args={['#0d1322']} />
        <Lights sun="#b8c8ff" sunPos={[5, 8, 6]} sunI={0.9} ambI={0.45} amb="#6070a0" hemiTop="#8090c0" hemiBottom="#201a18" shadowSize={8} />
        {/* үстел шамы — жылы жарық */}
        <pointLight position={[1.2, 1.8, 0.2]} intensity={6} color="#ffd8a0" distance={6} />
        <pointLight position={[-0.5, 1.2, 0.6]} intensity={3} color="#4dff88" distance={3} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[14, 12]} /><meshStandardMaterial map={checkerTex()} color="#8a94b0" /></mesh>
        <mesh position={[0, 2.5, -3]} receiveShadow><boxGeometry args={[14, 5, 0.2]} /><meshStandardMaterial color="#3a4660" /></mesh>
        {/* терезе: түнгі қала */}
        <mesh position={[2.6, 2.6, -2.88]}><planeGeometry args={[2.2, 1.5]} /><meshBasicMaterial map={textTex('· · ·  ✦  · ·', {bg: '#0a1530', color: '#ffe8a0', size: 90, w: 512, h: 256})} toneMapped={false} /></mesh>
        <Cabinet position={[-3.2, 0, -2.4]} t={t} seed={5} w={1.2} h={2.4} color="#6f7f8f" />
        <TapeDrive position={[-1.9, 0, -2.4]} t={t} speed={2} />
        <Cabinet position={[4.6, 0, -2.4]} t={t} seed={8} w={1.2} h={2.4} color="#6f7f8f" />
        <Desk position={[0, 0, 0]} w={2.6} d={1.1} h={0.74} color="#6a4a32" />
        <Screen t={t} />
        {/* үстел шамы */}
        <group position={[1.05, 0.78, -0.25]}>
          <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.02, 0.02, 0.5]} /><meshStandardMaterial color="#222" /></mesh>
          <mesh position={[0, 0.52, 0.05]} rotation={[0.5, 0, 0]}><coneGeometry args={[0.15, 0.2, 16, 1, true]} /><meshStandardMaterial color="#c9a227" side={2} /></mesh>
          <Glow position={[0, 0.45, 0.12]} size={0.9} color="#ffdc90" />
        </group>
        <Chair position={[0.6, 0, 0.35]} rotY={0.3} color="#3a3a4a" />
        {/* бас кейіпкер: жас бағдарламашы */}
        <Character
          t={t} seed={31} position={[lerp(0.75, 0.45, lean), 0.04, lerp(0.9, 0.6, lean)]} coat="hoodie" body="#c9a227" hat="hairM" glasses
          action={t > 21 && t < 21.6 || t > 24 && t < 24.6 || t > 27 && t < 27.6 ? 'type' : t > 25.4 ? 'idle' : 'type'}
          emotion={t > 22.6 ? 'surprised' : 'focus'} look={-1} facing={-0.6} sitting
        />
        {/* басқалар жиналады */}
        <Character t={t} seed={32} position={[lerp(-3.8, -1.55, gather), 0, lerp(1.6, 0.8, gather)]} coat="lab" body="#f4f4f0" hat="hairF" action={gather < 1 ? 'walk' : 'point'} emotion="surprised" facing={0.7} />
        <Character t={t} seed={33} position={[lerp(4.4, 1.75, gather), 0, lerp(1.4, 0.3, gather)]} coat="suit" body="#5c4a3e" hat="bald" action={gather < 1 ? 'walk' : 'chin'} emotion="surprised" facing={-0.7} look={-1} />
        <Character t={t} seed={34} position={[lerp(3.6, 2.4, gather), 0, lerp(3.0, 1.3, gather)]} coat="dress" body="#8a2e5c" hat="bun" action={gather < 1 ? 'walk' : 'cheer'} emotion={t > 28 ? 'happy' : 'surprised'} facing={-0.8} look={-1} />
        <Bubbles t={t} />
        <Particles t={t} count={60} box={[8, 3, 5]} center={[0, 1.8, 0]} color="#a8ffcf" size={0.04} rise={0.08} />
      </Stage>
    </AbsoluteFill>
  );
};
