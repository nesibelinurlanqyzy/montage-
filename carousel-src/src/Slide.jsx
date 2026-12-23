import React, {useLayoutEffect, useRef, useState} from 'react';
import {useCurrentFrame, useVideoConfig, delayRender, continueRender, cancelRender} from 'remotion';
import gsap from 'gsap';
import {Stage} from './kit.js';
import {SLIDES} from './cues.js';
import {BUILD} from './slides.js';
import './fonts.css';

export const Slide = ({n, notext}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig();
  const cv = useRef(), dom = useRef(), api = useRef();
  const [handle] = useState(() => delayRender('scene', {timeoutInMilliseconds: 240000}));
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    (async () => {
      const probe = 'AЯқӘңөұүіһ₸';
      await Promise.all([400, 600, 700, 900].map((w) => document.fonts.load(`${w} 40px Geologica`, probe)));
      const S = SLIDES[n], st = new Stage(cv.current, S.bg), tl = gsap.timeline({paused: true, defaults: {ease: 'power3.out'}});
      const update = await BUILD[n]({st, tl, dom: dom.current, S, gsap});
      tl.set({}, {}, S.dur);
      const seek = (t) => { const q = Math.max(0, Math.min(S.dur - 1e-4, t)); tl.seek(q, false); update(q); };
      seek(S.dur - 0.001); seek(0);
      api.current = {st, seek, S}; setReady(true);
    })().catch((e) => cancelRender(e));
  }, []);
  useLayoutEffect(() => {
    if (!ready) return;
    const {st, seek, S} = api.current, t = frame / fps;
    st.ribbon(t, S.dur, n);
    const fast = (S.blur || []).some(([a, b]) => t >= a && t <= b);
    st.render(t, seek, fast ? 10 : 4, fps, fast); seek(t);
    continueRender(handle);
  }, [frame, ready]);
  return (
    <div style={{position: 'absolute', inset: 0, background: '#171717', overflow: 'hidden'}}>
      <canvas ref={cv} width={1080} height={1350} style={{position: 'absolute', inset: 0, width: 1080, height: 1350}} />
      <div ref={dom} style={{position: 'absolute', inset: 0, fontFamily: 'Geologica', perspective: 1400, visibility: notext ? 'hidden' : 'visible'}} />
    </div>
  );
};
