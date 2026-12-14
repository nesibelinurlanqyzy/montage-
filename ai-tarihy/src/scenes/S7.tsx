// 7-КӨРІНІС — ТЕХНОЛОГИЯНЫҢ ДАМУЫ (46.24–52.30 с)
// Алып компьютер → ескі компьютер → үстел компьютері → ноутбук → планшет → смартфон
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {Stage} from '../three/Stage';
import {Rig} from '../three/Rig';
import {Glow, getGlow, Particles} from '../three/World';
import {Character} from '../three/Character';
import {Cabinet, TapeDrive, useScreen} from '../three/Props';
import {ease, clamp01, lerp, rng} from '../lib';
import {FONT, C} from '../theme';
import {fitW} from '../ui/Overlay';

// ауысу уақыттары (диктор: «тұтас бөлмеге» 46.84 … «алақаныңдағы телефоннан» 49.98)
const T = [46.24, 48.1, 48.75, 49.35, 49.95, 50.55, 52.3];
const NAMES = ['ENIAC · 1946 ЖЫЛ', '1970 ЖЫЛДАР · МИНИ-КОМПЬЮТЕР', '1980 ЖЫЛДАР · ДЕРБЕС КОМПЬЮТЕР', '2000 ЖЫЛДАР · НОУТБУК', '2010 ЖЫЛДАР · ПЛАНШЕТ', 'БҮГІН · СМАРТФОН'];
// әр құрылғының өлшемі — камера арақашықтығы
const SIZE = [9, 2.2, 1.6, 1.1, 0.8, 1.0];

const Screen = ({t, w = 512, h = 320, color = '#0b1d3a'}: {t: number; w?: number; h?: number; color?: string}) => {
  const tex = useScreen(w, h, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, W, H);
    gr.addColorStop(0, color);
    gr.addColorStop(1, '#1f5fbf');
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 6; i++) g.fillRect(W * 0.08, H * (0.15 + i * 0.12), W * (0.3 + ((i * 37) % 50) / 100) * (0.6 + 0.4 * Math.sin(t * 2 + i)), H * 0.05);
  }, [t]);
  return tex;
};

