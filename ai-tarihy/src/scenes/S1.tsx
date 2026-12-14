// 1-КӨРІНІС — 1950 ЖЫЛДАР (0.00–8.84 с)
// Қала үстімен ұшу → зертхана терезесі → алып компьютер бөлмесі → камера алыстайды
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {Stage} from '../three/Stage';
import {Rig, Lights} from '../three/Rig';
import {Building, RetroCar, Tree, StreetLamp, Clouds, Particles, Sky, Ground, Glow, Label3D, checkerTex, textTex, Street, Bench, Hydrant, Birds} from '../three/World';
import {Character, CharProps} from '../three/Character';
import {Cabinet, TapeDrive, Desk, Chair, Cable} from '../three/Props';
import {path, rng, prog, ease, lerp, clamp01} from '../lib';
import {C} from '../theme';

const BRICKS = ['#b5543c', '#c98e5a', '#d8c3a0', '#8f6b5a', '#a8b5a0', '#c9b79c', '#9a4a3a', '#d6b48a'];
const CARS = ['#d64545', '#7fc8b5', '#f0e2b6', '#5b8bd0', '#e7a23b', '#3b3b45', '#9ad0c0', '#c03a5a', '#f2c94c', '#6a8ac0'];

const Town: React.FC<{t: number}> = ({t}) => {
  const blds = useMemo(() => {
    const r = rng(42);
    const AW = ['#c8463c', '#2f7a6a', '#d89a2a', '#3a5f9a'];
    const out: {p: [number, number, number]; s: [number, number, number]; c: string; seed: number; rot: number; aw?: string; brick: boolean}[] = [];
    for (const side of [-1, 1]) {
      for (let z = 12; z > -30; z -= 4.6) {
        const w = 3.8 + r() * 0.7, h = 3.6 + r() * 7.5, d = 3.4 + r();
        // фасад (+z) көшеге қарайды
        out.push({p: [side * (5.3 + d / 2), 0, z], s: [w, h, d], c: BRICKS[Math.floor(r() * BRICKS.length)], seed: Math.floor(r() * 1000), rot: -side * Math.PI / 2, aw: r() > 0.55 ? AW[Math.floor(r() * 4)] : undefined, brick: r() > 0.35});
      }
      for (let z = 14; z > -40; z -= 5.5) {
        const w = 4 + r() * 2, h = 6 + r() * 10;
        out.push({p: [side * (13 + r() * 4), 0, z], s: [w, h, 4.5], c: BRICKS[Math.floor(r() * BRICKS.length)], seed: Math.floor(r() * 1000), rot: -side * Math.PI / 2, brick: r() > 0.5});
      }
    }
    return out;
  }, []);
  // әртүрлі 1950-жылдар адамдары
  const peds = useMemo(() => {
    const r = rng(7);
    const looks: Partial<CharProps>[] = [
      {hat: 'fedora', coat: 'coat', body: '#6b5a4a', tie: '#7a2a2a', build: 'tall'},
      {hat: 'hairF', coat: 'dress', body: '#d0605e', hair: '#5a3020', earrings: true, build: 'slim'},
      {hat: 'cap', coat: 'jacket', body: '#4a6a8a', mustache: true, build: 'round'},
      {hat: 'bun', coat: 'dress', body: '#5b8f7a', hair: '#2a1a14', scarf: '#f0d060'},
      {hat: 'fedora', coat: 'suit', body: '#3a3f4a', glasses: 'round', build: 'normal'},
      {hat: 'curly', coat: 'sweater', body: '#e0a040', hair: '#1a1410', build: 'short'},
      {hat: 'beret', coat: 'coat', body: '#8a3a4a', hair: '#7a4a2a', build: 'slim'},
      {hat: 'pomp', coat: 'jacket', body: '#2a2a30', hair: '#1a1410', build: 'normal'},
      {hat: 'bob', coat: 'dress', body: '#7a8ad0', hair: '#c08a3a', props: 'none'},
      {hat: 'bald', coat: 'vest', body: '#8a6a3a', beard: true, build: 'round'},
      {hat: 'pony', coat: 'sweater', body: '#c05a8a', hair: '#3a2014', build: 'slim'},
      {hat: 'fedora', coat: 'coat', body: '#4a4a3a', props: 'none', build: 'tall'},
    ];
    const skins = [C.skin, C.skin2, C.skin3, C.skin];
    return Array.from({length: 18}, (_, i) => ({
      x: (i % 2 ? 1 : -1) * (3.6 + r() * 1.2), z: 10 - r() * 40, dir: r() > 0.5 ? 1 : -1, sp: 0.7 + r() * 0.5,
      look: looks[i % looks.length], skin: skins[i % 4], walk: r() > 0.3, seed: i + 3,
    }));
  }, []);
  const sign = textTex('ЗЕРТХАНА', {bg: '#1f2b3a', color: '#ffd98a', radius: 30, size: 130, border: '#c9a227'});
  return (
    <group>
      <Sky top="#2a3a78" mid="#9a7ab0" bottom="#ffbf80" />
      <Lights sun="#ffc48a" sunPos={[-20, 12, -30]} sunI={1.9} ambI={1.0} amb="#a8acd8" hemiTop="#b8c4ff" hemiBottom="#7a5a44" shadowSize={40} />
      <Ground color="#6d7f54" />
      <Street len={80} z={-10} width={6} walk={2.2} />
      {blds.map((b, i) => (
        <Building key={i} position={b.p} size={b.s} base={b.c} seed={b.seed} litRatio={0.5} lit="#ffd27a" win="#34405a" glow={1.1} roof="#4b4038" rotY={b.rot} awning={b.aw} brick={b.brick} />
      ))}
      {[[-4.4, 6], [4.4, -2], [-4.4, -14], [4.4, -20]].map(([x, z], i) => <Bench key={i} position={[x, 0.09, z]} rotY={x < 0 ? Math.PI / 2 : -Math.PI / 2} />)}
      {[[-3.3, 2], [3.3, -9], [-3.3, -22]].map(([x, z], i) => <Hydrant key={i} position={[x, 0.09, z]} />)}
      <Birds t={t} center={[0, 13, -12]} n={9} />
      {/* ЗЕРТХАНА ғимараты */}
      <group position={[0, 0, -37]}>
        <Building position={[0, 0, 0]} size={[12, 7, 8]} base="#e6dac2" seed={9} litRatio={0.7} floors={4} cols={10} glow={1.2} roof="#5c5048" brick={false} />
        {/* кіреберіс: баспалдақ, колонналар, жалау */}
        {[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.06 + i * 0.12, 4.6 - i * 0.18]} receiveShadow><boxGeometry args={[3.2 - i * 0.3, 0.12, 0.6]} /><meshStandardMaterial color="#d8d0c0" /></mesh>)}
        {[-1.3, 1.3].map((x) => <mesh key={x} position={[x, 1.1, 4.3]} castShadow><cylinderGeometry args={[0.14, 0.16, 2.2, 14]} /><meshStandardMaterial color="#f2ece0" /></mesh>)}
        <mesh position={[0, 2.25, 4.35]} castShadow><boxGeometry args={[3.2, 0.18, 0.6]} /><meshStandardMaterial color="#efe6d2" /></mesh>
        <mesh position={[5.2, 8.2, 3]}><cylinderGeometry args={[0.03, 0.03, 2.4]} /><meshStandardMaterial color="#888" /></mesh>
        <mesh position={[5.75, 8.9, 3]} rotation={[0, 0, Math.sin(t * 4) * 0.08]}><boxGeometry args={[1.0, 0.6, 0.02]} /><meshStandardMaterial color="#3a6fd0" side={2} /></mesh>
        <mesh position={[0, 6.2, 4.06]}><planeGeometry args={[4.4, 1.1]} /><meshBasicMaterial map={sign} transparent toneMapped={false} /></mesh>
        {/* камера кіретін үлкен терезе */}
        <mesh position={[0, 3.2, 4.03]}><planeGeometry args={[2.6, 1.8]} /><meshBasicMaterial color="#ffe2a0" toneMapped={false} /></mesh>
        {[-0.65, 0, 0.65].map((x) => <mesh key={x} position={[x, 3.2, 4.04]}><boxGeometry args={[0.06, 1.8, 0.02]} /><meshStandardMaterial color="#efe6d2" /></mesh>)}
        <mesh position={[0, 3.5, 4.04]}><boxGeometry args={[2.6, 0.06, 0.02]} /><meshStandardMaterial color="#efe6d2" /></mesh>
        {[-0.9, -0.2, 0.5].map((x, i) => <mesh key={i} position={[x, 2.75 + (i % 2) * 0.05, 4.035]}><circleGeometry args={[0.14, 16]} /><meshBasicMaterial color="#7a5a3a" /></mesh>)}
        {[0.95, 1.12].map((x) => <mesh key={x} position={[x, 3.0, 4.035]}><boxGeometry args={[0.12, 0.9, 0.01]} /><meshBasicMaterial color="#9a6a3a" /></mesh>)}
        <mesh position={[0, 3.2, 4.02]}><planeGeometry args={[2.9, 2.1]} /><meshStandardMaterial color="#efe6d2" /></mesh>
        <Glow position={[0, 3.2, 4.4]} size={5} color="#ffd890" opacity={0.6} />
        <mesh position={[0, 0.9, 4.03]}><planeGeometry args={[1.6, 1.8]} /><meshStandardMaterial color="#5a3b2a" /></mesh>
      </group>
      {/* көліктер */}
      {CARS.map((c, i) => {
        const lane = i % 2 ? 1.4 : -1.4;
        const dir = lane > 0 ? -1 : 1;
        const z0 = 14 - ((i * 5.1) % 44);
        const z = ((z0 + dir * t * (4 + (i % 3)) + 400 + 30) % 48) - 34 + 0;
        return <RetroCar key={i} position={[lane, 0, z]} color={c} t={t} two={i % 2 ? '#f4efe4' : c} rotY={dir < 0 ? Math.PI / 2 : -Math.PI / 2} />;
      })}
      {/* жаяу жүргіншілер */}
      {peds.map((p, i) => (
        <Character
          key={i}
          t={t}
          seed={p.seed}
          position={[p.x, 0.05, p.walk ? ((p.z + p.dir * t * p.sp + 400) % 44) - 32 : p.z]}
          scale={1.05}
          {...p.look}
          skin={p.skin}
          hatColor={['#4a3a2e', '#2f2f3a', '#6b2b2b'][i % 3]}
          action={p.walk ? 'walk' : i % 3 === 0 ? 'talk' : 'idle'}
          facing={p.walk ? p.dir * 0.6 : 0}
          emotion={i % 4 === 0 ? 'happy' : 'neutral'}
        />
      ))}
      {/* ағаштар мен шамдар */}
      {Array.from({length: 9}, (_, i) => (
        <React.Fragment key={i}>
          <Tree position={[-4.9, 0, 12 - i * 5]} t={t} seed={i} scale={1.1} color={i % 2 ? '#3f7a4a' : '#4f8a3f'} />
          <Tree position={[4.9, 0, 9.5 - i * 5]} t={t} seed={i + 20} scale={1.0} color={i % 2 ? '#4f8a3f' : '#2f6a42'} />
          <StreetLamp position={[(i % 2 ? 1 : -1) * 3.1, 0, 10 - i * 5]} />
        </React.Fragment>
      ))}
      <Clouds t={t} y={16} z={-40} spread={70} color="#ffd8c0" count={8} speed={0.8} />
      <Clouds t={t} y={19.5} z={14} spread={30} color="#ffe6d6" count={5} speed={1.5} seed={21} />
      <Particles t={t} count={160} box={[16, 10, 50]} center={[0, 4, -12]} color="#ffe2b0" size={0.09} />
    </group>
  );
};

