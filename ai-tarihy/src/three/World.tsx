// Қоршаған орта: көлемді ғимараттар (терезелері жанатын), көліктер, ағаштар,
// шамдар, бұлттар, бөлшектер. Барлығы seed арқылы детерминирленген.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {rng, hash} from '../lib';

// ---------- фасад текстурасы (кірпіш/сылақ, терезе жақтаулары, перделер, ішкі жарық) ----------
const texCache = new Map<string, {map: THREE.Texture; emi: THREE.Texture}>();
const shade = (hex: string, k: number) => '#' + new THREE.Color(hex).lerp(new THREE.Color(k > 0 ? '#ffffff' : '#000000'), Math.abs(k)).getHexString();
export const facadeTex = (
  key: string, o: {base: string; win: string; lit: string; cols: number; rows: number; seed: number; litRatio: number; glass?: boolean; brick?: boolean; shop?: boolean},
) => {
  if (texCache.has(key)) return texCache.get(key)!;
  const S = 512, H2 = 1024;
  const r = rng(o.seed);
  const cw = S / o.cols, ch = H2 / o.rows;
  const wins: {x: number; y: number; w: number; h: number; lit: boolean; cur: number; sil: number}[] = [];
  for (let y = 0; y < o.rows; y++)
    for (let x = 0; x < o.cols; x++) {
      const shopRow = o.shop && y === o.rows - 1;
      const w = o.glass ? cw * 0.86 : cw * 0.5, h = o.glass ? ch * 0.8 : ch * (shopRow ? 0.62 : 0.56);
      wins.push({x: x * cw + (cw - w) / 2, y: y * ch + (o.glass ? ch * 0.1 : ch * 0.2), w, h, lit: r() < o.litRatio, cur: r(), sil: r()});
    }
  const mk = (emissive: boolean) => {
    const c = document.createElement('canvas');
    c.width = S; c.height = H2;
    const g = c.getContext('2d')!;
    if (emissive) { g.fillStyle = '#000'; g.fillRect(0, 0, S, H2); }
    else {
      g.fillStyle = o.base; g.fillRect(0, 0, S, H2);
      const rr = rng(o.seed + 7);
      if (o.brick) {
        for (let y = 0; y < H2; y += 12)
          for (let x = (y / 12) % 2 ? -14 : 0; x < S; x += 28) {
            g.fillStyle = shade(o.base, (rr() - 0.5) * 0.22);
            g.fillRect(x + 1, y + 1, 26, 10);
          }
      } else if (!o.glass) {
        for (let i = 0; i < 2200; i++) { g.fillStyle = shade(o.base, (rr() - 0.5) * 0.16); g.fillRect(rr() * S, rr() * H2, 3, 3); }
      }
      // қабат белдеулері мен пилястрлар
      g.fillStyle = shade(o.base, o.glass ? 0.25 : -0.18);
      for (let y = 1; y < o.rows; y++) g.fillRect(0, y * ch - (o.glass ? 2 : 5), S, o.glass ? 4 : 7);
      if (o.glass) for (let x = 0; x <= o.cols; x++) g.fillRect(x * cw - 2, 0, 4, H2);
      // ағу/кір іздері
      const grd = g.createLinearGradient(0, 0, 0, H2);
      grd.addColorStop(0, 'rgba(255,255,255,0.06)'); grd.addColorStop(1, 'rgba(0,0,0,0.16)');
      g.fillStyle = grd; g.fillRect(0, 0, S, H2);
    }
    wins.forEach((wn) => {
      const {x, y, w, h, lit} = wn;
      if (!emissive) {
        if (!o.glass) {
          g.fillStyle = shade(o.base, 0.35); g.fillRect(x - 5, y - 5, w + 10, h + 10); // жақтау
          g.fillStyle = shade(o.base, -0.35); g.fillRect(x - 7, y + h + 4, w + 14, 7); // терезе алды
        }
        const gr = g.createLinearGradient(x, y, x + w, y + h);
        if (lit) { gr.addColorStop(0, o.lit); gr.addColorStop(1, shade(o.lit, -0.25)); }
        else { gr.addColorStop(0, shade(o.win, 0.25)); gr.addColorStop(1, o.win); }
        g.fillStyle = gr; g.fillRect(x, y, w, h);
        if (!lit && !o.glass) { g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.moveTo(x, y + h * 0.6); g.lineTo(x + w * 0.5, y); g.lineTo(x + w * 0.7, y); g.lineTo(x, y + h * 0.9); g.fill(); }
      } else if (lit) {
        const gr = g.createRadialGradient(x + w / 2, y + h / 2, 2, x + w / 2, y + h / 2, w);
        gr.addColorStop(0, o.lit); gr.addColorStop(1, shade(o.lit, -0.45));
        g.fillStyle = gr; g.fillRect(x, y, w, h);
      }
      if (lit) {
        // перде және ішіндегі адам/гүл силуэті
        if (wn.cur > 0.45) { g.fillStyle = emissive ? 'rgba(0,0,0,0.55)' : shade(o.lit, -0.35); g.fillRect(x, y, w * 0.22, h); g.fillRect(x + w * 0.78, y, w * 0.22, h); }
        if (wn.sil > 0.78) { g.fillStyle = 'rgba(20,10,10,0.75)'; g.beginPath(); g.arc(x + w * 0.5, y + h * 0.48, w * 0.13, 0, 7); g.fill(); g.fillRect(x + w * 0.33, y + h * 0.6, w * 0.34, h * 0.4); }
        else if (wn.sil > 0.62) { g.fillStyle = 'rgba(20,40,20,0.8)'; g.beginPath(); g.arc(x + w * 0.25, y + h * 0.82, w * 0.12, 0, 7); g.fill(); }
      }
      if (!o.glass && !emissive) { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x + w / 2 - 1.5, y, 3, h); g.fillRect(x, y + h * 0.45, w, 3); }
    });
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  const v = {map: mk(false), emi: mk(true)};
  texCache.set(key, v);
  return v;
};

