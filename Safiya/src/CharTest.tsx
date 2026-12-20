import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Safiya} from './Safiya';
export const CharTest: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#F4E8D3'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <g transform="translate(300 760)"><Safiya t={f/30} kid /></g>
        <g transform="translate(780 760)"><Safiya t={f/30} kid mouth={0.7} expr="happy" right={{sh: 30, el: -60, open: true}} left={{sh: -30, el: 60, open: true}} /></g>
      </svg>
    </AbsoluteFill>
  );
};
