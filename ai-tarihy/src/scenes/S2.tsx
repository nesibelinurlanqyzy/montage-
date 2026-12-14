// 2-КӨРІНІС — 1956 (8.84–19.93 с): ғалымдар пікірталасы, идея шамы,
// «машина ойлай ала ма?» ой бұлты, тақтада ARTIFICIAL INTELLIGENCE
import React from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {Stage} from '../three/Stage';
import {Rig, Lights} from '../three/Rig';
import {Glow, Particles} from '../three/World';
import {Character} from '../three/Character';
import {Chair, useScreen, Cabinet} from '../three/Props';
import {path, prog, ease, clamp01} from '../lib';

const Board: React.FC<{t: number}> = ({t}) => {
  const tex = useScreen(1024, 512, (g, W, H) => {
    g.fillStyle = '#2f4a3a';
    g.fillRect(0, 0, W, H);
    // бор шаңы
    g.fillStyle = 'rgba(255,255,255,0.05)';
    for (let i = 0; i < 40; i++) g.fillRect((i * 97) % W, (i * 53) % H, 60, 8);
    g.strokeStyle = '#f4f1e6';
    g.fillStyle = '#f4f1e6';
    g.lineWidth = 5;
    g.lineCap = 'round';
    // сызбалар (10.3 с бастап)
    const d = prog(t, 9.6, 12.4, ease.sine);
    g.beginPath();
    const nodes = [[120, 130], [230, 80], [230, 190], [340, 130]];
    nodes.forEach(([x, y], i) => {
      if (d * 4 > i) { g.moveTo(x + 22, y); g.arc(x, y, 22, 0, Math.PI * 2 * Math.min(1, d * 4 - i)); }
    });
    if (d > 0.5) {
      [[0, 1], [0, 2], [1, 3], [2, 3]].forEach(([a, b]) => {
        g.moveTo(nodes[a][0] + 22, nodes[a][1]);
        g.lineTo(nodes[b][0] - 22, nodes[b][1]);
      });
    }
    g.stroke();
    g.font = '700 40px Montserrat';
    if (d > 0.7) g.fillText('IF  x > 0  THEN ...', 470, 120);
    if (d > 0.85) g.fillText('LOGIC  ·  LEARNING', 470, 180);
    // ARTIFICIAL INTELLIGENCE — бормен жазылады
    const w = prog(t, 16.6, 18.2, (x) => x);
    g.save();
    g.beginPath();
    g.rect(0, 250, 80 + w * 900, 240);
    g.clip();
    g.font = '900 78px Montserrat';
    g.fillStyle = '#fff8d8';
    g.textAlign = 'center';
    g.fillText('ARTIFICIAL', W / 2, 335);
    g.fillText('INTELLIGENCE', W / 2, 425);
    g.restore();
    if (w > 0.98) {
      g.strokeStyle = '#ffd21f';
      g.lineWidth = 7;
      g.beginPath();
      g.ellipse(W / 2, 382, 420, 120, 0, 0, Math.PI * 2 * prog(t, 18.2, 18.9));
      g.stroke();
    }
  }, [t]);
  return (
    <group position={[0, 2.35, -3.4]}>
      <mesh position={[0, 0, -0.05]}><boxGeometry args={[4.6, 2.5, 0.08]} /><meshStandardMaterial color="#6b4a2a" /></mesh>
      <mesh><planeGeometry args={[4.3, 2.15]} /><meshStandardMaterial map={tex} roughness={0.9} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.25} /></mesh>
    </group>
  );
};

