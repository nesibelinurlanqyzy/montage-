// 9-КӨРІНІС — ФИНАЛ (57.96–72.05 с)
// «Ал енді ең қызығы…» → камера алыстайды: бүкіл әлем компьютер экранында жасалып жатыр,
// айналада алдыңғы көріністердің кішкентай әлемдері қалқиды → кейіпкер көрерменге бұрылады → CTA
import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, staticFile, delayRender, continueRender} from 'remotion';
import * as THREE from 'three';
import {Stage} from '../three/Stage';
import {StudioRoom} from '../three/Studio';
import {Rig, Lights} from '../three/Rig';
import {Building, Tree, Glow, Particles, getGlow, RetroCar} from '../three/World';
import {Character} from '../three/Character';
import {Cabinet, Desk, Chair} from '../three/Props';
import {ClaudeScreen} from './S8';
import {path, prog, ease, clamp01, lerp, rng} from '../lib';
import {C, FONT} from '../theme';

const usePreview = (file: string) => {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const [h] = useState(() => delayRender('preview ' + file));
  useEffect(() => {
    new THREE.TextureLoader().load(staticFile(file), (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      setTex(t);
      continueRender(h);
    }, undefined, () => continueRender(h));
  }, [file, h]);
  return tex;
};

const Island: React.FC<{pos: [number, number, number]; t: number; at: number; children: React.ReactNode; r?: number; color?: string}> = ({pos, t, at, children, r = 0.9, color = '#3a3352'}) => {
  const a = ease.back(clamp01((t - at) / 0.6));
  if (a <= 0) return null;
  return (
    <group position={[pos[0], pos[1] + Math.sin(t * 1.2 + at) * 0.12, pos[2]]} rotation={[0, t * 0.25 + at, 0]} scale={a}>
      <mesh position={[0, -0.08, 0]} castShadow receiveShadow><cylinderGeometry args={[r, r * 0.75, 0.16, 32]} /><meshStandardMaterial color={color} /></mesh>
      <mesh position={[0, -0.32, 0]}><coneGeometry args={[r * 0.7, 0.5, 24]} /><meshStandardMaterial color="#2a2440" /></mesh>
      {children}
      <sprite position={[0, -0.2, 0]} scale={[r * 4, r * 2, 1]}><spriteMaterial map={getGlow()} color="#8a7bff" transparent opacity={0.25} blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>
    </group>
  );
};