export type BuildingProps = {
  position: [number, number, number];
  size: [number, number, number];
  base?: string; win?: string; lit?: string; seed?: number; litRatio?: number;
  roof?: string; floors?: number; cols?: number; glow?: number; glass?: boolean; sign?: string; brick?: boolean;
  awning?: string; details?: boolean; rotY?: number;
};
export const Building: React.FC<BuildingProps> = ({
  position, size, base = '#c9b79c', win = '#3b4252', lit = '#ffd98a', seed = 1, litRatio = 0.4, roof = '#6b5d52',
  floors, cols, glow = 1, glass = false, brick, awning, details = true, rotY = 0,
}) => {
  const [w, h, d] = size;
  const rows = floors ?? Math.max(2, Math.round(h / 0.9));
  const cl = cols ?? Math.max(2, Math.round(w / 0.7));
  const isBrick = brick ?? (!glass && hash(seed) > 0.45);
  const tex = useMemo(
    () => facadeTex(`${base}${win}${lit}${seed}${rows}${cl}${litRatio}${glass}${isBrick}${!!awning}`, {base, win, lit, cols: cl, rows, seed, litRatio, glass, brick: isBrick, shop: !!awning}),
    [base, win, lit, seed, rows, cl, litRatio, glass, isBrick, awning],
  );
  const mat = useMemo(
    () => new THREE.MeshStandardMaterial({map: tex.map, emissiveMap: tex.emi, emissive: new THREE.Color('#ffffff'), emissiveIntensity: glow, roughness: glass ? 0.25 : 0.9, metalness: glass ? 0.35 : 0}),
    [tex, glow, glass],
  );
  const roofMat = useMemo(() => new THREE.MeshStandardMaterial({color: roof, roughness: 0.9}), [roof]);
  const trim = useMemo(() => new THREE.MeshStandardMaterial({color: shade(base, glass ? 0.3 : -0.25), roughness: 0.8}), [base, glass]);
  const hr = hash(seed + 3);
  const fh = h / rows;
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, h / 2, 0]} material={[mat, mat, roofMat, roofMat, mat, mat]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
      </mesh>
      {/* цоколь */}
      <mesh position={[0, 0.15, 0]} material={trim} receiveShadow><boxGeometry args={[w + 0.06, 0.3, d + 0.06]} /></mesh>
      {/* карниз */}
      <mesh position={[0, h + 0.07, 0]} material={trim} castShadow><boxGeometry args={[w + 0.22, 0.14, d + 0.22]} /></mesh>
      {details && !glass && rows > 2 && <mesh position={[0, fh * (rows - 1), 0]} material={trim} castShadow><boxGeometry args={[w + 0.1, 0.07, d + 0.1]} /></mesh>}
      {details && !glass && [-1, 1].map((s) => <mesh key={s} position={[s * (w / 2 - 0.05), h / 2, d / 2 + 0.02]} material={trim}><boxGeometry args={[0.12, h, 0.05]} /></mesh>)}
      {/* төбедегі заттар */}
      {details && (
        <group position={[0, h + 0.14, 0]}>
          {hr > 0.55 && (
            <group position={[w * 0.22, 0, -d * 0.15]}>
              <mesh position={[0, 0.55, 0]} castShadow><cylinderGeometry args={[0.32, 0.32, 0.6, 14]} /><meshStandardMaterial color="#7a5a3a" roughness={0.9} /></mesh>
              <mesh position={[0, 0.95, 0]} castShadow><coneGeometry args={[0.36, 0.25, 14]} /><meshStandardMaterial color="#4a3a2a" /></mesh>
              {[-1, 1].map((sx) => [-1, 1].map((sz) => <mesh key={`${sx}${sz}`} position={[sx * 0.2, 0.12, sz * 0.2]}><boxGeometry args={[0.04, 0.25, 0.04]} /><meshStandardMaterial color="#333" /></mesh>))}
            </group>
          )}
          {hr < 0.7 && <mesh position={[-w * 0.3, 0.3, d * 0.2]} castShadow><boxGeometry args={[0.25, 0.6, 0.25]} /><meshStandardMaterial color={shade(base, -0.3)} /></mesh>}
          {hr > 0.3 && <mesh position={[-w * 0.1, 0.5, -d * 0.3]}><cylinderGeometry args={[0.015, 0.015, 1, 4]} /><meshStandardMaterial color="#222" /></mesh>}
          {glass && <mesh position={[0, 0.2, 0]} castShadow><boxGeometry args={[w * 0.5, 0.4, d * 0.4]} /><meshStandardMaterial color="#8a93a0" /></mesh>}
        </group>
      )}
      {/* дүкен шатыры */}
      {awning && (
        <group position={[0, fh * 0.92, d / 2 + 0.3]}>
          <mesh rotation={[0.45, 0, 0]} castShadow><boxGeometry args={[w * 0.86, 0.04, 0.7]} /><meshStandardMaterial color={awning} roughness={0.8} /></mesh>
          {Array.from({length: Math.round(w * 2)}, (_, i) => (
            <mesh key={i} position={[-w * 0.43 + (i + 0.5) * (w * 0.86 / Math.round(w * 2)), 0.003, 0.0]} rotation={[0.45, 0, 0]}><boxGeometry args={[w * 0.86 / Math.round(w * 2) / 2, 0.045, 0.7]} /><meshStandardMaterial color="#f4efe4" /></mesh>
          ))}
        </group>
      )}
    </group>
  );
};

