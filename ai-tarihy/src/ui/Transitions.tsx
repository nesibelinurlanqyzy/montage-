// Көріністер арасындағы ауысулар: whip-pan бұлдырлығы, жарқыл, match-cut
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp01} from '../lib';

// [уақыт, түрі]
const CUTS: [number, 'whip' | 'flash' | 'dip'][] = [
  [8.84, 'whip'], [19.93, 'whip'], [29.56, 'dip'], [41.24, 'whip'], [46.24, 'flash'], [52.3, 'whip'], [57.96, 'dip'],
];
export const Transitions: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    {CUTS.map(([at, kind], i) => {
      const d = Math.abs(t - at);
      if (d > 0.25) return null;
      const k = clamp01(1 - d / 0.25);
      if (kind === 'whip')
        return <AbsoluteFill key={i} style={{background: `linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,240,220,${0.85 * k}) 50%, rgba(255,255,255,0) 100%)`, transform: `translateX(${(t - at) * 4000}px) skewX(-12deg)`}} />;
      if (kind === 'flash') return <AbsoluteFill key={i} style={{background: '#ffffff', opacity: k * 0.9}} />;
      return <AbsoluteFill key={i} style={{background: '#000', opacity: k}} />;
    })}
  </AbsoluteFill>
);
