// Обложка: видеодағы кадр + үлкен қазақша тақырып (4:5 тор ішінде)
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, FONT} from './theme';
import {stroke, Pill, fitW} from './ui/Overlay';

type Line = {text: string; color?: string; size: number};
const V: Record<string, {bg: string; pill?: string; pillColor?: string; lines: Line[]; top: number; img?: React.CSSProperties}> = {
  a: {bg: 'bg6_5', pill: '70 ЖЫЛ БҰРЫН', top: 330, img: {transform: 'scale(1.35) translateY(12%)'}, lines: [
    {text: 'ЖАСАНДЫ', size: 175, color: '#fff'}, {text: 'ИНТЕЛЛЕКТ', size: 175, color: C.yellow}, {text: 'ҚАЛАЙ ПАЙДА', size: 112, color: '#fff'}, {text: 'БОЛДЫ?', size: 112, color: '#fff'}]},
  b: {bg: 'bg67_5', pill: '72 СЕКУНДТА', pillColor: '#2f5d9e', top: 330, lines: [
    {text: 'ЖАСАНДЫ', size: 175, color: '#fff'}, {text: 'ИНТЕЛЛЕКТ', size: 175, color: C.yellow}, {text: 'ТАРИХЫ', size: 175, color: '#fff'}]},
  c: {bg: 'bg2_0', pill: '1950 ЖЫЛДАР', top: 330, lines: [
    {text: 'КОМПЬЮТЕР', size: 160, color: '#fff'}, {text: 'БІР БӨЛМЕДЕЙ', size: 160, color: C.yellow}, {text: 'БОЛҒАН', size: 160, color: '#fff'}]},
};
export const Cover: React.FC<{v?: string}> = ({v = 'a'}) => {
  const d = V[v];
  const ext = Array.from({length: 10}, (_, i) => `0 ${i + 1}px 0 #3a2a00`).join(',');
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Img src={staticFile(`cover/${d.bg}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', ...d.img}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,6,20,0.72) 0%, rgba(8,6,20,0.45) 38%, rgba(8,6,20,0) 58%)'}} />
      <div style={{position: 'absolute', top: d.top, left: 60, right: 60, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        {d.pill && <div style={{marginBottom: 30}}><Pill text={d.pill} color={d.pillColor} size={50} /></div>}
        {d.lines.map((l, i) => (
          <div key={i} style={{fontFamily: FONT, fontWeight: 900, color: l.color, lineHeight: 1.02, letterSpacing: -2, whiteSpace: 'nowrap',
            fontSize: Math.min(l.size, 930 / fitW(l.text)), textShadow: `${stroke(9)}, ${ext}, 0 24px 44px rgba(0,0,0,0.55)`}}>{l.text}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