// ---------- 1950 жж. көлік (хром бамперлер, «қанаттар», ақ жиекті дөңгелектер) ----------
const chromeM = new THREE.MeshStandardMaterial({color: '#e6e9ee', metalness: 0.9, roughness: 0.18});
const tireM = new THREE.MeshStandardMaterial({color: '#151515', roughness: 0.9});
const wallM = new THREE.MeshStandardMaterial({color: '#f2f2f2', roughness: 0.6});
const glassM = new THREE.MeshStandardMaterial({color: '#9fc6dd', roughness: 0.05, metalness: 0.5, transparent: true, opacity: 0.85});
const Wheel: React.FC<{p: [number, number, number]; spin: number; white?: boolean}> = ({p, spin, white = true}) => (
  <group position={p} rotation={[Math.PI / 2, spin, 0]}>
    <mesh material={tireM}><cylinderGeometry args={[0.22, 0.22, 0.16, 20]} /></mesh>
    {white && <mesh material={wallM} position={[0, 0.082, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.1, 0.17, 20]} /></mesh>}
    <mesh material={chromeM} position={[0, 0.085, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.09, 16]} /></mesh>
  </group>
);
export const RetroCar: React.FC<{position: [number, number, number]; color: string; rotY?: number; t?: number; lights?: boolean; two?: string}> = ({
  position, color, rotY = 0, t = 0, lights = true, two = '#f4efe4',
}) => {
  const body = useMemo(() => new THREE.MeshStandardMaterial({color, roughness: 0.28, metalness: 0.25}), [color]);
  const roofM = useMemo(() => new THREE.MeshStandardMaterial({color: two, roughness: 0.3}), [two]);
  const spin = t * 8;
  return (
    <group position={position} rotation={[0, rotY, 0]} scale={0.55}>
      <mesh position={[0, 0.42, 0]} material={body} castShadow><boxGeometry args={[2.4, 0.4, 1.0]} /></mesh>
      <mesh position={[0.75, 0.58, 0]} material={body} castShadow scale={[1, 0.35, 1]}><sphereGeometry args={[0.52, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <mesh position={[-0.75, 0.62, 0]} material={body} castShadow><boxGeometry args={[0.9, 0.08, 1.0]} /></mesh>
      {/* артқы «қанаттар» */}
      {[-0.45, 0.45].map((z) => <mesh key={z} position={[-1.05, 0.7, z]} material={body} rotation={[0, 0, 0.35]}><boxGeometry args={[0.4, 0.06, 0.06]} /></mesh>)}
      {/* кабина */}
      <mesh position={[-0.15, 0.82, 0]} material={roofM} castShadow><boxGeometry args={[1.0, 0.36, 0.9]} /></mesh>
      <mesh position={[-0.15, 0.82, 0]} material={glassM}><boxGeometry args={[0.9, 0.28, 0.92]} /></mesh>
      <mesh position={[-0.15, 1.01, 0]} material={roofM}><boxGeometry args={[1.05, 0.05, 0.95]} /></mesh>
      {/* хром */}
      <mesh position={[1.22, 0.32, 0]} material={chromeM}><boxGeometry args={[0.08, 0.14, 1.04]} /></mesh>
      <mesh position={[-1.22, 0.32, 0]} material={chromeM}><boxGeometry args={[0.08, 0.14, 1.04]} /></mesh>
      <mesh position={[1.205, 0.47, 0]} material={chromeM}><boxGeometry args={[0.02, 0.12, 0.5]} /></mesh>
      <mesh position={[0, 0.45, 0.505]} material={chromeM}><boxGeometry args={[2.2, 0.025, 0.01]} /></mesh>
      <mesh position={[0, 0.45, -0.505]} material={chromeM}><boxGeometry args={[2.2, 0.025, 0.01]} /></mesh>
      <Wheel p={[0.75, 0.22, 0.46]} spin={spin} /><Wheel p={[-0.75, 0.22, 0.46]} spin={spin} />
      <Wheel p={[0.75, 0.22, -0.46]} spin={spin} /><Wheel p={[-0.75, 0.22, -0.46]} spin={spin} />
      {lights && [-0.32, 0.32].map((z) => (
        <group key={z}>
          <mesh position={[1.2, 0.5, z]}><sphereGeometry args={[0.08, 10, 10]} /><meshBasicMaterial color="#fff6d0" toneMapped={false} /></mesh>
          <Glow position={[1.35, 0.5, z]} size={0.9} color="#ffe9a8" opacity={0.6} />
          <mesh position={[-1.23, 0.48, z * 1.2]}><boxGeometry args={[0.03, 0.1, 0.12]} /><meshBasicMaterial color="#ff3030" toneMapped={false} /></mesh>
        </group>
      ))}
    </group>
  );
};

export const ModernCar: React.FC<{position: [number, number, number]; color: string; rotY?: number; t?: number}> = ({position, color, rotY = 0, t = 0}) => {
  const body = useMemo(() => new THREE.MeshStandardMaterial({color, roughness: 0.2, metalness: 0.5}), [color]);
  return (
    <group position={position} rotation={[0, rotY, 0]} scale={0.55}>
      <mesh position={[0, 0.4, 0]} material={body} castShadow><boxGeometry args={[2.3, 0.38, 1.02]} /></mesh>
      <mesh position={[-0.1, 0.72, 0]} castShadow material={body} scale={[1, 0.6, 0.95]}><sphereGeometry args={[0.7, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <mesh position={[-0.1, 0.74, 0]} scale={[1.01, 0.55, 0.97]}><sphereGeometry args={[0.7, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#1a2433" roughness={0.05} metalness={0.8} /></mesh>
      <Wheel p={[0.75, 0.21, 0.48]} spin={t * 9} white={false} /><Wheel p={[-0.75, 0.21, 0.48]} spin={t * 9} white={false} />
      <Wheel p={[0.75, 0.21, -0.48]} spin={t * 9} white={false} /><Wheel p={[-0.75, 0.21, -0.48]} spin={t * 9} white={false} />
      {[-0.34, 0.34].map((z) => (
        <group key={z}>
          <mesh position={[1.16, 0.46, z]}><boxGeometry args={[0.02, 0.05, 0.26]} /><meshBasicMaterial color="#e8f6ff" toneMapped={false} /></mesh>
          <mesh position={[-1.16, 0.46, z]}><boxGeometry args={[0.02, 0.05, 0.3]} /><meshBasicMaterial color="#ff2a2a" toneMapped={false} /></mesh>
        </group>
      ))}
    </group>
  );
};

// ---------- ағаш: бірнеше жапырақ шоғыры, түс айырмасы, тербеледі ----------
export const Tree: React.FC<{position: [number, number, number]; t: number; seed?: number; scale?: number; color?: string; kind?: 'round' | 'cone'}> = ({
  position, t, seed = 1, scale = 1, color = '#3f7a4a', kind = 'round',
}) => {
  const s = Math.sin(t * 1.3 + seed * 3.1) * 0.045 + Math.sin(t * 2.7 + seed) * 0.015;
  const blobs = useMemo(() => {
    const r = rng(seed * 13 + 5);
    return Array.from({length: 6}, () => [(r() - 0.5) * 0.8, 0.2 + r() * 0.7, (r() - 0.5) * 0.8, 0.3 + r() * 0.25, r()]);
  }, [seed]);
  const c1 = useMemo(() => new THREE.Color(color), [color]);
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.5, 0]} castShadow><cylinderGeometry args={[0.06, 0.11, 1.0, 8]} /><meshStandardMaterial color="#5b3a26" roughness={1} /></mesh>
      <mesh position={[0.12, 0.85, 0]} rotation={[0, 0, -0.7]}><cylinderGeometry args={[0.025, 0.04, 0.4, 6]} /><meshStandardMaterial color="#5b3a26" /></mesh>
      <group position={[0, 0.95, 0]} rotation={[s, 0, s * 0.7]}>
        {kind === 'round' ? (
          blobs.map(([x, y, z, rr, k], i) => (
            <mesh key={i} position={[x, y, z]} castShadow receiveShadow>
              <icosahedronGeometry args={[rr, 1]} />
              <meshStandardMaterial color={c1.clone().offsetHSL(0, 0, (k - 0.5) * 0.12)} flatShading roughness={0.9} />
            </mesh>
          ))
        ) : (
          [0, 1, 2].map((i) => (
            <mesh key={i} position={[0, 0.25 + i * 0.4, 0]} castShadow><coneGeometry args={[0.62 - i * 0.15, 0.7, 8]} /><meshStandardMaterial color={c1.clone().offsetHSL(0, 0, i * 0.04)} flatShading /></mesh>
          ))
        )}
      </group>
    </group>
  );
};

// ---------- көше: асфальт, жиектас, жаяу жол сызығы, люк ----------
let asphalt: THREE.Texture | null = null;
const asphaltTex = () => {
  if (asphalt) return asphalt;
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d')!; const r = rng(77);
  g.fillStyle = '#5a5a62'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4000; i++) { const v = 75 + r() * 35; g.fillStyle = `rgb(${v},${v},${v + 8})`; g.fillRect(r() * 256, r() * 256, 2, 2); }
  for (let i = 0; i < 6; i++) { g.strokeStyle = 'rgba(20,20,25,0.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(r() * 256, r() * 256); g.lineTo(r() * 256, r() * 256); g.stroke(); }
  asphalt = new THREE.CanvasTexture(c); asphalt.wrapS = asphalt.wrapT = THREE.RepeatWrapping; asphalt.repeat.set(2, 24); asphalt.colorSpace = THREE.SRGBColorSpace;
  return asphalt;
};
let tiles: THREE.Texture | null = null;
const tileTex = () => {
  if (tiles) return tiles;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d')!; const r = rng(5);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const v = 175 + r() * 20; g.fillStyle = `rgb(${v},${v - 8},${v - 18})`; g.fillRect(x * 32 + 1, y * 32 + 1, 30, 30); }
  tiles = new THREE.CanvasTexture(c); tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(2, 40); tiles.colorSpace = THREE.SRGBColorSpace;
  return tiles;
};
export const Street: React.FC<{len?: number; z?: number; width?: number; walk?: number; line?: string}> = ({len = 80, z = -10, width = 6, walk = 2, line = '#e9d9a0'}) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, z]} receiveShadow><planeGeometry args={[width, len]} /><meshStandardMaterial map={asphaltTex()} roughness={0.95} /></mesh>
    {[-1, 1].map((sd) => (
      <group key={sd}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[sd * (width / 2 + walk / 2), 0.09, z]} receiveShadow><planeGeometry args={[walk, len]} /><meshStandardMaterial map={tileTex()} roughness={0.9} /></mesh>
        <mesh position={[sd * (width / 2 + 0.05), 0.045, z]} receiveShadow castShadow><boxGeometry args={[0.12, 0.09, len]} /><meshStandardMaterial color="#9a958c" /></mesh>
      </group>
    ))}
    {Array.from({length: Math.floor(len / 3)}, (_, i) => (
      <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, z + len / 2 - i * 3 - 1]}><planeGeometry args={[0.12, 1.4]} /><meshStandardMaterial color={line} roughness={0.7} /></mesh>
    ))}
    {Array.from({length: 7}, (_, i) => (
      <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-width / 2 + 0.6 + i * ((width - 1.2) / 6), 0.021, z + len / 2 - 8]}><planeGeometry args={[0.45, 1.8]} /><meshStandardMaterial color="#ece6d6" /></mesh>
    ))}
  </group>
);

