// 6-КӨРІНІС — 2022, ChatGPT (41.24–46.24 с)
// Заманауи қала → кейіпкер телефонда сұрақ жазады → терезелер жанады → Жер шары
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {Stage} from '../three/Stage';
import {Rig, Lights} from '../three/Rig';
import {Building, ModernCar, Tree, Sky, Ground, Glow, Particles, getGlow, textTex, Bench, Birds, StreetLamp} from '../three/World';
import {Character, Hat} from '../three/Character';
import {useScreen} from '../three/Props';
import {path, rng, prog, ease, clamp01, lerp} from '../lib';
import {C, FONT} from '../theme';

const GLASS = ['#5f7fa6', '#7c95b8', '#4f6b8a', '#8aa2c0', '#6a7f9a', '#a0b4cc'];

const City: React.FC<{t: number}> = ({t}) => {
  const light = prog(t, 43.4, 44.8); // терезелер біртіндеп жанады
  const blds = useMemo(() => {
    const r = rng(2022);
    const out: {p: [number, number, number]; s: [number, number, number]; c: string; seed: number; d: number}[] = [];
    for (let gx = -5; gx <= 5; gx++)
      for (let gz = -6; gz <= 2; gz++) {
        if (Math.abs(gx) < 1 && gz > -2) continue; // алаң
        const h = 4 + r() * (Math.abs(gx) < 3 && gz < -2 ? 22 : 12);
        out.push({p: [gx * 4.2, 0, gz * 4.2], s: [3 + r() * 0.6, h, 3 + r() * 0.6], c: GLASS[Math.floor(r() * GLASS.length)], seed: Math.floor(r() * 999), d: Math.hypot(gx, gz)});
      }
    return out;
  }, []);
  const peds = useMemo(() => {
    const r = rng(9);
    const hats: Hat[] = ['hairM', 'hairF', 'cap', 'curly', 'bun', 'beanie'];
    const H2: Hat[] = ['pony', 'afro', 'buzz', 'bob', 'long', 'side', 'beanie', 'curly', 'bun', 'cap', 'pomp', 'hairM'];
    const coats = ['hoodie', 'jacket', 'sweater', 'dress', 'suit', 'coat'] as const;
    return Array.from({length: 14}, (_, i) => ({x: (r() - 0.5) * 6, z: 2.5 + r() * 4.5, hat: H2[i % 12], body: C.coats[(i * 3) % C.coats.length], seed: 600 + i, walk: i % 3 !== 0,
      coat: coats[i % 6], build: (['normal', 'slim', 'tall', 'round', 'short'] as const)[i % 5], skin: [C.skin, C.skin2, C.skin3][i % 3], hair: ['#1a1410', '#7a3a1a', '#d0a050', '#3a2a1a'][i % 4],
      glasses: i % 4 === 2, props: (i % 3 === 0 ? 'phone' : i % 5 === 1 ? 'cup' : 'none') as 'phone' | 'cup' | 'none'}));
  }, []);
  return (
    <group>
      <Sky top="#0c1a3a" mid="#3a4f8a" bottom="#f08a6a" />
      <Lights sun="#ffd0a8" sunPos={[-25, 14, -20]} sunI={1.3} ambI={0.6} amb="#8090c8" shadowSize={30} />
      <Ground color="#4a4f5a" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 5]} receiveShadow><planeGeometry args={[9, 12]} /><meshStandardMaterial color="#b6b0a6" /></mesh>
      {blds.map((b, i) => {
        // орталықтан сыртқа қарай толқынмен жанады
        const on = clamp01(light * 14 - b.d * 1.2);
        return <Building key={i} position={b.p} size={b.s} base={b.c} seed={b.seed} litRatio={0.25 + on * 0.6} lit="#ffe6a6" win="#1d2b44" glow={0.4 + on * 1.4} glass roof="#3a404c" />;
      })}
      {/* кофехана */}
      <group position={[-3.2, 0, 4.2]}>
        <mesh position={[0, 0.02, 0]}><boxGeometry args={[3, 0.04, 2]} /><meshStandardMaterial color="#8a5a3c" /></mesh>
        <mesh position={[0, 2.2, -0.8]}><boxGeometry args={[3.2, 0.1, 1.6]} /><meshStandardMaterial color="#d64545" /></mesh>
        <mesh position={[0, 2.6, -1.0]}><planeGeometry args={[2.4, 0.5]} /><meshBasicMaterial map={textTex('КОФЕ', {bg: '#2a1a12', color: '#ffd98a', size: 140})} toneMapped={false} /></mesh>
        {[-0.8, 0.8].map((x) => (
          <mesh key={x} position={[x, 0.72, 0.2]} castShadow><cylinderGeometry args={[0.4, 0.4, 0.05, 20]} /><meshStandardMaterial color="#f2f2f2" /></mesh>
        ))}
      </group>
      {/* көліктер */}
      {[0, 1, 2, 3].map((i) => {
        const x = ((i * 7 + t * (5 + i)) % 40) - 20;
        return <ModernCar key={i} position={[x, 0, 8.6 + (i % 2) * 1.4]} color={['#e94b4b', '#f2f2f2', '#2b67c9', '#1a1a1a'][i]} rotY={0} />;
      })}
      {peds.map((p, i) => (
        <Character key={i} t={t} seed={p.seed} position={[p.walk ? ((p.x + t * 0.7 * (i % 2 ? 1 : -1) + 30) % 12) - 6 : p.x, 0.04, p.z]} hat={p.hat} body={p.body} coat={p.coat} build={p.build} skin={p.skin} hair={p.hair} glasses={p.glasses} props={p.props}
          action={p.walk ? 'walk' : 'hold'} emotion={light > 0.3 ? 'happy' : 'neutral'} facing={p.walk ? (i % 2 ? 0.6 : -0.6) : 0} />
      ))}
      {[-3.8, 3.8].map((x) => [2.5, 6.5].map((z) => <Tree key={`${x}${z}`} position={[x, 0, z]} t={t} seed={x + z} scale={0.9} color="#4f9a4a" />))}
      {[[-4.3, 4.5], [4.3, 4.5]].map(([x, z], i) => <Bench key={i} position={[x, 0.02, z]} rotY={x < 0 ? Math.PI / 2 : -Math.PI / 2} />)}
      {[-4.5, 4.5].map((x) => [1, 8].map((z) => <StreetLamp key={`${x}${z}`} position={[x, 0, z]} on={0.6 + light * 0.4} />))}
      <Birds t={t} center={[0, 14, -4]} n={8} />
      {/* ноутбукпен отырған адамдар (кофехана) */}
      <Character t={t} seed={651} position={[-4.0, 0.04, 4.6]} coat="sweater" body="#d08a3a" hat="long" hair="#2a1a10" earrings sitting action="type" emotion={light > 0.3 ? 'happy' : 'focus'} facing={0.4} />
      <mesh position={[-3.7, 0.78, 4.75]} rotation={[-0.3, 0.4, 0]}><boxGeometry args={[0.4, 0.26, 0.02]} /><meshStandardMaterial color="#c0c4cc" metalness={0.6} /></mesh>
      <Particles t={t} count={150} box={[30, 20, 30]} center={[0, 8, -6]} color="#ffe6b8" size={0.12} rise={0.2} />
    </group>
  );
};

