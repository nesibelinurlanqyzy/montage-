import React from 'react';
import {Composition} from 'remotion';
import {Main, totalFrames} from './Main';
import {Cover} from './Cover';
import {CharTest} from './CharTest';
export const RemotionRoot: React.FC = () => (
	<>
		<Composition id="Safiya" component={Main} durationInFrames={totalFrames()} fps={30} width={1080} height={1920} />
		<Composition id="Cover" component={Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
		<Composition id="CharTest" component={CharTest} durationInFrames={30} fps={30} width={1080} height={1920} />
	</>
);