const Device: React.FC<{i: number; t: number}> = ({i, t}) => {
  const tex = Screen({t, color: i === 1 ? '#062a12' : '#0b1d3a'});
  if (i === 0)
    return (
      <group position={[0, 0, 0]}>
        {[-3.6, -2.4, -1.2, 0, 1.2, 2.4, 3.6].map((x, k) => (k % 3 === 1 ? <TapeDrive key={k} position={[x, 0, 0]} t={t} /> : <Cabinet key={k} position={[x, 0, 0]} t={t} seed={k + 30} />))}
        <Character t={t} seed={70} position={[4.8, 0, 0.8]} coat="lab" body="#f4f4f0" hat="bald" mustache glasses="round" build="round" action="point" emotion="surprised" facing={-0.6} look={-1} />
      </group>
    );
  if (i === 1)
    return (
      <group>
        <mesh position={[0, 0.55, 0]} castShadow><boxGeometry args={[1.5, 1.1, 0.8]} /><meshStandardMaterial color="#d6c9a8" /></mesh>
        <mesh position={[-0.25, 1.4, 0]} castShadow><boxGeometry args={[0.9, 0.7, 0.7]} /><meshStandardMaterial color="#cbbf9e" /></mesh>
        <mesh position={[-0.25, 1.42, 0.36]}><planeGeometry args={[0.7, 0.5]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
        {[0.45, 0.25, 0.05].map((y, k) => <mesh key={k} position={[0.45, 0.4 + y, 0.41]}><planeGeometry args={[0.4, 0.12]} /><meshStandardMaterial color="#5b5348" /></mesh>)}
      </group>
    );
  if (i === 2)
    return (
      <group>
        <mesh position={[0.75, 0.45, 0]} castShadow><boxGeometry args={[0.35, 0.9, 0.8]} /><meshStandardMaterial color="#e5dcc6" /></mesh>
        <mesh position={[-0.15, 0.55, -0.05]} castShadow><boxGeometry args={[1.0, 0.8, 0.75]} /><meshStandardMaterial color="#e8e0cc" /></mesh>
        <mesh position={[-0.15, 0.57, 0.33]}><planeGeometry args={[0.82, 0.6]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
        <mesh position={[-0.15, 0.04, 0.55]} castShadow><boxGeometry args={[1.0, 0.05, 0.3]} /><meshStandardMaterial color="#d9d0bb" /></mesh>
      </group>
    );
  if (i === 3)
    return (
      <group>
        <mesh position={[0, 0.02, 0.2]} castShadow><boxGeometry args={[1.0, 0.04, 0.7]} /><meshStandardMaterial color="#b8bcc4" metalness={0.6} roughness={0.3} /></mesh>
        <group position={[0, 0.04, -0.15]} rotation={[-0.25, 0, 0]}>
          <mesh position={[0, 0.33, 0]} castShadow><boxGeometry args={[1.0, 0.66, 0.03]} /><meshStandardMaterial color="#b8bcc4" metalness={0.6} roughness={0.3} /></mesh>
          <mesh position={[0, 0.33, 0.017]}><planeGeometry args={[0.92, 0.58]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
        </group>
      </group>
    );
  if (i === 4)
    return (
      <group position={[0, 0.5, 0]} rotation={[-0.1, 0, 0]}>
        <mesh castShadow><boxGeometry args={[0.6, 0.8, 0.03]} /><meshStandardMaterial color="#222" metalness={0.5} roughness={0.3} /></mesh>
        <mesh position={[0, 0, 0.017]}><planeGeometry args={[0.54, 0.74]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      </group>
    );
  return null;
};

// жарық градиентті фон — бос қара кеңістік болмасын
let bdTex: THREE.CanvasTexture | null = null;
const Backdrop: React.FC<{t: number}> = ({t}) => {
  if (!bdTex) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const g = c.getContext('2d')!;
    const gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, '#2a3a8a'); gr.addColorStop(0.5, '#8a5ac0'); gr.addColorStop(0.75, '#f0a0a0'); gr.addColorStop(1, '#4a3f86');
    g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    bdTex = new THREE.CanvasTexture(c); bdTex.colorSpace = THREE.SRGBColorSpace;
  }
  return (
    <group>
      <mesh rotation={[0, t * 0.05, 0]}><sphereGeometry args={[30, 32, 16]} /><meshBasicMaterial map={bdTex} side={THREE.BackSide} toneMapped={false} fog={false} /></mesh>
      {Array.from({length: 10}, (_, i) => {
        const a = (i / 10) * Math.PI * 2 + t * 0.04;
        return <mesh key={i} position={[Math.sin(a) * 18, 2 + (i % 3) * 2.5, Math.cos(a) * 18]} rotation={[0, a, 0]}><planeGeometry args={[0.15, 14]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.12} toneMapped={false} /></mesh>;
      })}
    </group>
  );
};

export const S7: React.FC<{t: number}> = ({t}) => {
  const idx = Math.max(0, T.findIndex((x, k) => t >= x && t < T[k + 1]));
  const local = (t - T[idx]) / 0.35;
  const pop = ease.back(clamp01(local));
  // камера құрылғы өлшеміне қарай жақындайды
  const sizeNow = lerp(SIZE[Math.max(0, idx - 1)], SIZE[idx], ease.inOut(clamp01(local * 1.2)));
  const dist = sizeNow * 1.9 + 1.2;
  const h = idx === 0 ? 2.2 : idx === 5 ? 1.25 : 0.7;
  const orbit = Math.sin((t - 46.24) * 0.5) * 0.35;
  const pos = [Math.sin(orbit) * dist, h + dist * 0.18, Math.cos(orbit) * dist];
  const look = [0, idx === 0 ? 1.4 : idx === 5 ? 1.25 : 0.5, 0];
  const burst = useMemo(() => {
    const r = rng(5);
    return Array.from({length: 40}, () => [r() * Math.PI * 2, 0.6 + r() * 0.8, r()]);
  }, []);
  const b = clamp01((t - T[idx]) / 0.5);
  return (
    <AbsoluteFill>
      <Stage bg="#4a3f86" exposure={1.2}>
        <Rig pos={pos} look={look} fov={42} />
        <color attach="background" args={['#4a3f86']} />
        <Backdrop t={t} />
        <ambientLight intensity={0.9} color="#b8b0e8" />
        <hemisphereLight args={['#d8d0ff', '#3a2a5a', 0.8]} />
        <spotLight position={[0, 9, 4]} angle={0.7} penumbra={0.7} intensity={160} color="#fff0dc" castShadow />
        <ambientLight intensity={idx === 0 ? 0.6 : 0} />
        <directionalLight position={[-4, 3, 5]} intensity={0.8} color="#9fb6ff" />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[14, 64]} /><meshStandardMaterial color="#5a4f96" roughness={0.45} metalness={0.2} /></mesh>
        {/* айналмалы подиум және жарық сақиналары */}
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[2.2, 2.35, 64]} /><meshBasicMaterial color="#ffd21f" toneMapped={false} /></mesh>
        <mesh position={[0, 0.021, 0]} rotation={[-Math.PI / 2, 0, t * 0.3]}><ringGeometry args={[3.2, 3.26, 64, 1, 0, Math.PI * 1.4]} /><meshBasicMaterial color="#9fd0ff" toneMapped={false} /></mesh>
        <group scale={idx === 5 ? 1 : pop}>
          {idx < 5 && <Device i={idx} t={t} />}
        </group>
        {idx === 5 && (
          <group>
            <Character t={t} seed={78} position={[0, 0, 0]} coat="hoodie" body="#e94b4b" hat="pony" hair="#2a1a10" earrings skin={C.skin2} action="hold" emotion={t > 51.4 ? 'happy' : 'surprised'} scale={pop} />
            <group position={[0.12, 0.78 * pop, 0.33]} rotation={[-0.2, 0, -0.15]} scale={pop}>
              <mesh><boxGeometry args={[0.2, 0.36, 0.02]} /><meshStandardMaterial color="#111" metalness={0.6} roughness={0.2} /></mesh>
              <mesh position={[0, 0, 0.011]}><planeGeometry args={[0.18, 0.33]} /><meshBasicMaterial color="#3d8bff" toneMapped={false} /></mesh>
              <Glow position={[0, 0, 0.05]} size={0.7} color="#7fbfff" opacity={0.6} />
            </group>
          </group>
        )}
        {/* морфинг жарқылы мен бөлшектер */}
        {idx > 0 && b < 1 && (
          <group position={[0, look[1], 0]}>
            <sprite scale={[sizeNow * 3 * (1 - b), sizeNow * 3 * (1 - b), 1]}><spriteMaterial map={getGlow()} color="#bcd6ff" transparent opacity={1 - b} blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>
            {burst.map(([a, sp, z], k) => (
              <mesh key={k} position={[Math.cos(a) * sp * b * sizeNow, Math.sin(a) * sp * b * sizeNow, (z - 0.5) * sizeNow * 0.3]}>
                <sphereGeometry args={[0.02 * sizeNow, 6, 6]} />
                <meshBasicMaterial color="#cfe4ff" transparent opacity={1 - b} toneMapped={false} />
              </mesh>
            ))}
          </group>
        )}
        <Particles t={t} count={80} box={[12, 6, 6]} center={[0, 3, -3.5]} color="#d8c8ff" size={0.05} rise={0.1} />
      </Stage>
      <DeviceLabel t={t} idx={idx} />
      <Compare t={t} />
    </AbsoluteFill>
  );
};

