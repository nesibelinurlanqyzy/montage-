import { useMemo, useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { random, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { useThree } from "@react-three/fiber";
import { RoundedBox, Sky } from "@react-three/drei";

// ---------- Ғимараттар (InstancedMesh — мыңдаған ғимаратқа да жылдам) ----------
type B = { x: number; z: number; w: number; d: number; h: number; c: THREE.Color };
const useBuildings = () =>
  useMemo(() => {
    const out: B[] = [];
    for (let i = -6; i <= 6; i++)
      for (let j = -8; j <= 4; j++) {
        if (i === 0) continue; // орталық көше
        const s = `b${i}_${j}`;
        const h = 3 + random(s) ** 2 * 22 * (1 - Math.abs(i) / 9);
        out.push({
          x: i * 6 + (random(s + "x") - 0.5), z: j * 6, w: 3.5 + random(s + "w") * 1.5, d: 3.5 + random(s + "d") * 1.5, h,
          c: new THREE.Color().setHSL(0.58 + random(s + "c") * 0.08, 0.15, 0.25 + random(s + "l") * 0.2),
        });
      }
    return out;
  }, []);

const windowTexture = () => {
  const c = document.createElement("canvas");
  c.width = 64; c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = "#000"; g.fillRect(0, 0, 64, 128);
  for (let y = 4; y < 128; y += 10)
    for (let x = 4; x < 64; x += 10) {
      const r = random(`w${x}_${y}`);
      g.fillStyle = r > 0.55 ? `rgba(255,${190 + r * 50},120,1)` : "#050505";
      g.fillRect(x, y, 6, 6);
    }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 3);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

export const Buildings = ({ lightOn }: { lightOn: number }) => {
  const list = useBuildings();
  const ref = useRef<THREE.InstancedMesh>(null);
  const tex = useMemo(windowTexture, []);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    list.forEach((b, i) => {
      m.compose(new THREE.Vector3(b.x, b.h / 2, b.z), new THREE.Quaternion(), new THREE.Vector3(b.w, b.h, b.d));
      ref.current!.setMatrixAt(i, m);
      ref.current!.setColorAt(i, b.c);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [list]);
  return (
    <>
      <instancedMesh ref={ref} args={[undefined, undefined, list.length]} castShadow receiveShadow>
        <boxGeometry />
        <meshStandardMaterial emissiveMap={tex} emissive="#ffd9a0" emissiveIntensity={lightOn * 1.6} roughness={0.8} />
      </instancedMesh>
      {/* Шатырлардағы қар */}
      {list.map((b, i) => (
        <mesh key={i} position={[b.x, b.h + 0.12, b.z]} receiveShadow>
          <boxGeometry args={[b.w + 0.1, 0.25, b.d + 0.1]} />
          <meshStandardMaterial color="#eef4ff" roughness={1} />
        </mesh>
      ))}
    </>
  );
};

// ---------- Жер, жол, шамдар ----------
export const Ground = ({ lightOn }: { lightOn: number }) => (
  <>
    <mesh rotation-x={-Math.PI / 2} receiveShadow>
      <planeGeometry args={[200, 200]} />
      <meshStandardMaterial color="#dfe8f5" roughness={1} />
    </mesh>
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, -10]} receiveShadow>
      <planeGeometry args={[4, 90]} />
      <meshStandardMaterial color="#3a4150" roughness={0.6} />
    </mesh>
    {[-36, -24, -12, 0, 12].map((z) => (
      <group key={z} position={[2.6, 0, z]}>
        <mesh position={[0, 2, 0]} castShadow><cylinderGeometry args={[0.06, 0.08, 4]} /><meshStandardMaterial color="#222" /></mesh>
        <mesh position={[0, 4.05, 0]}><sphereGeometry args={[0.22, 16, 16]} />
          <meshStandardMaterial color="#fff" emissive="#ffcf7a" emissiveIntensity={lightOn * 4} /></mesh>
        <pointLight position={[0, 3.8, 0]} intensity={lightOn * 25} distance={12} color="#ffcf7a" />
      </group>
    ))}
  </>
);

// ---------- Қар (детерминистік бөлшектер) ----------
export const Snow = ({ count = 4000 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const base = useMemo(() => Array.from({ length: count }, (_, i) => [
    (random(`sx${i}`) - 0.5) * 60, random(`sy${i}`) * 30, (random(`sz${i}`) - 0.5) * 70 - 10, 0.6 + random(`sv${i}`) * 0.8, random(`sp${i}`) * 6.28,
  ]), [count]);
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const dot = useMemo(() => { // дөңгелек қар ұшқыны
    const c = document.createElement("canvas"); c.width = c.height = 32;
    const g = c.getContext("2d")!; const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c);
  }, []);
  const t = frame / fps;
  const pos = new Float32Array(count * 3);
  base.forEach(([x, y, z, v, p], i) => {
    pos[i * 3] = x + Math.sin(t * 1.3 + p) * 0.6;
    pos[i * 3 + 1] = (((y - t * v * 2.2) % 30) + 30) % 30;
    pos[i * 3 + 2] = z + Math.cos(t + p) * 0.4;
  });
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  return (
    <points geometry={geo}>
      <pointsMaterial size={0.16} map={dot} alphaTest={0.01} color="#ffffff" transparent opacity={0.9} depthWrite={false} />
    </points>
  );
};

// ---------- 2.5D/3D кейіпкер (жүру циклі) ----------
export const Character = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const z = interpolate(frame, [0, 240], [4, -8]);
  const swing = Math.sin(t * 7) * 0.6;
  const bob = Math.abs(Math.cos(t * 7)) * 0.08;
  const wave = frame > 170 ? Math.sin((frame - 170) / 4) * 0.5 - 2.4 : swing;
  const skin = "#f2c9a0", coat = "#e8463a", pants = "#2b3a67";
  return (
    <group position={[0.6, bob, z]} rotation-y={Math.PI} scale={1.1}>
      <RoundedBox args={[0.7, 0.9, 0.4]} radius={0.15} position={[0, 1.35, 0]} castShadow><meshStandardMaterial color={coat} /></RoundedBox>
      <mesh position={[0, 2.1, 0]} castShadow><sphereGeometry args={[0.32, 32, 32]} /><meshStandardMaterial color={skin} /></mesh>
      {/* бөрік */}
      <mesh position={[0, 2.3, 0]} castShadow><sphereGeometry args={[0.34, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#f5f5f5" /></mesh>
      <mesh position={[0, 2.68, 0]}><sphereGeometry args={[0.1, 16, 16]} /><meshStandardMaterial color={coat} /></mesh>
      {/* көздер (камераға қарайтын жағы) */}
      {[-0.11, 0.11].map((x) => (<mesh key={x} position={[x, 2.14, -0.29]}><sphereGeometry args={[0.045, 12, 12]} /><meshStandardMaterial color="#111" /></mesh>))}
      {/* қолдар */}
      <group position={[-0.45, 1.7, 0]} rotation-x={-swing}><mesh position={[0, -0.35, 0]} castShadow><capsuleGeometry args={[0.1, 0.5]} /><meshStandardMaterial color={coat} /></mesh></group>
      <group position={[0.45, 1.7, 0]} rotation-x={wave}><mesh position={[0, -0.35, 0]} castShadow><capsuleGeometry args={[0.1, 0.5]} /><meshStandardMaterial color={coat} /></mesh></group>
      {/* аяқтар */}
      <group position={[-0.17, 0.9, 0]} rotation-x={swing}><mesh position={[0, -0.42, 0]} castShadow><capsuleGeometry args={[0.12, 0.55]} /><meshStandardMaterial color={pants} /></mesh></group>
      <group position={[0.17, 0.9, 0]} rotation-x={-swing}><mesh position={[0, -0.42, 0]} castShadow><capsuleGeometry args={[0.12, 0.55]} /><meshStandardMaterial color={pants} /></mesh></group>
    </group>
  );
};

// ---------- Камера қозғалысы: дроннан көшеге түсу ----------
export const CameraRig = () => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera);
  const e = Easing.inOut(Easing.cubic);
  const p = interpolate(frame, [0, 200], [0, 1], { extrapolateRight: "clamp", easing: e });
  const ang = interpolate(p, [0, 1], [0.9, 0.05]);
  const r = interpolate(p, [0, 1], [55, 9]);
  const y = interpolate(p, [0, 1], [45, 2.6]);
  const charZ = interpolate(frame, [0, 240], [4, -8]);
  useLayoutEffect(() => {
    camera.position.set(Math.sin(ang) * r, y, charZ + Math.cos(ang) * r);
    camera.lookAt(0, interpolate(p, [0, 1], [0, 1.8]), charZ - 2 * p);
    camera.updateProjectionMatrix();
  });
  return null;
};

export const SkyAndLights = ({ lightOn }: { lightOn: number }) => (
  <>
    <Sky sunPosition={[-30, 4, -60]} turbidity={6} rayleigh={2.5} />
    <fog attach="fog" args={["#9fb3cf", 25, 110]} />
    <hemisphereLight args={["#bcd3ff", "#e6ecf5", 0.9 - lightOn * 0.4]} />
    <directionalLight position={[-25, 30, -20]} intensity={2.2 - lightOn * 1.2} color="#ffd2a6" castShadow
      shadow-mapSize={[2048, 2048]} shadow-camera-left={-50} shadow-camera-right={50} shadow-camera-top={50} shadow-camera-bottom={-50} shadow-bias={-0.0005} />
  </>
);