const NeuralBall: React.FC<{t: number}> = ({t}) => {
  const geo = useMemo(() => {
    const r = rng(3);
    const pts = Array.from({length: 120}, () => new THREE.Vector3((r() - 0.5), (r() - 0.5), (r() - 0.5)).normalize().multiplyScalar(0.5 + r() * 0.1));
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, []);
  return (
    <group position={[0, 0.6, 0]} rotation={[t * 0.4, t * 0.6, 0]}>
      <points geometry={geo}><pointsMaterial size={0.08} color="#6fb6ff" map={getGlow()} transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></points>
      <lineSegments geometry={geo}><lineBasicMaterial color="#3d8bff" transparent opacity={0.4} toneMapped={false} /></lineSegments>
    </group>
  );
};

export const S9: React.FC<{t: number}> = ({t}) => {
  const prev = usePreview('preview_town.jpg');
  const reveal = prog(t, 60.2, 65.6, ease.inOut);
  const turn = prog(t, 66.5, 67.1, ease.out); // кейіпкер көрерменге бұрылады
  const v = path(
    [
      {t: 57.96, v: [0.7, 1.8, 2.3, 0, 1.45, -0.35]},
      {t: 60.2, v: [0.15, 1.55, 1.35, 0, 1.45, -0.35]},
      {t: 62.6, v: [-1.6, 2.2, 5.6, 0, 2.0, -0.6]},
      {t: 65.6, v: [0, 2.6, 8.8, 0, 2.3, -0.5]},
      {t: 66.5, v: [0, 2.5, 7.6, 0, 2.2, -0.3]},
      {t: 68.3, v: [-0.5, 1.8, 3.0, -0.6, 1.3, 0.3]},
      {t: 72.1, v: [-0.5, 1.9, 3.4, -0.6, 1.35, 0.3]},
    ],
    t,
  );
  const dim = prog(t, 57.96, 58.6) * (1 - prog(t, 60.0, 60.6)); // интрига: жарық бәсеңдейді
  return (
    <AbsoluteFill>
      <Stage fog={['#d8c0d0', 14, 34]} bg="#d8c0d0" exposure={1.15 - dim * 0.4}>
        <Rig pos={v.slice(0, 3)} look={v.slice(3)} fov={lerp(50, 52, reveal)} />
        <color attach="background" args={['#d8c0d0']} />
        <Lights sun="#ffe0cc" sunPos={[3, 7, 5]} sunI={1.6} ambI={0.95} amb="#e0c8e0" hemiTop="#fff0e0" hemiBottom="#6a5060" shadowSize={10} />
        <pointLight position={[0, 1.4, 0.4]} intensity={7} color="#ffb48a" distance={5} />
        <StudioRoom t={t} dim={dim} />
        <Desk position={[0, 0, -0.1]} w={2.0} d={0.9} color="#e8e0d4" />
        {/* монитор: Claude интерфейсі + жасалып жатқан қала превьюі */}
        <group position={[0, 1.42, -0.35]}>
          <ClaudeScreen t={t} start={58.2} prompt="Жасанды интеллект тарихы туралы видео жаса" w={1.3} h={0.82} />
          {prev && (
            <mesh position={[0.2, -0.04, 0.012]} scale={prog(t, 59.2, 59.6, ease.back)}>
              <planeGeometry args={[0.36, 0.64]} />
              <meshBasicMaterial map={prev} toneMapped={false} />
            </mesh>
          )}
        </group>
        <mesh position={[0, 0.98, -0.45]}><boxGeometry args={[0.06, 0.4, 0.06]} /><meshStandardMaterial color="#1c1c22" /></mesh>
        <Chair position={[-0.85, 0, -0.08]} rotY={0.35} color="#d97757" />
        <Character
          t={t} seed={81} position={[-0.85, 0.04, 0.35]} coat="hoodie" body="#3f7f6e" hat="bun" hair="#2a1a10" skin={C.skin2} earrings glasses="round" sitting
          action={t > 66.5 ? (t > 68.3 ? 'point' : 'talk') : 'type'} emotion={t > 66.5 ? 'happy' : 'focus'} facing={lerp(0.8, 0, turn)} look={lerp(1, 0, turn)}
        />
        {/* алдыңғы көріністердің кішкентай әлемдері */}
        <Island pos={[-1.45, 2.75, -1.5]} t={t} at={61.0} r={0.8} color="#4a5a3a">
          {[[-0.4, 0, -0.2, 1.2], [0.35, 0, -0.3, 0.9], [0, 0, 0.35, 0.7]].map(([x, y, z, h], i) => (
            <Building key={i} position={[x, y, z]} size={[0.4, h, 0.4]} base={['#b5543c', '#d8c3a0', '#c98e5a'][i]} seed={i + 5} floors={4} cols={3} litRatio={0.6} />
          ))}
          <group scale={0.3}><RetroCar position={[1.6, 0, 2]} color="#d64545" rotY={0.4} /></group>
          <Character t={t} seed={90} position={[0.5, 0, 0.5]} scale={0.3} hat="fedora" action="walk" />
          <Tree position={[-0.6, 0, 0.5]} t={t} scale={0.3} />
        </Island>
        <Island pos={[1.5, 2.95, -1.3]} t={t} at={61.6} r={0.75} color="#2a2f4a">
          <mesh position={[0, 0.03, 0]}><boxGeometry args={[0.9, 0.05, 0.9]} /><meshStandardMaterial color="#efd9b4" /></mesh>
          {[[-0.2, -0.2], [0.2, 0.1], [0, 0.25], [-0.25, 0.25]].map(([x, z], i) => (
            <mesh key={i} position={[x, 0.18, z]}><coneGeometry args={[0.07, 0.25, 12]} /><meshStandardMaterial color={i % 2 ? '#222' : '#f4efe4'} /></mesh>
          ))}
          <Character t={t} seed={91} position={[0.45, 0, -0.35]} scale={0.32} hat="curly" coat="suit" action="chin" emotion="think" />
        </Island>
        <Island pos={[-1.7, 2.0, 0.9]} t={t} at={62.3} r={0.8} color="#3a3352">
          <group scale={0.35}><Cabinet position={[0, 0, 0]} t={t} seed={4} /></group>
          <Character t={t} seed={92} position={[0.45, 0, 0.2]} scale={0.3} coat="lab" body="#f4f4f0" hat="bald" action="point" />
        </Island>
        <Island pos={[1.65, 1.85, 1.0]} t={t} at={62.9} r={0.8} color="#0b1d3a">
          <NeuralBall t={t} />
        </Island>
        <Island pos={[0, 3.75, -2.3]} t={t} at={63.5} r={0.8} color="#1d3b2a">
          <mesh position={[0, 0.6, 0]} rotation={[0.3, t * 0.5, 0]}><sphereGeometry args={[0.45, 24, 16]} /><meshStandardMaterial color="#1f5fbf" emissive="#0b2d6b" /></mesh>
          <mesh position={[0, 0.6, 0]} rotation={[0.3, t * 0.5, 0]}><sphereGeometry args={[0.46, 18, 10]} /><meshBasicMaterial color="#7fd0ff" wireframe transparent opacity={0.35} /></mesh>
        </Island>
        {/* экраннан әлемдерге жарық сәулелері */}
        {reveal > 0.2 && [[-1.45, 2.75, -1.5], [1.5, 2.95, -1.3], [-1.7, 2.0, 0.9], [1.65, 1.85, 1.0], [0, 3.75, -2.3]].map((p, i) => {
          const pts = [new THREE.Vector3(0, 1.42, -0.3), new THREE.Vector3(p[0] * 0.5, 2.6, p[2] * 0.5), new THREE.Vector3(p[0], p[1], p[2])];
          const geo = new THREE.BufferGeometry().setFromPoints(new THREE.QuadraticBezierCurve3(pts[0], pts[1], pts[2]).getPoints(30));
          return (
            <line key={i}>
              <primitive object={geo} attach="geometry" />
              <lineBasicMaterial color="#ffb48a" transparent opacity={0.5 * clamp01((reveal - 0.2) * 3)} toneMapped={false} />
            </line>
          );
        })}
        <Glow position={[0, 1.42, -0.6]} size={3} color="#ffb48a" opacity={0.4 * reveal} />
        <Particles t={t} count={220} box={[10, 6, 4]} center={[0, 2.5, -2.6]} color="#ffd9c0" size={0.06} rise={0.15} />
      </Stage>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, transparent 35%, rgba(0,0,0,0.75) 100%)', opacity: dim}} />
      <CTA t={t} />
    </AbsoluteFill>
  );
};