export const Bench: React.FC<{position: [number, number, number]; rotY?: number}> = ({position, rotY = 0}) => (
  <group position={position} rotation={[0, rotY, 0]}>
    {[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.42 + (i === 2 ? 0.25 : 0), -0.1 + i * 0.12 - (i === 2 ? 0.25 : 0)]} castShadow><boxGeometry args={[1.2, 0.04, 0.1]} /><meshStandardMaterial color="#8a5a3c" /></mesh>)}
    {[-0.5, 0.5].map((x) => <mesh key={x} position={[x, 0.22, 0]}><boxGeometry args={[0.05, 0.44, 0.35]} /><meshStandardMaterial color="#2a2a2e" metalness={0.5} /></mesh>)}
  </group>
);
export const Hydrant: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    <mesh position={[0, 0.25, 0]} castShadow><cylinderGeometry args={[0.1, 0.12, 0.5, 12]} /><meshStandardMaterial color="#d7263d" roughness={0.4} /></mesh>
    <mesh position={[0, 0.52, 0]}><sphereGeometry args={[0.1, 12, 8]} /><meshStandardMaterial color="#d7263d" /></mesh>
  </group>
);
// құстар тобы
export const Birds: React.FC<{t: number; center?: [number, number, number]; n?: number}> = ({t, center = [0, 12, -10], n = 7}) => (
  <group>
    {Array.from({length: n}, (_, i) => {
      const x = center[0] + ((t * 2.2 + i * 1.3) % 40) - 20, y = center[1] + Math.sin(i * 2.1) * 1.2 + Math.sin(t * 2 + i) * 0.2, z = center[2] + Math.cos(i * 1.7) * 3;
      const f = Math.sin(t * 14 + i) * 0.6;
      return (
        <group key={i} position={[x, y, z]}>
          {[-1, 1].map((s) => <mesh key={s} position={[0, 0, s * 0.12]} rotation={[s * f, 0, 0]}><boxGeometry args={[0.08, 0.01, 0.25]} /><meshBasicMaterial color="#2a2030" /></mesh>)}
        </group>
      );
    })}
  </group>
);

