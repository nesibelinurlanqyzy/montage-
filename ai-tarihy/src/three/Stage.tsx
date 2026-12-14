import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {AbsoluteFill} from 'remotion';
import {W, H} from '../lib';

// Әр көріністің 3D сахнасы: көлеңке, тұман, кинематографиялық тон
export const Stage: React.FC<{children: React.ReactNode; fog?: [string, number, number]; bg?: string; style?: React.CSSProperties; exposure?: number}> = ({
  children, fog, bg = '#000', style, exposure = 1.05,
}) => (
  <AbsoluteFill style={style}>
    <ThreeCanvas
      width={W}
      height={H}
      shadows
      camera={{fov: 50, near: 0.05, far: 900, position: [0, 2, 10]}}
      gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: exposure, preserveDrawingBuffer: true}}
      style={{background: bg}}
    >
      {fog && <fog attach="fog" args={fog} />}
      {children}
    </ThreeCanvas>
  </AbsoluteFill>
);