const Lab: React.FC<{t: number}> = ({t}) => {
  const floor = checkerTex();
  const cabs = useMemo(() => {
    const out: {p: [number, number, number]; tape: boolean; rot: number}[] = [];
    for (let i = 0; i < 12; i++) out.push({p: [-6.9 + i * 1.25, 0, -5.4], tape: i % 4 === 1, rot: 0});
    for (let i = 0; i < 6; i++) out.push({p: [-7.4, 0, -3.8 + i * 1.25], tape: i % 3 === 2, rot: Math.PI / 2});
    for (let i = 0; i < 6; i++) out.push({p: [7.4, 0, -3.8 + i * 1.25], tape: i % 3 === 0, rot: -Math.PI / 2});
    return out;
  }, []);
  // зертханадағы ғалымдар
  const walkX = lerp(-5.5, -1.2, (Math.sin(t * 0.6) + 1) / 2);
  return (
    <group>
      <color attach="background" args={['#3a3028']} />
      <Lights sun="#fff0d6" sunPos={[4, 12, 8]} sunI={1.5} ambI={0.85} amb="#d8c8b0" hemiTop="#fff5e0" hemiBottom="#4a3a2a" shadowSize={14} />
      <pointLight position={[0, 4.2, -1]} intensity={18} color="#ffe3b0" distance={14} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 8]} receiveShadow><planeGeometry args={[16, 29]} /><meshStandardMaterial map={floor} roughness={0.7} /></mesh>
      {/* қабырғалар (кесілген диорама) */}
      <mesh position={[0, 4, -6.1]} receiveShadow><boxGeometry args={[16, 8, 0.2]} /><meshStandardMaterial color="#cdbf9f" /></mesh>
      <mesh position={[-8.1, 4, 0]} receiveShadow><boxGeometry args={[0.2, 8, 13]} /><meshStandardMaterial color="#c4b593" /></mesh>
      <mesh position={[8.1, 4, 0]} receiveShadow><boxGeometry args={[0.2, 8, 13]} /><meshStandardMaterial color="#c4b593" /></mesh>
      <mesh position={[0, 0.25, -6]}><boxGeometry args={[16, 0.5, 0.25]} /><meshStandardMaterial color="#6b5a45" /></mesh>
      {/* жоғарғы терезелер (кешкі аспан), сағат, плакат, төбе арқалықтары */}
      {[-5, -1.7, 1.7, 5].map((x) => (
        <group key={x} position={[x, 4.15, -5.98]}>
          <mesh><planeGeometry args={[2.2, 1.3]} /><meshBasicMaterial color="#f0a878" toneMapped={false} /></mesh>
          <mesh position={[0, 0.3, 0.001]}><planeGeometry args={[2.2, 0.7]} /><meshBasicMaterial color="#8a7ab8" toneMapped={false} /></mesh>
          {[-0.55, 0, 0.55].map((xx) => <mesh key={xx} position={[xx, 0, 0.01]}><boxGeometry args={[0.05, 1.3, 0.02]} /><meshStandardMaterial color="#5a5048" /></mesh>)}
          <mesh position={[0, 0, 0.01]}><boxGeometry args={[2.2, 0.05, 0.02]} /><meshStandardMaterial color="#5a5048" /></mesh>
          <mesh position={[0, -0.7, 0.05]}><boxGeometry args={[2.4, 0.08, 0.12]} /><meshStandardMaterial color="#8a7a66" /></mesh>
        </group>
      ))}
      <group position={[-7.98, 3.3, -1.2]} rotation={[0, Math.PI / 2, 0]}>
        <mesh><circleGeometry args={[0.42, 32]} /><meshStandardMaterial color="#f6f0e2" /></mesh>
        <mesh position={[0, 0, -0.01]}><circleGeometry args={[0.48, 32]} /><meshStandardMaterial color="#3a2a1e" /></mesh>
        <mesh position={[0, 0, 0.01]} rotation={[0, 0, -t * 0.5]}><boxGeometry args={[0.03, 0.34, 0.01]} /><meshBasicMaterial color="#222" /></mesh>
        <mesh position={[0, 0, 0.012]} rotation={[0, 0, -t * 3]}><boxGeometry args={[0.015, 0.7, 0.01]} /><meshBasicMaterial color="#c0392b" /></mesh>
      </group>
      <mesh position={[0, 8, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[16.4, 13]} /><meshStandardMaterial color="#b8a88a" side={2} /></mesh>
      {Array.from({length: 6}, (_, i) => <mesh key={i} position={[0, 5.15, -5 + i * 2]}><boxGeometry args={[16, 0.14, 0.2]} /><meshStandardMaterial color="#7a6a58" /></mesh>)}
      {/* ғалымдардың орындығы — кейіпкерлердің артында */}
      {/* төбедегі шамдар */}
      {[-4, 0, 4].map((x) => (
        <group key={x} position={[x, 4.6, -1]}>
          <mesh><cylinderGeometry args={[0.02, 0.02, 1.2]} /><meshBasicMaterial color="#222" /></mesh>
          <mesh position={[0, -0.6, 0]}><coneGeometry args={[0.45, 0.35, 20, 1, true]} /><meshStandardMaterial color="#2f4f3f" side={2} /></mesh>
          <Glow position={[0, -0.75, 0]} size={2.2} color="#ffe2a8" />
        </group>
      ))}
      {cabs.map((c, i) =>
        c.tape ? <TapeDrive key={i} position={c.p} t={t} speed={3 + (i % 3)} rotY={c.rot} /> : <Cabinet key={i} position={c.p} t={t} seed={i + 1} rotY={c.rot} color={i % 2 ? '#7d8a8f' : '#8b9599'} />,
      )}
      {/* басқару пульті */}
      <group position={[0, 0, -1.6]}>
        <mesh position={[0, 0.5, 0]} castShadow><boxGeometry args={[3.4, 1, 0.9]} /><meshStandardMaterial color="#8d969a" metalness={0.3} roughness={0.5} /></mesh>
        <mesh position={[0, 1.05, 0.1]} rotation={[-0.5, 0, 0]}><boxGeometry args={[3.2, 0.06, 0.7]} /><meshStandardMaterial color="#3d4448" /></mesh>
        {Array.from({length: 24}, (_, i) => (
          <mesh key={i} position={[-1.4 + (i % 12) * 0.25, 1.1 + Math.floor(i / 12) * 0.12, 0.05 + Math.floor(i / 12) * -0.18]}>
            <sphereGeometry args={[0.035, 8, 8]} />
            <meshBasicMaterial color={Math.sin(t * (2 + (i % 5)) + i) > 0 ? ['#ff5a3c', '#ffd23f', '#7cff6b'][i % 3] : '#333'} toneMapped={false} />
          </mesh>
        ))}
      </group>
      <Character t={t} seed={11} position={[0.2, 0.32, -2.55]} coat="lab" body="#f4f4f0" hat="hairM" hair="#3a2a1a" glasses="square" tie="#2f4f8f" action="type" emotion="focus" />
      <Character t={t} seed={12} position={[-3.2, 0, -3.6]} coat="lab" body="#f4f4f0" hat="bald" mustache beard build="round" skin={C.skin2} action="point" emotion="think" facing={-0.6} props="clipboard" />
      <Character t={t} seed={13} position={[3.4, 0, -3.5]} coat="dress" body="#5b7fb0" hat="bun" hair="#6a3a1a" earrings glasses="round" build="slim" action="raise" emotion="happy" facing={0.5} />
      <Character t={t} seed={14} position={[walkX, 0, -3.9]} coat="lab" body="#f4f4f0" hat="pony" hair="#1a1410" build="tall" skin={C.skin3} action="walk" props="cup" facing={Math.cos(t * 0.6) > 0 ? 0.7 : -0.7} />
      <Character t={t} seed={15} position={[-5.3, 0, -0.6]} coat="vest" body="#8a6a3a" hat="curly" hair="#2a1a10" build="short" action="write" emotion="focus" facing={0.4} props="clipboard" />
      <Character t={t} seed={16} position={[5.6, 0, -0.4]} coat="suit" body="#3a4050" hat="side" hair="#8a8a8a" glasses tie="#a03030" build="tall" action="chin" emotion="think" facing={-0.4} />
      <Desk position={[-4.5, 0, 2]} w={1.8} color="#7a5236" />
      <Desk position={[4.6, 0, 2.2]} w={1.6} color="#7a5236" />
      {/* кабельдер */}
      <Cable pts={[[-6, 0.02, -4.8], [-4, 0.03, -2], [-1.5, 0.03, -1.2]]} />
      <Cable pts={[[5.5, 0.02, -4.8], [3.5, 0.03, -2.5], [1.6, 0.03, -1.3]]} color="#3a2a1a" />
      <Cable pts={[[-2, 0.02, -5], [-1, 0.03, -3.5], [-0.5, 0.03, -2]]} color="#5a1f1f" />
      <Particles t={t} count={90} box={[14, 4.5, 6]} center={[0, 2.4, -3.5]} color="#fff1cf" size={0.05} rise={0.05} />
    </group>
  );
};

