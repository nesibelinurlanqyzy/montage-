import React, {useLayoutEffect} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';

// Әр кадрда камераны орнатады (Remotion кадрларымен синхронды)
export const Rig: React.FC<{pos: number[]; look: number[]; fov?: number; roll?: number}> = ({pos, look, fov = 50, roll = 0}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.position.set(pos[0], pos[1], pos[2]);
    cam.up.set(Math.sin(roll), Math.cos(roll), 0);
    cam.lookAt(look[0], look[1], look[2]);
    if (cam.fov !== fov) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
  });
  return null;
};

export const Lights: React.FC<{sun?: string; sunPos?: [number, number, number]; amb?: string; ambI?: number; sunI?: number; hemiTop?: string; hemiBottom?: string; shadow?: boolean; shadowSize?: number}> = ({
  sun = '#ffd9a8', sunPos = [12, 18, 8], amb = '#8aa0d0', ambI = 0.5, sunI = 1.6, hemiTop = '#bcd0ff', hemiBottom = '#5a4636', shadow = true, shadowSize = 30,
}) => (
  <>
    <ambientLight color={amb} intensity={ambI} />
    <hemisphereLight args={[hemiTop, hemiBottom, 0.6]} />
    <directionalLight
      color={sun}
      position={sunPos}
      intensity={sunI}
      castShadow={shadow}
      shadow-mapSize-width={1024}
      shadow-mapSize-height={1024}
      shadow-camera-left={-shadowSize}
      shadow-camera-right={shadowSize}
      shadow-camera-top={shadowSize}
      shadow-camera-bottom={-shadowSize}
      shadow-camera-far={120}
      shadow-bias={-0.0008}
      shadow-radius={4}
    />
  </>
);
