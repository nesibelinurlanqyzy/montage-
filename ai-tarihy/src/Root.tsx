import React from 'react';
import {Composition} from 'remotion';
import {Main} from './Main';
import {Lineup} from './Lineup';
import {Cover} from './Cover';
export const DURATION = Math.ceil(72.05 * 30);
export const Root: React.FC = () => (
  <>
    <Composition id="Main" component={Main} durationInFrames={DURATION} fps={30} width={1080} height={1920} defaultProps={{guides: false}} />
    <Composition id="Test1" component={Main} durationInFrames={Math.round(8.84 * 30)} fps={30} width={1080} height={1920} defaultProps={{guides: false}} />
    <Composition id="Test7" component={Main} durationInFrames={7 * 30} fps={30} width={1080} height={1920} defaultProps={{guides: false}} />
    <Composition id="Cover" component={Cover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{v: 'a'}} />
    <Composition id="Lineup" component={Lineup} durationInFrames={60} fps={30} width={1080} height={1920} />
  </>
);