export const S1: React.FC<{t: number}> = ({t}) => {
  const inLab = t >= 4.45;
  // --- камера ---
  const town = path(
    [
      {t: 0, v: [0, 24, 24, 0, 0, -14]},
      {t: 1.7, v: [0, 13, 6, 0, 2.5, -30]},
      {t: 3.3, v: [0.2, 4.2, -21, 0, 3.6, -37]},
      {t: 4.45, v: [0, 3.25, -32.7, 0, 3.2, -40]},
    ],
    t,
    ease.sine,
  );
  const lab = path(
    [
      {t: 4.45, v: [0, 2.3, 6.2, 0, 1.6, -2]},
      {t: 5.9, v: [1.6, 1.9, 0.9, -0.6, 1.4, -4]},
      {t: 7.0, v: [0.4, 2.2, 3.2, 0, 1.4, -3]},
      {t: 8.84, v: [0, 5.4, 13, 0, 1.7, -3]},
    ],
    t,
    ease.inOut,
  );
  const v = inLab ? lab : town;
  const fov = inLab ? lerp(42, 58, prog(t, 7.0, 8.84)) : lerp(74, 48, prog(t, 0, 0.9, ease.out));
  const roll = !inLab ? Math.sin(t * 1.3) * 0.03 * (1 - prog(t, 2.5, 4)) : 0;
  // терезе арқылы ағарып өту
  const flash = clamp01(1 - Math.abs(t - 4.45) / 0.22);
  return (
    <AbsoluteFill>
      <Stage fog={inLab ? ['#1a1612', 18, 40] : ['#e8a882', 45, 160]}>
        <Rig pos={v.slice(0, 3)} look={v.slice(3)} fov={fov} roll={roll} />
        {inLab ? <Lab t={t} /> : <Town t={t} />}
        {inLab && t > 7.2 && (
          <>
            <Label3D text="АДАМ" position={[3.4, 2.5, -3.5]} width={1.8} bg="#ffffff" color="#1a1a1a" opacity={prog(t, 7.2, 7.6)} />
            <Label3D text="КОМПЬЮТЕР" position={[0, 3.4, -5.2]} width={3.2} bg={C.red} opacity={prog(t, 7.5, 7.9)} />
          </>
        )}
      </Stage>
      <AbsoluteFill style={{background: '#fff3d8', opacity: flash * 0.95}} />
    </AbsoluteFill>
  );
};
