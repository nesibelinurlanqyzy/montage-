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
import {FONT} from '../theme';

// ауысу уақыттары (диктор: «тұтас бөлмеге» 46.84 … «алақаныңдағы телефоннан» 49.98)
const T = [46.24, 48.1, 48.75, 49.35, 49.95, 50.55, 52.3];
const NAMES = ['1950 · ENIAC', '1970 · МИНИ-КОМПЬЮТЕР', '1990 · ҮСТЕЛ КОМПЬЮТЕРІ', '2000 · НОУТБУК', '2010 · ПЛАНШЕТ', 'БҮГІН · СМАРТФОН'];
// әр құрылғының өлшемі — камера арақашықтығы
const SIZE = [9, 2.2, 1.6, 1.1, 0.8, 0.55];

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
        <Character t={t} seed={70} position={[4.8, 0, 0.8]} coat="lab" body="#f4f4f0" hat="hairM" action="point" emotion="surprised" facing={-0.6} look={-1} />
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
      <Stage bg="#0c0a14">
        <Rig pos={pos} look={look} fov={42} />
        <color attach="background" args={['#0c0a14']} />
        <ambientLight intensity={0.35} color="#8a80c0" />
        <spotLight position={[0, 9, 4]} angle={0.7} penumbra={0.7} intensity={160} color="#fff0dc" castShadow />
        <ambientLight intensity={idx === 0 ? 0.6 : 0} />
        <directionalLight position={[-4, 3, 5]} intensity={0.8} color="#9fb6ff" />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[14, 64]} /><meshStandardMaterial color="#25203a" roughness={0.5} metalness={0.2} /></mesh>
        <group scale={idx === 5 ? 1 : pop}>
          {idx < 5 && <Device i={idx} t={t} />}
        </group>
        {idx === 5 && (
          <group>
            <Character t={t} seed={78} position={[0, 0, 0]} coat="hoodie" body="#e94b4b" hat="hairM" action="hold" emotion={t > 51.4 ? 'happy' : 'surprised'} scale={pop} />
            <group position={[0, 0.99 * pop, 0.33]} rotation={[-0.2, 0, 0]} scale={pop}>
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
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 46, whiteSpace: 'nowrap', color: '#fff', background: 'rgba(20,18,30,0.75)', border: '3px solid rgba(255,255,255,0.2)', padding: '12px 34px', borderRadius: 999, transform: `scale(${a})`}}>
        {NAMES[idx]}
      </div>
    </div>
  );
};

// «...телефоннан да әлсіз еді» — салыстыру (ENIAC ≈ 5 000 амал/с — тарихи дерек)
const Compare: React.FC<{t: number}> = ({t}) => {
  const a = ease.back(clamp01((t - 50.95) / 0.4));
  const b = ease.back(clamp01((t - 51.35) / 0.4));
  if (a <= 0) return null;
  const card = (title: string, val: string, sub: string, col: string, s: number) => (
    <div style={{flex: 1, background: 'rgba(16,18,24,0.8)', border: `4px solid ${col}`, borderRadius: 28, padding: '18px 12px', textAlign: 'center', transform: `scale(${s})`}}>
      <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 36, color: '#fff'}}>{title}</div>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 72, color: col, lineHeight: 1.15}}>{val}</div>
      <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 30, color: '#ddd'}}>{sub}</div>
    </div>
  );
  return (
    <div style={{position: 'absolute', top: 300, left: 80, width: 800, display: 'flex', gap: 24}}>
      {card('ENIAC', '5 000', 'амал / секунд', '#ff6b4a', a)}
      {card('СМАРТФОН', '> 1 трлн', 'амал / секунд', '#ffd21f', b)}
    </div>
  );
};
