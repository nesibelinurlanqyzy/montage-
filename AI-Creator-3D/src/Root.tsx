import React from 'react';
import {Composition} from 'remotion';
import {AICreator} from './AICreator';
import {DURATION, FPS} from './timeline';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="AICreator"
    component={AICreator}
    durationInFrames={DURATION * FPS}
    fps={FPS}
    width={1080}
    height={1920}
  />
);