// ---------- жарқыл текстурасы ----------
let glowTexture: THREE.Texture | null = null;
export const getGlow = () => {
  if (glowTexture) return glowTexture;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.25, 'rgba(255,255,255,0.55)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  glowTexture = new THREE.CanvasTexture(c);
  return glowTexture;
};
export const Glow: React.FC<{position: [number, number, number]; color?: string; size?: number; opacity?: number}> = ({
  position, color = '#ffd27a', size = 1, opacity = 0.9,
}) => (
  <sprite position={position} scale={[size, size, 1]}>
    <spriteMaterial map={getGlow()} color={color} transparent opacity={opacity} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
  </sprite>
);

export const StreetLamp: React.FC<{position: [number, number, number]; on?: number}> = ({position, on = 1}) => (
  <group position={position}>
    <mesh position={[0, 0.15, 0]} castShadow><cylinderGeometry args={[0.1, 0.13, 0.3, 10]} /><meshStandardMaterial color="#1f2a26" metalness={0.6} roughness={0.4} /></mesh>
    <mesh position={[0, 1.2, 0]} castShadow><cylinderGeometry args={[0.035, 0.055, 2.1, 10]} /><meshStandardMaterial color="#1f2a26" metalness={0.6} roughness={0.4} /></mesh>
    <mesh position={[0, 2.28, 0]}><cylinderGeometry args={[0.09, 0.14, 0.26, 6]} /><meshBasicMaterial color="#fff1c2" toneMapped={false} /></mesh>
    <mesh position={[0, 2.45, 0]}><coneGeometry args={[0.17, 0.14, 6]} /><meshStandardMaterial color="#1f2a26" metalness={0.6} /></mesh>
    <Glow position={[0, 2.28, 0]} size={1.8 * on} opacity={0.75 * on} />
  </group>
);

