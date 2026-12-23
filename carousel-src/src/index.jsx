import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Slide} from './Slide.jsx';
import {SLIDES, FPS} from './cues.js';
registerRoot(() => <>{Object.keys(SLIDES).map((n) => <Composition key={n} id={`slide-${n}`} component={Slide} defaultProps={{n: +n, notext: false}} width={1080} height={1350} fps={FPS} durationInFrames={Math.round(SLIDES[n].dur * FPS)} />)}</>);
