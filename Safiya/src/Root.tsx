import React from 'react';
import {Composition} from 'remotion';
import {Main, totalFrames} from './Main';
import {Cover} from './Cover';
import {CharTest} from './CharTest';
import {Sadaqa, sadaqaFrames} from './sadaqa/Sadaqa';
import {SadaqaCover} from './sadaqa/SadaqaCover';
import {Uiqy, uiqyFrames} from './uiqy/Uiqy';
import {UiqyCover} from './uiqy/UiqyCover';
import {Ashu, ashuFrames} from './ashu/Ashu';
import {AshuCover} from './ashu/AshuCover';
import {Jeli, jeliFrames} from './jeli/Jeli';
import {JeliCover} from './jeli/JeliCover';
export const RemotionRoot: React.FC = () => (
	<>
		<Composition id="Safiya" component={Main} durationInFrames={totalFrames()} fps={30} width={1080} height={1920} />
		<Composition id="Cover" component={Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
		<Composition id="CharTest" component={CharTest} durationInFrames={30} fps={30} width={1080} height={1920} />
		<Composition id="Sadaqa" component={Sadaqa} durationInFrames={sadaqaFrames()} fps={30} width={1080} height={1920} />
		<Composition id="SadaqaCover" component={SadaqaCover} durationInFrames={1} fps={30} width={1080} height={1920} />
		<Composition id="Uiqy" component={Uiqy} durationInFrames={uiqyFrames()} fps={30} width={1080} height={1920} />
		<Composition id="UiqyCover" component={UiqyCover} durationInFrames={1} fps={30} width={1080} height={1920} />
		<Composition id="Ashu" component={Ashu} durationInFrames={ashuFrames()} fps={30} width={1080} height={1920} />
		<Composition id="AshuCover" component={AshuCover} durationInFrames={1} fps={30} width={1080} height={1920} />
		<Composition id="JeliCover" component={JeliCover} durationInFrames={1} fps={30} width={1080} height={1920} />
		<Composition id="Jeli" component={Jeli} durationInFrames={jeliFrames()} fps={30} width={1080} height={1920} />
	</>
);
