import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, Img} from 'remotion';
import {CTA, DUA, FPS, HANDLE, INTRO, SC} from './data';
import {cover, cta, dua, intro, maskPath, scene} from './frame';
import './style.css';

const Fonts: React.FC = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const L = [['Lora', 'Lora.ttf', 'normal', '400 700'], ['Lora', 'Lora-Italic.ttf', 'italic', '400 700'], ['Onest', 'Onest.ttf', 'normal', '100 900']];
    Promise.all(L.map(([n, file, style, weight]) => new FontFace(n, `url(${staticFile(file)})`, {style, weight}).load().then((x) => (document as any).fonts.add(x)))).then(() => continueRender(h));
  }, [h]);
  return null;
};
const Paper: React.FC = () => <AbsoluteFill style={{mixBlendMode: 'multiply', opacity: 0.5}}><Img src={staticFile('grain.png')} style={{width: 1080, height: 1920}} /></AbsoluteFill>;
const Handle: React.FC<{color: string}> = ({color}) => <div className="at" style={{color}}>{HANDLE}</div>;
export const STARTS = [...SC.map((s) => s.dur), DUA].reduce<number[]>((a, d) => [...a, a[a.length - 1] + d], [INTRO]);
const TRANS = 0.55, PRE = TRANS * 0.7, LAST = 9;
const Part: React.FC<{k: number; t: number}> = ({k, t}) => {
  const r = k === 0 ? intro(t) : k === 8 ? dua(t) : k === 9 ? cta(t) : scene(k - 1, t);
  return <AbsoluteFill style={{background: r.bg}}><AbsoluteFill dangerouslySetInnerHTML={{__html: r.h}} /><Handle color={r.sub} /></AbsoluteFill>;
};
export const Video: React.FC<{safe?: boolean}> = ({safe}) => {
  const time = useCurrentFrame() / FPS;
  let k = 0;
  while (k < LAST && time >= STARTS[k]) k++;
  const t0 = k === 0 ? 0 : STARTS[k - 1], end = STARTS[k] ?? 1e9;
  const p = k < LAST ? (time - (end - TRANS)) / TRANS : 0;
  const type = k === 0 ? 'circle' : k === 8 ? 'petal' : SC[k - 1]?.tr;
  return (
    <AbsoluteFill className="f">
      <Fonts />
      <Part k={k} t={time - t0 + (k > 0 ? PRE : 0)} />
      {p > 0 ? <AbsoluteFill style={{clipPath: `path("${maskPath(type, p)}")`}}><Part k={k + 1} t={Math.max(0, time - end + PRE)} /></AbsoluteFill> : null}
      <Paper />
      {safe ? <div className="safe" /> : null}
    </AbsoluteFill>
  );
};
export const Cover: React.FC = () => { const r = cover(); return <AbsoluteFill className="f" style={{background: r.bg}}><Fonts /><AbsoluteFill dangerouslySetInnerHTML={{__html: r.h}} /><Handle color={r.sub} /><Paper /></AbsoluteFill>; };
