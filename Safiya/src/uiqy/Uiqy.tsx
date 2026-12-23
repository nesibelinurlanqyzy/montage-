import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Html5Audio, continueRender, delayRender, Sequence, staticFile, useCurrentFrame} from 'remotion';
import timing from './timing.json';
import {AR, SCENES} from './scenes';
import {FONT, FPS, SceneCtx, easeIO, ramp, sp} from '../lib';
import {useFonts} from '../Main';

type Word = {text: string; start: number; end: number; kw: boolean};
type Seg = {id: string; w0: number; w1: number; start: number; end: number; from: number};
const T = timing as unknown as {duration: number; audio: string | null; words: Word[]; segments: Seg[]; amp: number[]};
export const uiqyFrames = () => Math.ceil(T.duration * FPS);
const OVER = 0.45;
const ST = T.segments.map((s, i) => ({seg: s, start: s.from, end: i + 1 < T.segments.length ? T.segments[i + 1].from + OVER : T.duration}));

const clean = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const makeWt = (seg: Seg) => (needle: string, nth = 0) => {
	const n = clean(needle);
	let hit = 0;
	for (let k = seg.w0; k <= seg.w1; k++) if (clean(T.words[k].text).startsWith(n) && hit++ === nth) return T.words[k].start - seg.from;
	throw new Error(`сөз табылмады: ${seg.id}/${needle}`);
};
const mouthAt = (f: number) => {
	const a = T.amp;
	return Math.min(1, (((a[f] ?? 0) * 2 + (a[f - 1] ?? 0) + (a[f + 1] ?? 0)) / 4) * 1.25);
};

// Субтитр: алдыңғы видеодағы дизайн
type Chunk = {w: number[]; start: number; end: number};
const CH: Chunk[] = (() => {
	const out: Chunk[] = [];
	let cur: number[] = [];
	let len = 0;
	const flush = () => {
		if (cur.length) out.push({w: cur, start: T.words[cur[0]].start, end: T.words[cur[cur.length - 1]].end});
		cur = [];
		len = 0;
	};
	T.segments.forEach((s) => {
		for (let k = s.w0; k <= s.w1; k++) {
			const tx = T.words[k].text;
			if (tx === '—') { cur.push(k); len += 2; continue; }
			if (cur.length && (len + tx.length > 18 || cur.filter((x) => T.words[x].text !== '—').length >= 3)) flush();
			cur.push(k);
			len += tx.length + 1;
			if (/[.?!,]$/.test(tx)) flush();
		}
		flush();
	});
	return out.map((c, i) => ({...c, end: i + 1 < out.length ? Math.min(out[i + 1].start - 0.06, c.end + 0.6) : c.end + 0.8}));
})();

