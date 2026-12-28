import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, Img} from 'remotion';
import {TH} from './kit';
import {FPS, HANDLE, INTRO, OUTRO, SC} from './data';
import {cover, intro, maskPath, outro, scene, svg, vine} from './frame';
import './style.css';

const Fonts: React.FC = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const L = [['Lora', 'Lora.ttf', 'normal', '400 700'], ['Lora', 'Lora-Italic.ttf', 'italic', '400 700'], ['Onest', 'Onest.ttf', 'normal', '100 900']];
    Promise.all(L.map(([n, file, style, weight]) => new FontFace(n, `url(${staticFile(file)})`, {style, weight}).load().then((x) => (document as any).fonts.add(x)))).then(() => continueRender(h));
  }, [h]);
  return null;
};
const Html: React.FC<{h: string; style?: React.CSSProperties}> = ({h, style}) => <AbsoluteFill style={style} dangerouslySetInnerHTML={{__html: h}} />;
const Paper: React.FC = () => <AbsoluteFill style={{mixBlendMode: 'multiply', opacity: 0.5}}><Img src={staticFile('grain.png')} style={{width: 1080, height: 1920}} /></AbsoluteFill>;
const Handle: React.FC<{color: string; o?: number}> = ({color, o = 1}) => <div className="at" style={{color, opacity: o}}>{HANDLE}</div>;
const Safe: React.FC = () => <div className="safe" />;

export const STARTS = SC.reduce<number[]>((a, s) => [...a, a[a.length - 1] + s.dur], [INTRO]);
const TRANS = 0.55;
const Part: React.FC<{k: number; t: number}> = ({k, t}) => {
  const r = k === 0 ? intro(t) : k === 11 ? outro(t + 0.35) : scene(k - 1, t);
  const th = k > 0 && k < 11 ? SC[k - 1].th : 'cream';
  return (
    <AbsoluteFill style={{background: r.bg}}>
      <Html h={r.h} />
      {k > 0 && k < 11 ? <Html h={svg(vine(k - 1, Math.min(1, Math.max(0, (t - 0.1) / 0.7)), th))} /> : null}
      <Handle color={TH[th].sub} />
    </AbsoluteFill>
  );
};
export const Video: React.FC<{safe?: boolean}> = ({safe}) => {
  const time = useCurrentFrame() / FPS;
  let k = 0;
  while (k < 11 && time >= STARTS[k]) k++;
  const t0 = k === 0 ? 0 : STARTS[k - 1], end = STARTS[k] ?? 1e9;
  const p = k < 11 ? (time - (end - TRANS)) / TRANS : 0;
  const type = k === 0 ? 'arch' : SC[k - 1]?.tr;
  // келесі кадр ауысу басталғанда-ақ қозғала береді: бос тоқтау болмайды
  const pre = k > 0 ? TRANS * 0.7 : TRANS * 0.7;
  return (
    <AbsoluteFill className="f">
      <Fonts />
      <Part k={k} t={time - t0 + (k > 0 ? pre : 0)} />
      {p > 0 ? <AbsoluteFill style={{clipPath: `path("${maskPath(type, p)}")`}}><Part k={k + 1} t={Math.max(0, time - end + pre)} /></AbsoluteFill> : null}
      <Paper />
      {safe ? <Safe /> : null}
    </AbsoluteFill>
  );
};
export const Cover: React.FC = () => { const r = cover(); return <AbsoluteFill className="f" style={{background: r.bg}}><Fonts /><Html h={r.h} /><Handle color={TH.cream.sub} /><Paper /></AbsoluteFill>; };