// ---------- CTA: КОММЕНТКЕ · АНИМАЦИЯ · ДЕП ЖАЗ! ----------
const stroke = (px: number, color = '#141010') =>
  Array.from({length: 16}, (_, i) => `${(Math.cos((i / 16) * Math.PI * 2) * px).toFixed(1)}px ${(Math.sin((i / 16) * Math.PI * 2) * px).toFixed(1)}px 0 ${color}`).join(',');

const CTA: React.FC<{t: number}> = ({t}) => {
  if (t < 68.2) return null;
  const bg = prog(t, 68.2, 68.6);
  const l1 = ease.back(clamp01((t - 68.36) / 0.35));
  const l2 = ease.back(clamp01((t - 69.2) / 0.45));
  const l3 = ease.back(clamp01((t - 70.0) / 0.35));
  const pill = ease.back(clamp01((t - 70.6) / 0.35));
  const pulse = 1 + Math.sin((t - 69.65) * 4) * 0.015 * clamp01(t - 69.65);
  const ext = Array.from({length: 10}, (_, i) => `0 ${i + 1}px 0 #b07a00`).join(',');
  const shine = clamp01((t - 69.55) / 0.6); // жылтыр сызық бір рет өтеді
  const bubbles = [
    {x: 120, y: 520, at: 69.0, txt: 'АНИМАЦИЯ'},
    {x: 430, y: 1230, at: 69.6, txt: 'АНИМАЦИЯ'},
    {x: 130, y: 1330, at: 70.3, txt: 'анимация'},
  ];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'rgba(10,6,20,0.55)', opacity: bg, backdropFilter: `blur(${bg * 6}px)`}} />
      {bubbles.map((b, i) => {
        const a = ease.back(clamp01((t - b.at) / 0.35));
        if (a <= 0) return null;
        return (
          <div key={i} style={{position: 'absolute', left: b.x, top: b.y + Math.sin(t * 2 + i) * 8, transform: `scale(${a})`, background: '#fff', borderRadius: 28, padding: '12px 24px', fontFamily: FONT, fontWeight: 800, fontSize: 34, color: '#222', boxShadow: '0 10px 30px rgba(0,0,0,0.35)'}}>
            <span style={{color: '#999', fontWeight: 700}}>@user · </span>{b.txt.replace(' 🔥', '')}
            <div style={{position: 'absolute', left: 30, bottom: -14, width: 0, height: 0, borderLeft: '14px solid transparent', borderRight: '14px solid transparent', borderTop: '16px solid #fff'}} />
          </div>
        );
      })}
      <div style={{position: 'absolute', top: 600, left: 70, width: 820, textAlign: 'center', fontFamily: FONT}}>
        <div style={{fontWeight: 900, fontSize: 96, color: '#fff', transform: `scale(${l1})`, textShadow: `${stroke(7)}, 0 14px 30px rgba(0,0,0,0.5)`}}>КОММЕНТКЕ</div>
        <div style={{position: 'relative', height: 0}}>
          <div style={{position: 'absolute', left: '50%', top: -100, width: 900, height: 900, marginLeft: -450, marginTop: -450, borderRadius: '50%',
            background: 'repeating-conic-gradient(from 0deg, rgba(255,214,10,0.22) 0deg 9deg, rgba(255,214,10,0) 9deg 22deg)',
            WebkitMaskImage: 'radial-gradient(circle, #000 18%, transparent 68%)', maskImage: 'radial-gradient(circle, #000 18%, transparent 68%)',
            transform: `rotate(${(t - 69.2) * 14}deg) scale(${0.3 + 0.7 * l2})`, opacity: l2 * 0.9}} />
        </div>
        <div style={{marginTop: 14, transform: `translateY(${(1 - l2) * 60}px) scale(${(0.4 + 0.6 * l2) * pulse})`, opacity: clamp01(l2 * 2)}}>
          <span style={{position: 'relative', display: 'inline-block', padding: '6px 34px 14px', borderRadius: 34, background: '#141010', boxShadow: '0 18px 40px rgba(0,0,0,0.45)'}}>
            <span style={{position: 'absolute', inset: 6, borderRadius: 28, background: 'linear-gradient(180deg, #2a2440 0%, #1a1626 100%)'}} />
            <span style={{position: 'relative', fontWeight: 900, fontSize: 118, letterSpacing: -1, color: '#FFD60A', textShadow: `${stroke(5, '#3a2a00')}, ${ext}`, display: 'inline-block', whiteSpace: 'nowrap'}}>
              {[...'АНИМАЦИЯ'].map((ch, i) => {
                // әріптер кезекпен секіріп шығады, сосын толқын бір рет өтеді
                const la = ease.back(clamp01((t - 69.26 - i * 0.045) / 0.3));
                const wave = Math.max(0, Math.sin(clamp01((t - 70.0 - i * 0.06) / 0.35) * Math.PI)) * 14;
                return <span key={i} style={{display: 'inline-block', transform: `translateY(${(1 - la) * 50 - wave}px) scale(${0.3 + 0.7 * la})`, opacity: clamp01(la * 3)}}>{ch}</span>;
              })}
            </span>
            <span style={{position: 'absolute', inset: 6, borderRadius: 28, overflow: 'hidden', pointerEvents: 'none'}}>
              <span style={{position: 'absolute', top: -20, bottom: -20, width: 90, left: `${-20 + shine * 120}%`, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent)', transform: 'skewX(-18deg)', opacity: shine < 1 ? 1 : 0}} />
            </span>
          </span>
        </div>
        <div style={{marginTop: 6, fontWeight: 900, fontSize: 96, color: '#fff', transform: `scale(${l3})`, textShadow: `${stroke(7)}, 0 14px 30px rgba(0,0,0,0.5)`}}>ДЕП ЖАЗ!</div>
        <div style={{marginTop: 30, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, transform: `scale(${pill})`}}>
          {/* пікір белгішесі */}
          <svg width="92" height="92" viewBox="0 0 24 24" style={{filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.4))'}}>
            <path d="M12 2C6.5 2 2 5.9 2 10.7c0 2.6 1.3 4.9 3.4 6.5L4.5 22l4.9-2.6c.8.2 1.7.3 2.6.3 5.5 0 10-3.9 10-8.7S17.5 2 12 2z" fill="#ffffff" stroke="#141010" strokeWidth="1.3" />
            <circle cx="8" cy="10.8" r="1.3" fill="#d7263d" /><circle cx="12" cy="10.8" r="1.3" fill="#d7263d" /><circle cx="16" cy="10.8" r="1.3" fill="#d7263d" />
          </svg>
          <div style={{background: C.red, color: '#fff', fontWeight: 900, fontSize: 46, padding: '14px 36px', borderRadius: 999, boxShadow: '0 10px 24px rgba(0,0,0,0.4)'}}>САҒАН ДА ҮЙРЕТЕМ</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
