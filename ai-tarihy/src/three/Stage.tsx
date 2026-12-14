import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {EffectComposer, Bloom, Vignette, N8AO, HueSaturation, BrightnessContrast, SMAA} from '@react-three/postprocessing';

// Әр көріністің 3D сахнасы: жұмсақ көлеңке, тұман, ACES тон,
// пост-өңдеу: AO (тереңдік/миниатюра әсері), bloom (шамдар жарқырауы), виньетка, түс грейдингі
export const Stage: React.FC<{
  children: React.ReactNode; fog?: [string, number, number]; bg?: string; style?: React.CSSProperties; exposure?: number;
  bloom?: number; ao?: number; sat?: number; vignette?: number;
}> = ({children, fog, bg = '#000', style, exposure = 1.15, bloom = 0.55, ao = 1.4, sat = 0.12, vignette = 0.32}) => {
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={style}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows={{type: THREE.PCFSoftShadowMap}}
        camera={{fov: 50, near: 0.05, far: 900, position: [0, 2, 10]}}
        gl={{antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: exposure, preserveDrawingBuffer: true}}
        style={{background: bg}}
      >
        {fog && <fog attach="fog" args={fog} />}
        {children}
        <EffectComposer multisampling={0} enableNormalPass={false}>
          <N8AO aoRadius={0.6} distanceFalloff={1} intensity={ao} halfRes quality="medium" />
          <Bloom intensity={bloom} luminanceThreshold={0.93} luminanceSmoothing={0.25} mipmapBlur />
          <HueSaturation saturation={sat} />
          <BrightnessContrast contrast={0.06} />
          <Vignette offset={0.32} darkness={vignette} />
          <SMAA />
        </EffectComposer>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