const DeviceLabel: React.FC<{t: number; idx: number}> = ({t, idx}) => {
  if (t > 50.9) return null;
  const a = ease.back(clamp01((t - T[idx]) / 0.3));
  return (
    <div style={{position: 'absolute', top: 330, left: 70, width: 820, display: 'flex', justifyContent: 'center'}}>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: Math.min(46, 740 / fitW(NAMES[idx])), whiteSpace: 'nowrap', color: '#fff', background: 'rgba(20,18,30,0.75)', border: '3px solid rgba(255,255,255,0.2)', padding: '12px 34px', borderRadius: 999, transform: `scale(${a})`}}>
        {NAMES[idx]}
      </div>
    </div>
  );
};

// «...телефоннан да әлсіз еді» — салыстыру. Тек тексерілген, жаңылыстырмайтын деректер:
// ENIAC: ≈27 тонна, секундына ≈5 000 қосу амалы. Смартфон: ≈200 г, секундына миллиардтаған амал.
const Compare: React.FC<{t: number}> = ({t}) => {
  const a = ease.back(clamp01((t - 50.95) / 0.4));
  const b = ease.back(clamp01((t - 51.35) / 0.4));
  if (a <= 0) return null;
  const card = (title: string, val: string, sub: string, col: string, s: number) => (
    <div style={{flex: 1, background: 'rgba(16,18,24,0.82)', border: `4px solid ${col}`, borderRadius: 28, padding: '18px 12px', textAlign: 'center', transform: `scale(${s})`, boxShadow: '0 16px 36px rgba(0,0,0,0.35)'}}>
      <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 36, color: '#fff'}}>{title}</div>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 70, color: col, lineHeight: 1.15, whiteSpace: 'nowrap'}}>{val}</div>
      <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 28, color: '#e6e6e6', lineHeight: 1.25}}>{sub}</div>
    </div>
  );
  return (
    <div style={{position: 'absolute', top: 300, left: 80, width: 800, display: 'flex', gap: 24}}>
      {card('ENIAC', '27 тонна', 'секундына ≈5 000 қосу амалы', '#ff6b4a', a)}
      {card('СМАРТФОН', '≈200 г', 'секундына миллиардтаған амал', C.yellow, b)}
    </div>
  );
};