// Ноутбук/телефон экраны — чат интерфейсі
const Q = 'Жасанды интеллект деген не?';
const A = 'Бұл — адам сияқты ойлап, үйреніп, шешім қабылдай алатын компьютерлік жүйе…';
const Phone: React.FC<{t: number}> = ({t}) => {
  const tex = useScreen(360, 640, (g, W, H) => {
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#10a37f';
    g.fillRect(0, 0, W, 70);
    g.fillStyle = '#fff';
    g.font = '800 30px Montserrat';
    g.fillText('ChatGPT', 24, 46);
    const q = Q.slice(0, Math.floor(clamp01((t - 41.6) / 1.2) * Q.length));
    g.font = '700 22px Montserrat';
    // сұрақ (оң жақта)
    if (q) {
      g.fillStyle = '#e9eef6';
      (g as any).roundRect && (g.beginPath(), (g as any).roundRect(70, 100, 270, 80, 20), g.fill());
      g.fillStyle = '#111';
      wrap(g, q, 86, 132, 240, 26);
    }
    const a = A.slice(0, Math.floor(clamp01((t - 42.9) / 1.5) * A.length));
    if (a) {
      g.fillStyle = '#111';
      wrap(g, a, 24, 230, 310, 28);
    }
  }, [t]);
  return (
    <group>
      <mesh position={[0, 0, -0.005]}><planeGeometry args={[0.39, 0.7]} /><meshBasicMaterial color="#111" /></mesh>
      <mesh><planeGeometry args={[0.36, 0.64]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
    </group>
  );
};
const wrap = (g: CanvasRenderingContext2D, s: string, x: number, y: number, w: number, lh: number) => {
  let line = '';
  s.split(' ').forEach((word) => {
    if (g.measureText(line + word).width > w) { g.fillText(line, x, y); y += lh; line = ''; }
    line += word + ' ';
  });
  g.fillText(line, x, y);
};

// Жер шары: ендік/бойлық торы + нақты қалалар арасындағы цифрлық байланыстар
const CITIES: [number, number][] = [
  [43.24, 76.9], [51.17, 71.45], [40.71, -74.0], [51.5, -0.12], [35.68, 139.7], [-33.86, 151.2], [-23.55, -46.6], [30.04, 31.24], [28.6, 77.2], [55.75, 37.6], [37.77, -122.4], [1.35, 103.8], [6.52, 3.37], [48.85, 2.35],
];
const ll = (lat: number, lon: number, r = 1) => {
  const p = (lat * Math.PI) / 180, l = (lon * Math.PI) / 180;
  return new THREE.Vector3(r * Math.cos(p) * Math.sin(l), r * Math.sin(p), r * Math.cos(p) * Math.cos(l));
};
const Globe: React.FC<{t: number; a: number}> = ({t, a}) => {
  const arcs = useMemo(() => {
    const out: THREE.Vector3[][] = [];
    for (let i = 1; i < CITIES.length; i++) {
      const A = ll(...CITIES[0], 1.6), B = ll(...CITIES[i], 1.6);
      const mid = A.clone().add(B).normalize().multiplyScalar(1.6 + A.distanceTo(B) * 0.35);
      out.push(new THREE.QuadraticBezierCurve3(A, mid, B).getPoints(40));
    }
    // кейбір қалалар бір-бірімен
    [[2, 3], [3, 13], [4, 5], [6, 2], [8, 11], [7, 12], [10, 4]].forEach(([i, j]) => {
      const A = ll(...CITIES[i], 1.6), B = ll(...CITIES[j], 1.6);
      const mid = A.clone().add(B).normalize().multiplyScalar(1.6 + A.distanceTo(B) * 0.35);
      out.push(new THREE.QuadraticBezierCurve3(A, mid, B).getPoints(40));
    });
    return out;
  }, []);
  const k = prog(t, 44.7, 45.9, ease.out);
  return (
    <group scale={a} rotation={[0.35, -1.35 + t * 0.25, 0]}>
      <mesh><sphereGeometry args={[1.58, 48, 32]} /><meshStandardMaterial color="#0b2d6b" emissive="#0a2a6a" emissiveIntensity={0.6} roughness={0.4} /></mesh>
      <mesh><sphereGeometry args={[1.6, 36, 18]} /><meshBasicMaterial color="#4fa8ff" wireframe transparent opacity={0.25} /></mesh>
      <sprite scale={[5.2, 5.2, 1]}><spriteMaterial map={getGlow()} color="#3d8bff" transparent opacity={0.45} blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>
      {CITIES.map((c, i) => (
        <group key={i} position={ll(...c, 1.61)}>
          <mesh><sphereGeometry args={[i === 0 ? 0.05 : 0.035, 10, 10]} /><meshBasicMaterial color={i === 0 ? '#ffd21f' : '#ffffff'} toneMapped={false} /></mesh>
          <sprite scale={[0.3, 0.3, 1]}><spriteMaterial map={getGlow()} color={i === 0 ? '#ffd21f' : '#8fd0ff'} transparent blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>
        </group>
      ))}
      {arcs.map((pts, i) => {
        const n = Math.max(2, Math.floor(pts.length * clamp01(k * 1.6 - i * 0.04)));
        const geo = new THREE.BufferGeometry().setFromPoints(pts.slice(0, n));
        return (
          <line key={i}>
            <primitive object={geo} attach="geometry" />
            <lineBasicMaterial color={i < CITIES.length - 1 ? '#ffd21f' : '#7fd0ff'} transparent opacity={0.9} toneMapped={false} />
          </line>
        );
      })}
    </group>
  );
};

export const S6: React.FC<{t: number}> = ({t}) => {
  const globeA = ease.back(prog(t, 44.7, 45.3, (x) => x));
  const space = t >= 44.6;
  const v = space
    ? path([{t: 44.6, v: [0, 0.4, 9, 0, 0, 0]}, {t: 46.3, v: [0, 0.2, 6.2, 0, 0, 0]}], t, ease.out)
    : path(
        [
          {t: 41.24, v: [-1.5, 1.6, 9.5, -0.8, 1.3, 4.5]},
          {t: 42.4, v: [-0.4, 1.75, 7.9, -0.3, 1.35, 4.9]},
          {t: 43.4, v: [-0.2, 1.8, 7.5, -0.2, 1.4, 4.9]},
          {t: 44.6, v: [0, 26, 34, 0, 4, -6]},
        ],
        t,
        ease.inOut,
      );
  // кейіпкер телефонды ұстап тұр
  return (
    <AbsoluteFill>
      <Stage fog={space ? undefined : ['#e88f74', 30, 110]} bg="#020614">
        <Rig pos={v.slice(0, 3)} look={v.slice(3)} fov={space ? 40 : 48} />
        {!space ? (
          <>
            <City t={t} />
            <Character t={t} seed={77} position={[-0.3, 0.04, 4.9]} coat="jacket" body="#2b67c9" hat="curly" hair="#2a1a10" skin={C.skin3} glasses="round" action="hold" emotion={t > 43.2 ? 'surprised' : 'focus'} look={0} scale={1.0} />
            <group position={[-0.3, 0.92, 5.25]} rotation={[-0.25, 0, 0]} scale={0.62}>
              <Phone t={t} />
            </group>
            <Glow position={[-0.3, 1.02, 5.3]} size={0.8} color="#bfe8ff" opacity={0.5} />
          </>
        ) : (
          <>
            <color attach="background" args={['#020614']} />
            <ambientLight intensity={0.6} />
            <directionalLight position={[4, 3, 5]} intensity={1.4} />
            <Particles t={t} count={400} box={[30, 30, 20]} center={[0, 0, -8]} color="#ffffff" size={0.05} rise={0} />
            <Globe t={t} a={globeA} />
          </>
        )}
      </Stage>
      {/* қаладан ғарышқа өту: жарық */}
      <AbsoluteFill style={{background: '#cfe4ff', opacity: clamp01(1 - Math.abs(t - 44.6) / 0.18) * 0.4}} />
      {/* телефон экранының үлкейтілген нұсқасы — оқуға ыңғайлы (safe zone) */}
      <ChatCard t={t} />
    </AbsoluteFill>
  );
};

const ChatCard: React.FC<{t: number}> = ({t}) => {
  const a = prog(t, 41.7, 42.1, ease.back) * (1 - prog(t, 44.2, 44.5));
  if (a <= 0) return null;
  const q = Q.slice(0, Math.floor(clamp01((t - 41.8) / 1.0) * Q.length));
  const ans = A.slice(0, Math.floor(clamp01((t - 42.9) / 1.4) * A.length));
  return (
    <div style={{position: 'absolute', left: 110, top: 560, width: 760, transform: `scale(${a})`, transformOrigin: '50% 100%', fontFamily: FONT}}>
      <div style={{background: 'rgba(255,255,255,0.96)', borderRadius: 34, padding: '26px 30px', boxShadow: '0 20px 50px rgba(0,0,0,0.35)'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18}}>
          <div style={{width: 46, height: 46, borderRadius: 23, background: '#10a37f', color: '#fff', fontWeight: 900, fontSize: 24, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>AI</div>
          <div style={{fontWeight: 900, fontSize: 34, color: '#111'}}>ChatGPT</div>
        </div>
        <div style={{display: 'flex', justifyContent: 'flex-end'}}>
          <div style={{background: '#e9eef6', borderRadius: 24, padding: '14px 22px', fontWeight: 700, fontSize: 32, color: '#111', minHeight: 40}}>{q}<span style={{opacity: t < 42.8 && Math.floor(t * 3) % 2 ? 1 : 0}}>|</span></div>
        </div>
        {ans && <div style={{marginTop: 18, fontWeight: 600, fontSize: 30, color: '#222', lineHeight: 1.35}}>{ans}</div>}
      </div>
    </div>
  );
};
void lerp;
