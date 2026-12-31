import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Cover, Video} from './Video';
import {FPS, TOTAL} from './data';
const Root: React.FC = () => (
  <>
    <Composition id="Tilek" component={Video} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(TOTAL * FPS)} defaultProps={{safe: false}} />
    <Composition id="Cover" component={Cover} width={1080} height={1920} fps={FPS} durationInFrames={1} />
  </>
);
registerRoot(Root);
