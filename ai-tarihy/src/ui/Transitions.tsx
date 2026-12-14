// Көріністер арасындағы ауысулар: whip-pan бұлдырлығы, жарқыл, match-cut
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp01} from '../lib';

// [уақыт, түрі]
const CUTS: [number, 'whip' | 'flash' | 'dip' | 'soft'][] = [
  [8.84, 'whip'], [19.93, 'whip'], [29.56, 'dip'], [41.24, 'whip'], [46.24, 'soft'], [52.3, 'whip'], [57.96, 'dip'],
];
export const Transitions: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    {CUTS.map(([at, kind], i) => {
      const d = Math.abs(t - at);
      if (d > 0.25) return null;
      const k = clamp01(1 - d / 0.25);
      if (kind === 'whip')
        return <AbsoluteFill key={i} style={{background: `linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,240,220,${0.32 * k}) 50%, rgba(255,255,255,0) 100%)`, transform: `translateX(${(t - at) * 4000}px) skewX(-12deg)`}} />;
      if (kind === 'flash') return <AbsoluteFill key={i} style={{background: '#ffffff', opacity: k * 0.35}} />;
      if (kind === 'soft') return <AbsoluteFill key={i} style={{background: 'radial-gradient(circle at 50% 50%, rgba(255,250,240,0.45), rgba(20,16,40,0.55))', opacity: k * k}} />;
      return <AbsoluteFill key={i} style={{background: '#0a0812', opacity: k * 0.85}} />;
    })}
  </AbsoluteFill>
);
