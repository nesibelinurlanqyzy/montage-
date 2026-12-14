// Қоршаған орта: көлемді ғимараттар (терезелері жанатын), көліктер, ағаштар,
// шамдар, бұлттар, бөлшектер. Барлығы seed арқылы детерминирленген.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {rng, hash} from '../lib';

// ---------- текстура кэші ----------
const texCache = new Map<string, {map: THREE.Texture; emi: THREE.Texture}>();
export const facadeTex = (
  key: string, opts: {base: string; win: string; lit: string; cols: number; rows: number; seed: number; litRatio: number; frame?: string; glass?: boolean},
) => {
  if (texCache.has(key)) return texCache.get(key)!;
  const S = 256;
  const mk = (emissive: boolean) => {
    const c = document.createElement('canvas');
    c.width = S; c.height = S * 2;
    const g = c.getContext('2d')!;
    g.fillStyle = emissive ? '#000' : opts.base;
    g.fillRect(0, 0, S, S * 2);
    const r = rng(opts.seed);
    const cw = S / opts.cols, ch = (S * 2) / opts.rows;
    for (let y = 0; y < opts.rows; y++) {
      for (let x = 0; x < opts.cols; x++) {
        const lit = r() < opts.litRatio;
        const px = x * cw + cw * 0.22, py = y * ch + ch * 0.22, w = cw * 0.56, h = ch * 0.56;
        if (!emissive) {
          if (opts.frame) { g.fillStyle = opts.frame; g.fillRect(px - 2, py - 2, w + 4, h + 4); }
          g.fillStyle = lit ? opts.lit : opts.win;
          g.fillRect(px, py, w, h);
          if (!opts.glass) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(px + w / 2 - 1, py, 2, h); }
        } else if (lit) {
          g.fillStyle = opts.lit;
          g.fillRect(px, py, w, h);
        }
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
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
  roof?: string; floors?: number; cols?: number; glow?: number; glass?: boolean; sign?: string;
};
export const Building: React.FC<BuildingProps> = ({
  position, size, base = '#c9b79c', win = '#3b4252', lit = '#ffd98a', seed = 1, litRatio = 0.4, roof = '#6b5d52',
  floors, cols, glow = 1, glass = false,
}) => {
  const [w, h, d] = size;
  const rows = floors ?? Math.max(2, Math.round(h / 0.9));
  const cl = cols ?? Math.max(2, Math.round(w / 0.7));
  const tex = useMemo(
    () => facadeTex(`${base}${win}${lit}${seed}${rows}${cl}${litRatio}${glass}`, {base, win, lit, cols: cl, rows, seed, litRatio, frame: glass ? undefined : '#e8e0d0', glass}),
    [base, win, lit, seed, rows, cl, litRatio, glass],
  );
  const mat = useMemo(
    () => new THREE.MeshStandardMaterial({map: tex.map, emissiveMap: tex.emi, emissive: new THREE.Color('#ffffff'), emissiveIntensity: glow, roughness: 0.85, metalness: glass ? 0.3 : 0}),
    [tex, glow, glass],
  );
  const roofMat = useMemo(() => new THREE.MeshStandardMaterial({color: roof, roughness: 0.9}), [roof]);
  return (
    <group position={position}>
      <mesh position={[0, h / 2, 0]} material={[mat, mat, roofMat, roofMat, mat, mat]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
      </mesh>
      {/* карниз */}
      <mesh position={[0, h + 0.06, 0]} material={roofMat} castShadow>
        <boxGeometry args={[w + 0.16, 0.12, d + 0.16]} />
      </mesh>
    </group>
  );
};

// ---------- 1950 жж. көлік ----------
export const RetroCar: React.FC<{position: [number, number, number]; color: string; rotY?: number; t?: number; lights?: boolean}> = ({
  position, color, rotY = 0, lights = true,
}) => {
  const chrome = '#d9dde2';
  return (
    <group position={position} rotation={[0, rotY, 0]} scale={0.55}>
      <mesh position={[0, 0.42, 0]} castShadow>
        <boxGeometry args={[2.3, 0.45, 0.95]} />
        <meshStandardMaterial color={color} roughness={0.4} metalness={0.2} />
      </mesh>
      {/* домалақ кабина */}
      <mesh position={[-0.1, 0.78, 0]} castShadow scale={[1, 0.55, 0.85]}>
        <sphereGeometry args={[0.62, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={color} roughness={0.4} />
      </mesh>
      <mesh position={[-0.1, 0.82, 0]} scale={[1.02, 0.42, 0.88]}>
        <sphereGeometry args={[0.6, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#9fc6dd" roughness={0.1} metalness={0.4} transparent opacity={0.8} />
      </mesh>
      <mesh position={[1.17, 0.36, 0]}><boxGeometry args={[0.06, 0.16, 0.9]} /><meshStandardMaterial color={chrome} metalness={0.8} roughness={0.2} /></mesh>
      {[-0.75, 0.75].map((x) => [-0.45, 0.45].map((z) => (
        <mesh key={`${x}${z}`} position={[x, 0.2, z]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 0.14, 18]} />
          <meshStandardMaterial color="#1b1b1b" />
        </mesh>
      )))}
      {lights && [-0.3, 0.3].map((z) => (
        <mesh key={z} position={[1.18, 0.48, z]}>
          <sphereGeometry args={[0.08, 10, 10]} />
          <meshBasicMaterial color="#fff3c4" toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};

// ---------- заманауи көлік ----------
export const ModernCar: React.FC<{position: [number, number, number]; color: string; rotY?: number}> = ({position, color, rotY = 0}) => (
  <group position={position} rotation={[0, rotY, 0]} scale={0.55}>
    <mesh position={[0, 0.38, 0]} castShadow><boxGeometry args={[2.2, 0.4, 1]} /><meshStandardMaterial color={color} roughness={0.3} metalness={0.4} /></mesh>
    <mesh position={[-0.15, 0.72, 0]} castShadow><boxGeometry args={[1.2, 0.36, 0.9]} /><meshStandardMaterial color="#20303f" roughness={0.1} metalness={0.6} /></mesh>
    {[-0.7, 0.7].map((x) => [-0.48, 0.48].map((z) => (
      <mesh key={`${x}${z}`} position={[x, 0.2, z]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.2, 0.2, 0.12, 16]} /><meshStandardMaterial color="#111" /></mesh>
    )))}
    {[-0.32, 0.32].map((z) => (
      <mesh key={z} position={[1.11, 0.45, z]}><boxGeometry args={[0.02, 0.06, 0.22]} /><meshBasicMaterial color="#e8f6ff" toneMapped={false} /></mesh>
    ))}
  </group>
);

// ---------- ағаш (тербеледі) ----------
export const Tree: React.FC<{position: [number, number, number]; t: number; seed?: number; scale?: number; color?: string; kind?: 'round' | 'cone'}> = ({
  position, t, seed = 1, scale = 1, color = '#3f7a4a', kind = 'round',
}) => {
  const s = Math.sin(t * 1.4 + seed * 3.1) * 0.05;
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.45, 0]} castShadow><cylinderGeometry args={[0.07, 0.1, 0.9, 8]} /><meshStandardMaterial color="#5b3a26" /></mesh>
      <group position={[0, 0.9, 0]} rotation={[s, 0, s * 0.7]}>
        {kind === 'round' ? (
          <>
            <mesh position={[0, 0.45, 0]} castShadow><icosahedronGeometry args={[0.6, 1]} /><meshStandardMaterial color={color} flatShading roughness={0.9} /></mesh>
            <mesh position={[0.25, 0.25, 0.15]} castShadow><icosahedronGeometry args={[0.38, 1]} /><meshStandardMaterial color={color} flatShading /></mesh>
          </>
        ) : (
          <mesh position={[0, 0.6, 0]} castShadow><coneGeometry args={[0.55, 1.5, 7]} /><meshStandardMaterial color={color} flatShading /></mesh>
        )}
      </group>
    </group>
  );
};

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
    <mesh position={[0, 1.1, 0]}><cylinderGeometry args={[0.035, 0.05, 2.2, 8]} /><meshStandardMaterial color="#2a2a2e" /></mesh>
    <mesh position={[0, 2.25, 0]}><sphereGeometry args={[0.13, 12, 12]} /><meshBasicMaterial color="#fff1c2" toneMapped={false} /></mesh>
    <Glow position={[0, 2.25, 0]} size={1.6 * on} opacity={0.8 * on} />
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
