// 3-КӨРІНІС — 1966, ELIZA (19.93–29.56 с)
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Stage} from '../three/Stage';
import {Rig, Lights} from '../three/Rig';
import {Glow, Particles, textTex, checkerTex} from '../three/World';
import {Character} from '../three/Character';
import {CRT, Desk, Chair, Cabinet, TapeDrive, useScreen} from '../three/Props';
import * as THREE from 'three';
import {path, prog, ease, clamp01, lerp, rng} from '../lib';
import {C, FONT, SAFE} from '../theme';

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

// Диалог бұлттары — HTML, safe zone ішінде, соңғы екеуі ғана көрінеді, ешқашан қиылмайды
const Chat: React.FC<{t: number}> = ({t}) => {
  const shown = ELIZA_LINES.filter((l) => t >= l.at + 0.15);
  if (!shown.length || t > 29.45) return null;
  const last = shown.slice(-2);
  const out = clamp01((t - 29.1) / 0.3);
  return (
    <div style={{position: 'absolute', left: SAFE.left + 10, width: SAFE.right - SAFE.left - 20, top: 600, display: 'flex', flexDirection: 'column', gap: 18, opacity: 1 - out}}>
      {last.map((l) => {
        const a = ease.back(clamp01((t - l.at - 0.15) / 0.4));
        const u = l.who === 'u';
        return (
          <div key={l.at} style={{display: 'flex', justifyContent: u ? 'flex-end' : 'flex-start', alignItems: 'flex-end', gap: 14}}>
            {!u && <div style={{width: 64, height: 64, borderRadius: 32, background: '#0b2a18', border: '4px solid #4dff88', color: '#4dff88', fontFamily: FONT, fontWeight: 900, fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>E</div>}
            <div style={{
              maxWidth: 600, padding: '18px 28px', borderRadius: 34, borderBottomLeftRadius: u ? 34 : 8, borderBottomRightRadius: u ? 8 : 34,
              background: u ? '#ffffff' : '#2fd36b', color: '#10140f', fontFamily: FONT, fontWeight: 800, fontSize: 40, lineHeight: 1.2,
              border: '5px solid #141010', boxShadow: '0 10px 0 rgba(0,0,0,0.25), 0 18px 30px rgba(0,0,0,0.35)',
              transform: `scale(${a})`, transformOrigin: u ? 'right bottom' : 'left bottom',
            }}>
              {!u && <div style={{fontSize: 24, fontWeight: 900, color: '#0b3a1e', marginBottom: 4, letterSpacing: 1}}>ELIZA</div>}
              {l.text}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// терезе сыртындағы түнгі қала
const skyline = (() => {
  let tex: THREE.CanvasTexture | null = null;
  return () => {
    if (tex) return tex;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
    const g = c.getContext('2d')!; const r = rng(66);
    const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#16235a'); gr.addColorStop(1, '#5a4a8a');
    g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,230,${0.4 + r() * 0.6})`; g.fillRect(r() * 1024, r() * 200, 2, 2); }
    g.fillStyle = '#f6efd0'; g.beginPath(); g.arc(820, 90, 38, 0, Math.PI * 2); g.fill();
    let x = 0;
    while (x < 1024) {
      const w = 60 + r() * 90, h = 120 + r() * 260;
      g.fillStyle = ['#1a1f38', '#232a48', '#141830'][Math.floor(r() * 3)]; g.fillRect(x, 512 - h, w, h);
      for (let yy = 512 - h + 14; yy < 500; yy += 22) for (let xx = x + 8; xx < x + w - 12; xx += 18) if (r() > 0.55) { g.fillStyle = r() > 0.3 ? '#ffd27a' : '#9fd0ff'; g.fillRect(xx, yy, 9, 12); }
      x += w + 4;
    }
    tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
})();

export const S3: React.FC<{t: number}> = ({t}) => {
  const v = path(
    [
      {t: 19.93, v: [3.8, 2.9, 6.8, 0, 1.35, -0.4]},
      {t: 22.0, v: [2.7, 2.4, 5.0, -0.1, 1.2, -0.3]},
      {t: 24.4, v: [2.1, 2.3, 4.3, -0.3, 1.15, -0.3]},
      {t: 25.6, v: [1.8, 2.5, 4.9, -0.2, 1.2, -0.3]},
      {t: 27.6, v: [-0.9, 2.4, 5.4, 0.1, 1.3, -0.4]},
      {t: 29.6, v: [0.6, 2.8, 6.4, 0, 1.4, -0.5]},
    ],
    t,
  );
  const lean = prog(t, 24.4, 25.0); // бас кейіпкер экранға жақындайды
  const gather = prog(t, 25.6, 27.4, ease.out);
  return (
    <AbsoluteFill>
      <Stage fog={['#25304a', 12, 30]} exposure={1.25}>
        <Rig pos={v.slice(0, 3)} look={v.slice(3)} fov={44} />
        <color attach="background" args={['#25304a']} />
        <Lights sun="#b8c8ff" sunPos={[5, 8, 6]} sunI={1.3} ambI={0.85} amb="#8090c0" hemiTop="#8090c0" hemiBottom="#201a18" shadowSize={8} />
        {/* үстел шамы — жылы жарық */}
        <pointLight position={[1.2, 1.8, 0.2]} intensity={9} color="#ffd8a0" distance={6} />
        <pointLight position={[-0.5, 1.2, 0.6]} intensity={3} color="#4dff88" distance={3} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[14, 12]} /><meshStandardMaterial map={checkerTex()} color="#8a94b0" /></mesh>
        <mesh position={[0, 2.5, -3]} receiveShadow><boxGeometry args={[14, 5, 0.2]} /><meshStandardMaterial color="#56688a" /></mesh>
        <mesh position={[0, 0.5, -2.88]}><boxGeometry args={[14, 1.0, 0.04]} /><meshStandardMaterial color="#3e4c68" /></mesh>
        {Array.from({length: 14}, (_, i) => <mesh key={i} position={[-7 + i, 0.5, -2.85]}><boxGeometry args={[0.03, 1.0, 0.02]} /><meshStandardMaterial color="#2e3a52" /></mesh>)}
        {/* терезе: түнгі қала, жыпылықтаған жарықтар */}
        <mesh position={[2.6, 2.6, -2.89]}><planeGeometry args={[2.6, 1.6]} /><meshBasicMaterial map={skyline()} toneMapped={false} /></mesh>
        {[-0.65, 0.65].map((x) => <mesh key={x} position={[2.6 + x, 2.6, -2.86]}><boxGeometry args={[0.06, 1.6, 0.03]} /><meshStandardMaterial color="#d8dce8" /></mesh>)}
        <mesh position={[2.6, 2.6, -2.86]}><boxGeometry args={[2.7, 0.06, 0.03]} /><meshStandardMaterial color="#d8dce8" /></mesh>
        <mesh position={[2.6, 1.78, -2.82]}><boxGeometry args={[2.9, 0.08, 0.14]} /><meshStandardMaterial color="#d8dce8" /></mesh>
        {/* қабырғадағы плакат пен тақта */}
        {/* кофе кесесі, кітаптар, перфокарталар */}
        <mesh position={[0.95, 0.82, 0.25]}><cylinderGeometry args={[0.06, 0.05, 0.12, 16]} /><meshStandardMaterial color="#e8e0d0" /></mesh>
        {[0, 1, 2].map((i) => <mesh key={i} position={[-1.05, 0.79 + i * 0.05, 0.2]} rotation={[0, i * 0.2, 0]}><boxGeometry args={[0.36, 0.045, 0.26]} /><meshStandardMaterial color={['#2f5d9e', '#b5543c', '#3f7f6e'][i]} /></mesh>)}
        {Array.from({length: 6}, (_, i) => <mesh key={i} position={[0.2 + i * 0.04, 0.775 + i * 0.003, 0.35]} rotation={[-Math.PI / 2, 0, 0.1 * i]}><planeGeometry args={[0.3, 0.14]} /><meshStandardMaterial color="#f0dca0" /></mesh>)}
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
          t={t} seed={31} position={[lerp(0.75, 0.45, lean), 0.04, lerp(0.9, 0.6, lean)]} coat="sweater" body="#c9a227" hat="hairM" hair="#3a2414" glasses="square" build="slim"
          action={t > 21 && t < 21.6 || t > 24 && t < 24.6 || t > 27 && t < 27.6 ? 'type' : t > 25.4 ? 'idle' : 'type'}
          emotion={t > 22.6 ? 'surprised' : 'focus'} look={-1} facing={-0.6} sitting
        />
        {/* басқалар жиналады */}
        <Character t={t} seed={32} position={[lerp(-3.8, -1.55, gather), 0, lerp(1.6, 0.8, gather)]} coat="lab" body="#f4f4f0" hat="long" hair="#7a3a1a" earrings skin={C.skin2} action={gather < 1 ? 'walk' : 'point'} emotion="surprised" facing={0.7} />
        <Character t={t} seed={33} position={[lerp(4.4, 1.75, gather), 0, lerp(1.4, 0.3, gather)]} coat="suit" body="#5c4a3e" hat="bald" beard build="round" tie="#8a2e2e" action={gather < 1 ? 'walk' : 'chin'} emotion="surprised" facing={-0.7} look={-1} />
        <Character t={t} seed={34} position={[lerp(3.6, 2.4, gather), 0, lerp(3.0, 1.3, gather)]} coat="jacket" body="#2f6a8a" hat="afro" hair="#1a1410" skin={C.skin3} build="tall" props="cup" action={gather < 1 ? 'walk' : 'cheer'} emotion={t > 28 ? 'happy' : 'surprised'} facing={-0.8} look={-1} />
        <Particles t={t} count={60} box={[8, 3, 5]} center={[0, 1.8, 0]} color="#a8ffcf" size={0.04} rise={0.08} />
      </Stage>
      <Chat t={t} />
    </AbsoluteFill>
  );
};
