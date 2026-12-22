import React from 'react';
import {AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import timing from './timing.json';
import {SCENES} from './scenes';
import {FONT, FPS, SceneCtx, easeIO, ramp, sp} from '../lib';
import {useFonts} from '../Main';

type Word = {text: string; start: number; end: number; kw: boolean};
type Seg = {id: string; w0: number; w1: number; start: number; end: number; from: number};
const T = timing as unknown as {duration: number; audio: string | null; words: Word[]; segments: Seg[]; amp: number[]};
export const sadaqaFrames = () => Math.ceil(T.duration * FPS);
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
			if (tx === '—') { cur.push(k); continue; }
			if (cur.length && (len + tx.length > 19 || cur.filter((x) => T.words[x].text !== '—').length >= 3)) flush();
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
					<span key={i} style={{fontFamily: FONT, fontWeight: 900, fontSize: 64, lineHeight: 1.18, color: w.kw ? '#FFD45C' : '#FFFFFF', WebkitTextStroke: '11px #1E3A2A', paintOrder: 'stroke fill', opacity: said ? 1 : 0.55, transform: `scale(${active ? 1 + 0.1 * (2 - pk) * 0.5 : 1})`, display: 'inline-block', textShadow: '0 6px 10px rgba(0,0,0,0.25)'}}>
						{w.text.replace('—', '–')}
					</span>
				);
			})}
		</div>
	);
};

type Fx = [number, string, number, number?];
const sfxFor = (id: string, wt: (n: string, k?: number) => number): Fx[] => {
	const title: Fx[] = id[0] === 's' ? [[0.25, 'pop', 0.14], [wt('садақа') - 0.05, 'chime', 0.12]] : [];
	switch (id) {
		case 'intro': return [[0.35, 'pop', 0.18], [0.95, 'pop', 0.16], ...[0, 1, 2, 3, 4, 5].map((i): Fx => [Math.max(0.5, wt('тиын') - 0.45) + i * 0.09, 'coin', 0.09]), [wt('садақа') - 0.2, 'whoosh', 0.14], [wt('білесіз'), 'pop', 0.18]];
		case 'hook': return [[0.05, 'pop', 0.14], [0.35, 'chime', 0.13], [0.65, 'pop', 0.14], [wt('шектелмейді') - 0.1, 'whoosh', 0.1], [wt('шектелмейді') + 0.35, 'sparkle', 0.14]];
		case 's1': return [...title, [0.05, 'steps', 0.13, 0.95], [wt('күлімсіреу') + 0.25, 'pop', 0.14], [wt('күлімсіреу') + 0.9, 'sparkle', 0.13]];
		case 's2': return [...title, [0, 'steps', 0.12, 0.75], [1.25, 'pop', 0.15], [wt('көңілін') - 0.1, 'pop', 0.15], [wt('көңілін') + 0.75, 'sparkle', 0.12]];
		case 's3': return [...title, [0, 'steps', 0.13, 4.6], [wt('көмектесу') - 0.3, 'rustle', 0.16], [wt('көмектесу') + 0.3, 'sparkle', 0.11]];
		case 's4': return [...title, [0, 'steps', 0.12, 0.9], [wt('бағыт') - 0.45, 'whoosh', 0.12], ...[0, 1, 2, 3].map((i): Fx => [wt('бағыт') + 0.2 + i * 0.25, 'tick', 0.08]), [wt('бағыт') + 1.0, 'pop', 0.18]];
		case 's5': return [...title, ...([[0, 'steps', 0.13, 0.85], [0.85, 'pop', 0.16], [1.8, 'rustle', 0.2], [2.4, 'steps', 0.13, 0.75], [3.72, 'thud', 0.22], [3.72, 'rustle', 0.12], [4.85, 'chime', 0.12]] as Fx[]).map((x): Fx => [x[0] / 1.22, x[1], x[2], x[3]])];
		case 's6': return [...title, [0.05, 'thud', 0.12], [wt('татуластыру') + 0.05, 'whoosh', 0.12], [wt('татуластыру') + 0.65, 'pop', 0.18], [wt('татуластыру') + 0.8, 'sparkle', 0.14]];
		case 'joy': return [[0.55, 'pop', 0.14], [wt('жақсылық') + 0.3, 'whoosh', 0.1], [wt('үлкен') - 0.05, 'sparkle', 0.16]];
		case 'final': return [...[0, 1, 2, 3, 4, 5].map((i): Fx => [0.15 + i * 0.22, 'pop', 0.1]), [wt('бай'), 'chime', 0.1], [wt('ал'), 'pop', 0.14], [wt('жіберіп') + 0.35, 'whoosh', 0.14], [wt('еске'), 'sparkle', 0.12]];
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

export const Sadaqa: React.FC = () => {
	useFonts();
	const t = useCurrentFrame() / FPS;
	return (
		<AbsoluteFill style={{background: '#F4E8D3'}}>
			{ST.map(({seg, start, end}, i) => (
				<Sequence key={seg.id} from={Math.round(start * FPS)} durationInFrames={Math.round((end - start) * FPS)}>
					<Scene i={i} id={seg.id} start={start} dur={end - start} seg={seg} />
				</Sequence>
			))}
			<Subtitles t={t} />
			{T.audio ? <Html5Audio src={staticFile(T.audio)} /> : null}
			{ST.flatMap(({seg, start, end}, i) => {
				const fx = sfxFor(seg.id, makeWt(seg));
				if (i > 0) fx.push([0, 'whoosh', 0.13]);
				if (seg.id[0] === 's') fx.push([0.1, 'birds', 0.07, end - start]);
				return fx.map((x, j) => (
					<Sequence key={seg.id + j} from={Math.max(0, Math.round((start + x[0]) * FPS))} durationInFrames={Math.round((x[3] ?? 1.6) * FPS)}>
						<Html5Audio src={staticFile(`sfx/${x[1]}.wav`)} volume={x[2]} />
					</Sequence>
				));
			})}
		</AbsoluteFill>
	);
};