const Subtitles: React.FC<{t: number}> = ({t}) => {
	const c = CH.find((x) => t >= x.start - 0.06 && t < x.end);
	if (!c) return null;
	const k = sp(t, c.start - 0.06, 12, 220);
	return (
		<div style={{position: 'absolute', top: 1372, left: 70, right: 150, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 26px', transform: `translateY(${(1 - k) * 24}px)`, opacity: Math.min(1, k * 1.4)}}>
			{c.w.map((i) => {
				const w = T.words[i];
				const said = t >= w.start - 0.02;
				const active = said && t < w.end + 0.05;
				const pk = active ? sp(t, w.start - 0.02, 10, 260) : 1;
				return (
					<span key={i} style={{fontFamily: FONT, fontWeight: 900, fontSize: 64, lineHeight: 1.18, color: w.kw ? '#FFD45C' : '#FFFFFF', WebkitTextStroke: '11px #1D1647', paintOrder: 'stroke fill', opacity: said ? 1 : 0.55, transform: `scale(${active ? 1 + 0.1 * (2 - pk) * 0.5 : 1})`, display: 'inline-block', textShadow: '0 6px 10px rgba(0,0,0,0.25)'}}>
						{w.text.replace('—', '–')}
					</span>
				);
			})}
		</div>
	);
};

export const useArabic = () => {
	const [h] = useState(() => delayRender('amiri'));
	useEffect(() => {
		new FontFace(AR, `url(${staticFile('fonts/amiri-arabic-700-normal.woff2')})`, {weight: '700'}).load().then((f) => { document.fonts.add(f); continueRender(h); });
	}, [h]);
};

type Fx = [number, string, number, number?];
const sfxFor = (id: string, wt: (n: string, k?: number) => number, dur: number): Fx[] => {
	switch (id) {
		case 'intro': return [[0.3, 'pop', 0.1], [0.85, 'pop', 0.1], [1.4, 'pop', 0.1], [wt('мына'), 'thud', 0.16], [wt('мына') + 0.05, 'click', 0.3], [wt('алты') - 0.1, 'sparkle', 0.14]];
		case 's1': return [[0, 'steps', 0.12, 0.9], [0.15, 'pop', 0.14], [1.15, 'tap', 0.2, dur - 1.85], [wt('дәрет') + 0.3, 'pop', 0.12], [dur - 0.7, 'click', 0.14]];
		case 's2': return [[0.15, 'pop', 0.14], [0.35, 'cloth', 0.16], ...[0, 1, 2].map((i): Fx => [0.75 + ((i + 0.55) * (dur - 2.3)) / 3, 'cloth', 0.34]), [dur - 1.5, 'cloth', 0.24], [dur - 1.15, 'thud', 0.1], [dur - 1.05, 'sparkle', 0.12]];
		case 's3': return [[0.15, 'pop', 0.14], [0.15, 'rustle', 0.14], [wt('аятүл') - 0.1, 'sparkle', 0.14]];
		case 's4': return [[0.15, 'pop', 0.14], ...['ықылас', 'фалақ', 'нас'].map((w): Fx => [wt(w) - 0.12, 'pop', 0.18]), [wt('алақанға') - 0.3, 'whoosh', 0.1], [wt('үрлеп'), 'puff', 0.3], [wt('денеңізді') + 0.1, 'cloth', 0.1], [wt('үрлеп') - 0.1, 'pop', 0.14], ...[0, 1].flatMap((i): Fx[] => { const q = wt('денеңізді') + 1.35; const d = (dur - 0.75 - q) / 2; return [[q + i * d, 'puff', 0.24], [q + i * d, 'tick', 0.14], [q + i * d + 0.5, 'cloth', 0.09]]; })];
		case 's5': return [[0.15, 'pop', 0.14], [wt('оң') - 0.35, 'cloth', 0.22], [wt('оң') + 0.3, 'thud', 0.09], [wt('оң') + 0.75, 'cloth', 0.28], [wt('жату') + 0.3, 'chime', 0.13]];
		case 's6': return [[0.15, 'pop', 0.14], [wt('бисмикә') - 0.65, 'whoosh', 0.09], [wt('бисмикә') + 0.1, 'sparkle', 0.08], [wt('мағынасы') - 0.1, 'pop', 0.12]];
		case 'final': return [[1.5, 'click', 0.32], [2.0, 'whoosh', 0.09], ...[0, 1, 2, 3, 4, 5].map((i): Fx => [3.7 + i * 0.2, 'pop', 0.1]), [wt('еске'), 'sparkle', 0.14]];
	}
	return [];
};

// Көріністер арасы: маска арқылы ашылу (шеңбер / диагональ / жүрекше шеңбер)
const reveal = (i: number, k: number): React.CSSProperties => {
	if (k >= 1) return {};
	if (i % 3 === 1) return {clipPath: `circle(${k * 1250}px at 540px 1000px)`};
	if (i % 3 === 2) { const x = -30 + k * 160; return {clipPath: `polygon(-5% 0, ${x}% 0, ${x - 30}% 100%, -5% 100%)`}; }
	const x = 130 - k * 160;
	return {clipPath: `polygon(105% 0, ${x}% 0, ${x + 30}% 100%, 105% 100%)`};
};

const Scene: React.FC<{i: number; id: string; start: number; dur: number; seg: Seg}> = ({i, id, start, dur, seg}) => {
	const t = useCurrentFrame() / FPS;
	const gt = start + t;
	const Comp = SCENES[id];
	const ctx: SceneCtx = {t, dur, wt: makeWt(seg), mouth: mouthAt(Math.round(gt * FPS)), gt};
	const k = i === 0 ? 1 : ramp(t, 0, OVER, easeIO);
	return <AbsoluteFill style={{overflow: 'hidden', ...reveal(i, k)}}><Comp c={ctx} /></AbsoluteFill>;
};

export const Uiqy: React.FC = () => {
	useFonts();
	useArabic();
	const t = useCurrentFrame() / FPS;
	return (
		<AbsoluteFill style={{background: '#1D1647'}}>
			{ST.map(({seg, start, end}, i) => (
				<Sequence key={seg.id} from={Math.round(start * FPS)} durationInFrames={Math.round((end - start) * FPS)}>
					<Scene i={i} id={seg.id} start={start} dur={end - start} seg={seg} />
				</Sequence>
			))}
			<Subtitles t={t} />
			{T.audio ? <Html5Audio src={staticFile(T.audio)} /> : null}
			{ST.flatMap(({seg, start, end}, i) => {
				const fx = sfxFor(seg.id, makeWt(seg), end - start);
				if (i > 0) fx.push([0, 'whoosh', 0.1]);
				if (seg.id !== 's1') fx.push([0, 'night', 0.05, end - start]);
				return fx.map((x, j) => (
					<Sequence key={seg.id + j} from={Math.max(0, Math.round((start + x[0]) * FPS))} durationInFrames={Math.round((x[3] ?? 1.6) * FPS)}>
						<Html5Audio src={staticFile(`sfx/${x[1]}.wav`)} volume={x[2]} />
					</Sequence>
				));
			})}
		</AbsoluteFill>
	);
};
