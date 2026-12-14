import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, delayRender, continueRender, getInputProps} from 'remotion';
import '@fontsource/montserrat/700.css';
import '@fontsource/montserrat/800.css';
import '@fontsource/montserrat/900.css';
import {FPS} from './lib';
import {Subtitles, SafeGuides, Word} from './ui/Overlay';
import words from './words.json';
import {S1} from './scenes/S1';
import {S2} from './scenes/S2';
import {S3} from './scenes/S3';
import {S4} from './scenes/S4';
import {S5} from './scenes/S5';
import {S6} from './scenes/S6';
import {S7} from './scenes/S7';
import {S8} from './scenes/S8';
import {S9} from './scenes/S9';
import {Titles} from './ui/Titles';
import {Transitions} from './ui/Transitions';

const useFonts = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(['700', '800', '900'].map((w) => document.fonts.load(`${w} 64px Montserrat`, 'ӘҒҚҢӨҰҮҺІ әғқңөұүһі 0123'))).then(() => {
      setOk(true);
      continueRender(h);
    });
  }, [h]);
  return ok;
};

export const SCENES: {id: string; from: number; to: number; C: React.FC<{t: number}>}[] = [
  {id: 's1', from: 0, to: 8.84, C: S1},
  {id: 's2', from: 8.84, to: 19.93, C: S2},
  {id: 's3', from: 19.93, to: 29.56, C: S3},
  {id: 's4', from: 29.56, to: 36.23, C: S4},
  {id: 's5', from: 36.23, to: 41.24, C: S5},
  {id: 's6', from: 41.24, to: 46.24, C: S6},
  {id: 's7', from: 46.24, to: 52.3, C: S7},
  {id: 's8', from: 52.3, to: 57.96, C: S8},
  {id: 's9', from: 57.96, to: 72.1, C: S9},
];

export const Main: React.FC<{guides?: boolean; noSubs?: boolean}> = ({guides, noSubs}) => {
  const clean = (getInputProps() as {clean?: boolean}).clean;
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const ok = useFonts();
  const ip = getInputProps() as {guides?: boolean};
  if (!ok) return null;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {SCENES.filter((s) => t >= s.from - 0.001 && t < s.to).map((s) => (
        <s.C key={s.id} t={t} />
      ))}
      {!clean && <Titles t={t} />}
      {!noSubs && !clean && <Subtitles words={words as Word[]} y={1390} hide={(x) => x > 68.25} />}
      <Transitions t={t} />
      {(guides || ip.guides) && <SafeGuides />}
      <Audio src={staticFile('voice.mp3')} />
    </AbsoluteFill>
  );
};