// ---------- бұлттар ----------
export const Clouds: React.FC<{t: number; count?: number; y?: number; spread?: number; z?: number; color?: string; seed?: number; speed?: number}> = ({
  t, count = 6, y = 14, spread = 40, z = -20, color = '#ffffff', seed = 7, speed = 0.4,
}) => {
  const items = useMemo(() => {
    const r = rng(seed);
    return Array.from({length: count}, () => ({x: (r() - 0.5) * spread, y: y + r() * 4, z: z + (r() - 0.5) * 16, s: 1 + r() * 1.6}));
  }, [count, y, spread, z, seed]);
  return (
    <group>
      {items.map((c, i) => {
        const x = ((c.x + t * speed * (0.6 + (i % 3) * 0.2) + spread / 2) % spread) - spread / 2;
        return (
          <group key={i} position={[x, c.y, c.z]} scale={c.s}>
            {[[0, 0, 0, 1], [0.9, -0.15, 0.1, 0.75], [-0.9, -0.2, 0, 0.7], [0.3, 0.35, -0.1, 0.7]].map(([a, b, cc, r2], j) => (
              <mesh key={j} position={[a, b, cc]} scale={[r2, r2 * 0.7, r2]}>
                <sphereGeometry args={[1, 14, 10]} />
                <meshStandardMaterial color={color} roughness={1} transparent opacity={0.92} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
};

// ---------- бөлшектер (шаң/жарық) ----------
export const Particles: React.FC<{t: number; count?: number; box?: [number, number, number]; center?: [number, number, number]; color?: string; size?: number; seed?: number; rise?: number}> = ({
  t, count = 120, box = [20, 10, 20], center = [0, 4, 0], color = '#fff2c9', size = 0.06, seed = 3, rise = 0.15,
}) => {
  const base = useMemo(() => {
    const r = rng(seed);
    return Array.from({length: count}, () => [r(), r(), r(), r()]);
  }, [count, seed]);
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const arr = new Float32Array(count * 3);
  base.forEach(([a, b, c, d], i) => {
    arr[i * 3] = center[0] + (a - 0.5) * box[0] + Math.sin(t * 0.5 + d * 6) * 0.3;
    arr[i * 3 + 1] = center[1] + (((b + t * rise * (0.3 + d) / box[1]) % 1) - 0.5) * box[1];
    arr[i * 3 + 2] = center[2] + (c - 0.5) * box[2];
  });
  geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  return (
    <points geometry={geo}>
      <pointsMaterial color={color} size={size} map={getGlow()} transparent depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation toneMapped={false} />
    </points>
  );
};

// ---------- аспан (градиент сфера) ----------
export const Sky: React.FC<{top: string; bottom: string; mid?: string}> = ({top, bottom, mid}) => {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 4; c.height = 256;
    const g = c.getContext('2d')!;
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, top);
    if (mid) gr.addColorStop(0.55, mid);
    gr.addColorStop(1, bottom);
    g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [top, bottom, mid]);
  return (
    <mesh scale={[-1, 1, 1]}>
      <sphereGeometry args={[400, 32, 16]} />
      <meshBasicMaterial map={tex} side={THREE.BackSide} toneMapped={false} depthWrite={false} />
    </mesh>
  );
};

export const seeded = (i: number, k = 0) => hash(i * 31 + k * 7 + 11);

// ---------- мәтін текстурасы (маңдайша, жазу) ----------
const textCache = new Map<string, THREE.Texture>();
export const textTex = (text: string, o: {w?: number; h?: number; bg?: string; color?: string; size?: number; weight?: number; radius?: number; border?: string} = {}) => {
  const {w = 1024, h = 256, bg = 'transparent', color = '#fff', size = 120, weight = 900, radius = 0, border} = o;
  const k = JSON.stringify([text, o]);
  if (textCache.has(k)) return textCache.get(k)!;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  if (bg !== 'transparent') {
    g.fillStyle = bg;
    g.beginPath();
    (g as any).roundRect(0, 0, w, h, radius);
    g.fill();
    if (border) { g.lineWidth = 12; g.strokeStyle = border; g.stroke(); }
  }
  g.fillStyle = color;
  g.font = `${weight} ${size}px Montserrat`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, w / 2, h / 2 + size * 0.04);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  textCache.set(k, t);
  return t;
};
export const Label3D: React.FC<{text: string; position: [number, number, number]; width?: number; bg?: string; color?: string; opacity?: number; sprite?: boolean; rotY?: number}> = ({
  text, position, width = 2, bg = '#d7263d', color = '#fff', opacity = 1, sprite = true, rotY = 0,
}) => {
  const tex = textTex(text, {bg, color, radius: 128, size: 110});
  if (sprite)
    return (
      <sprite position={position} scale={[width, width / 4, 1]}>
        <spriteMaterial map={tex} transparent opacity={opacity} toneMapped={false} depthTest={false} />
      </sprite>
    );
  return (
    <mesh position={position} rotation={[0, rotY, 0]}>
      <planeGeometry args={[width, width / 4]} />
      <meshBasicMaterial map={tex} transparent opacity={opacity} toneMapped={false} />
    </mesh>
  );
};
export const Ground: React.FC<{color: string; size?: number; y?: number; map?: THREE.Texture}> = ({color, size = 200, y = 0, map}) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} receiveShadow>
    <planeGeometry args={[size, size]} />
    <meshStandardMaterial color={color} roughness={1} map={map} />
  </mesh>
);
let checker: THREE.Texture | null = null;
export const checkerTex = () => {
  if (checker) return checker;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = (x + y) % 2 ? '#d9d2c3' : '#8f8676'; g.fillRect(x * 64, y * 64, 64, 64); }
  checker = new THREE.CanvasTexture(c);
  checker.wrapS = checker.wrapT = THREE.RepeatWrapping;
  checker.repeat.set(10, 10);
  checker.colorSpace = THREE.SRGBColorSpace;
  return checker;
};
