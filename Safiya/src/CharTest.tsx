import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Safiya} from './Safiya';
export const CharTest: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#F4E8D3'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <g transform="translate(270 560) scale(0.85)"><Safiya t={f/30} /></g>
        <g transform="translate(800 560) scale(0.85)"><Safiya t={f/30} mouth={0.8} expr="happy" right={{sh: 20, el: -110, hold: 'spoon'}} left={{sh: -30, el: 60, open: true}} headTilt={-6} /></g>
      </svg>
    </AbsoluteFill>
  );
};