// Идея шамы
const Bulb: React.FC<{t: number; at: number; pos: [number, number, number]}> = ({t, at, pos}) => {
  const a = ease.elastic(clamp01((t - at) / 0.7)) * (1 - prog(t, 15.5, 15.9));
  if (t < at || a <= 0.001) return null;
  return (
    <group position={pos} scale={a * 0.9}>
      <mesh position={[0, 0.12, 0]}><sphereGeometry args={[0.2, 24, 24]} /><meshBasicMaterial color="#fff6a8" toneMapped={false} /></mesh>
      <mesh position={[0, -0.1, 0]}><cylinderGeometry args={[0.09, 0.08, 0.14, 16]} /><meshStandardMaterial color="#9a9a9a" metalness={0.8} roughness={0.3} /></mesh>
      <Glow position={[0, 0.12, 0]} size={1.8} color="#ffe36b" />
      {Array.from({length: 8}, (_, i) => {
        const ang = (i / 8) * Math.PI * 2 + t * 0.6;
        const L = 0.12 + Math.sin(t * 8 + i) * 0.03;
        return (
          <mesh key={i} position={[Math.cos(ang) * 0.42, 0.12 + Math.sin(ang) * 0.42, 0]} rotation={[0, 0, ang + Math.PI / 2]}>
            <planeGeometry args={[0.04, L]} />
            <meshBasicMaterial color="#ffe36b" toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

// «Машинаны ойлауға үйретсек ше?» — ой бұлты: ішінде компьютер + айналатын тісті доңғалақтар + ми
const Thought: React.FC<{t: number; at: number; pos: [number, number, number]}> = ({t, at, pos}) => {
  const a = ease.back(clamp01((t - at) / 0.5)) * (1 - prog(t, 15.6, 16.1, ease.in));
  if (t < at || a <= 0.001) return null;
  const gear = (x: number, y: number, r: number, dir: number, c: string) => (
    <group position={[x, y, 0.12]} rotation={[0, 0, t * 2 * dir]}>
      <mesh><ringGeometry args={[r * 0.45, r, 24]} /><meshBasicMaterial color={c} /></mesh>
      {Array.from({length: 8}, (_, i) => (
        <mesh key={i} position={[Math.cos((i / 8) * Math.PI * 2) * r, Math.sin((i / 8) * Math.PI * 2) * r, 0]} rotation={[0, 0, (i / 8) * Math.PI * 2]}>
          <planeGeometry args={[r * 0.35, r * 0.3]} />
          <meshBasicMaterial color={c} />
        </mesh>
      ))}
    </group>
  );
  return (
    <group position={pos}>
      {[[-0.55, -0.95, 0.07], [-0.35, -0.7, 0.11]].map(([x, y, r], i) => (
        <mesh key={i} position={[x, y, 0]} scale={clamp01((t - at) * 4 - i) * a}><circleGeometry args={[r, 20]} /><meshBasicMaterial color="#ffffff" /></mesh>
      ))}
      <group scale={a}>
        {[[0, 0, 0.72], [-0.6, -0.1, 0.5], [0.6, -0.1, 0.5], [-0.3, 0.38, 0.45], [0.35, 0.38, 0.45]].map(([x, y, r], i) => (
          <React.Fragment key={i}>
            <mesh position={[x, y, -0.01]}><circleGeometry args={[r + 0.04, 32]} /><meshBasicMaterial color="#1a1414" /></mesh>
          </React.Fragment>
        ))}
        {[[0, 0, 0.72], [-0.6, -0.1, 0.5], [0.6, -0.1, 0.5], [-0.3, 0.38, 0.45], [0.35, 0.38, 0.45]].map(([x, y, r], i) => (
          <mesh key={i} position={[x, y, 0]}><circleGeometry args={[r, 32]} /><meshBasicMaterial color="#ffffff" /></mesh>
        ))}
        {/* кішкентай компьютер-бас */}
        <group position={[-0.15, -0.05, 0.05]} scale={0.55}>
          <mesh><planeGeometry args={[1, 0.8]} /><meshBasicMaterial color="#8b9599" /></mesh>
          <mesh position={[0, 0.05, 0.01]}><planeGeometry args={[0.8, 0.5]} /><meshBasicMaterial color="#1d3b2a" /></mesh>
          {/* ми */}
          <mesh position={[0, 0.06, 0.02]} scale={[1, 0.75, 1]}><circleGeometry args={[0.2 + Math.sin(t * 6) * 0.01, 24]} /><meshBasicMaterial color="#ff8fb1" /></mesh>
          <mesh position={[0, 0.06, 0.03]}><planeGeometry args={[0.02, 0.28]} /><meshBasicMaterial color="#c2557a" /></mesh>
          <mesh position={[-0.2, -0.48, 0]}><planeGeometry args={[0.15, 0.2]} /><meshBasicMaterial color="#1a1414" /></mesh>
          <mesh position={[0.2, -0.48, 0]}><planeGeometry args={[0.15, 0.2]} /><meshBasicMaterial color="#1a1414" /></mesh>
        </group>
        {gear(0.45, 0.2, 0.16, 1, '#f0a020')}
        {gear(0.62, -0.08, 0.11, -1.4, '#5b8bd0')}
        <mesh position={[0.48, -0.3, 0.1]}><circleGeometry args={[0.1, 3]} /><meshBasicMaterial color="#d7263d" /></mesh>
      </group>
    </group>
  );
};

export const S2: React.FC<{t: number}> = ({t}) => {
  const v = path(
    [
      {t: 8.84, v: [-7.5, 3.4, 5.5, 0.5, 1.4, -1.5]},
      {t: 10.6, v: [-3.6, 2.6, 5.0, 0, 1.5, -1.2]},
      {t: 12.4, v: [2.8, 2.2, 3.8, 1.3, 1.9, -0.6]},
      {t: 13.6, v: [2.6, 2.9, 4.6, 1.1, 2.7, -0.6]},
      {t: 15.4, v: [2.0, 3.0, 4.8, 0.9, 2.8, -0.6]},
      {t: 16.4, v: [0.2, 2.5, 3.2, 0, 2.35, -3.4]},
      {t: 19.95, v: [0, 2.2, 2.0, 0, 2.3, -3.4]},
    ],
    t,
  );
  const fov = 46;
  // идея: 12.58 ("идея"); ой бұлты: 13.68 ("Машинаны")
  return (
    <AbsoluteFill>
      <Stage fog={['#3a2a1e', 14, 32]}>
        <Rig pos={v.slice(0, 3)} look={v.slice(3)} fov={fov} />
        <color attach="background" args={['#2a1e16']} />
        <Lights sun="#ffe0b0" sunPos={[-6, 8, 6]} sunI={1.5} ambI={0.5} amb="#e0c8a8" hemiTop="#fff0d8" hemiBottom="#3a2618" shadowSize={10} />
        <pointLight position={[0, 3.6, 0]} intensity={14} color="#ffd9a0" distance={10} />
        {/* еден, қабырғалар (ағаш панель) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[14, 12]} /><meshStandardMaterial color="#6e4a30" roughness={0.8} /></mesh>
        <mesh position={[0, 2.5, -3.6]} receiveShadow><boxGeometry args={[14, 5, 0.2]} /><meshStandardMaterial color="#8a5c3c" /></mesh>
        <mesh position={[0, 0.6, -3.45]}><boxGeometry args={[14, 1.2, 0.06]} /><meshStandardMaterial color="#5a3a24" /></mesh>
        <mesh position={[-6, 2.5, 0]}><boxGeometry args={[0.2, 5, 12]} /><meshStandardMaterial color="#7d5236" /></mesh>
        {/* терезе — күндізгі жарық */}
        <mesh position={[-5.88, 2.7, -0.5]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[2.4, 1.8]} /><meshBasicMaterial color="#cfe6ff" toneMapped={false} /></mesh>
        <Glow position={[-5.5, 2.7, -0.5]} size={4} color="#cfe6ff" opacity={0.5} />
        <Board t={t} />
        {/* кітап сөресі мен ескі компьютер шкафы — дәуір белгісі */}
        <Cabinet position={[4.6, 0, -3]} t={t} seed={77} w={1.1} h={2.4} />
        <mesh position={[3.1, 1, -3.2]} castShadow><boxGeometry args={[1.4, 2, 0.5]} /><meshStandardMaterial color="#5a3a24" /></mesh>
        {[0.4, 1.0, 1.6].map((y) => Array.from({length: 7}, (_, i) => (
          <mesh key={`${y}${i}`} position={[2.55 + i * 0.18, y + 0.12, -3.0]}><boxGeometry args={[0.13, 0.36, 0.3]} /><meshStandardMaterial color={['#b5543c', '#2f5d9e', '#c9a227', '#3f7f6e'][(i + y * 3) % 4 | 0]} /></mesh>
        )))}
        {/* дөңгелек үстел */}
        <mesh position={[0, 0.76, 0]} castShadow receiveShadow><cylinderGeometry args={[1.45, 1.45, 0.08, 40]} /><meshStandardMaterial color="#9a6a42" roughness={0.6} /></mesh>
        <mesh position={[0, 0.38, 0]}><cylinderGeometry args={[0.15, 0.3, 0.76, 16]} /><meshStandardMaterial color="#4a3020" /></mesh>
        {/* қағаздар, кофе */}
        {[[-0.6, 0.3, 0.3], [0.5, -0.4, -0.5], [0.1, 0.6, 1.2]].map(([x, z, r], i) => (
          <mesh key={i} position={[x, 0.81, z]} rotation={[-Math.PI / 2, 0, r]}><planeGeometry args={[0.42, 0.56]} /><meshStandardMaterial color="#f4efe2" /></mesh>
        ))}
        {[[0.8, 0.5], [-0.9, -0.3]].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.87, z]}><cylinderGeometry args={[0.07, 0.06, 0.13, 16]} /><meshStandardMaterial color="#f2f2f2" /></mesh>
        ))}
        {[[-1.9, 0.4, 1.2], [1.95, 0.2, -1.2], [0.2, 1.9, Math.PI]].map(([x, z, r], i) => (
          <Chair key={i} position={[x, 0, z]} rotY={r} />
        ))}
        {/* ғалымдар */}
        <Character t={t} seed={21} position={[-1.6, 0, -2.6]} coat="suit" body="#3e4a5c" hat="hairM" action="write" emotion="focus" facing={-0.7} tie="#8a2e2e" />
        <Character t={t} seed={22} position={[-1.95, 0.02, 0.45]} coat="suit" body="#5c4a3e" hat="bald" glasses action={t > 15.5 ? 'talk' : 'chin'} emotion={t > 16.6 ? 'surprised' : 'think'} sitting facing={0.5} tie="#2f5d9e" />
        <Character t={t} seed={23} position={[1.5, 0.02, -0.8]} coat="suit" body="#2f3d4f" hat="hairM" action={t > 12.4 && t < 15.6 ? 'raise' : 'talk'} emotion={t > 12.4 ? 'happy' : 'neutral'} sitting facing={-0.4} tie="#c9a227" />
        <Character t={t} seed={24} position={[0.25, 0.02, 1.85]} coat="suit" body="#4a3e5c" hat="curly" action={t > 16.6 ? 'cheer' : 'idle'} emotion={t > 16.6 ? 'surprised' : 'neutral'} sitting facing={0} look={-0.5} tie="#3f7f6e" />
        <Bulb t={t} at={12.5} pos={[1.55, 2.55, -0.8]} />
        <Thought t={t} at={13.6} pos={[1.0, 3.2, -0.7]} />
        <Particles t={t} count={70} box={[10, 4, 7]} center={[0, 2.2, -0.5]} color="#ffe9c0" size={0.05} rise={0.06} />
      </Stage>
    </AbsoluteFill>
  );
};
void THREE;
