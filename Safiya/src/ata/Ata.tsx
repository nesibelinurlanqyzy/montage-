import React from 'react';
import {AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import timing from './timing.json';
import {SCENES} from './scenes';
import {FONT, FPS, SceneCtx, easeIO, ramp, sp} from '../lib';
import {useFonts} from '../Main';

type Word = {text: string; start: number; end: number; kw: boolean};
type Seg = {id: string; w0: number; w1: number; start: number; end: number; from: number};
const T = timing as unknown as {duration: number; audio: string | null; words: Word[]; segments: Seg[]; amp: number[]};
export const ataFrames = () => Math.ceil(T.duration * FPS);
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
					<span key={i} style={{fontFamily: FONT, fontWeight: 900, fontSize: c.w.some((q) => T.words[q].text.length > 18) ? 56 : 64, lineHeight: 1.18, color: w.kw ? '#FFD45C' : '#FFFFFF', WebkitTextStroke: '11px #16294A', paintOrder: 'stroke fill', opacity: said ? 1 : 0.55, transform: `scale(${active ? 1 + 0.1 * (2 - pk) * 0.5 : 1})`, display: 'inline-block', textShadow: '0 6px 10px rgba(0,0,0,0.25)'}}>
						{w.text.replace('—', '–')}
					</span>
				);
			})}
		</div>
	);
};

type Fx = [number, string, number, number?];
const sfxFor = (id: string, wt: (n: string, k?: number) => number, dur: number): Fx[] => {
	switch (id) {
		case 'intro': return [...[0.05, 0.35, 0.75, 1.05, 1.5, 1.95].map((x): Fx => [x, 'pop', 0.13]), ...Array.from({length: 14}).map((_, i): Fx => [0.1 + i * 0.17, i % 2 ? 'key' : 'key2', 0.09, 0.2])];
		case 'chat': { const c = wt('ал') - 0.25, k = wt('кейін'), m = wt('саламыз') + 0.45; return [...[0.15, 0.55, 0.95, 1.35, 1.75, 2.15].map((x): Fx => [x, 'pop', 0.12]), [c + 0.05, 'ring', 0.15, k - c + 0.05], [c + 0.1, 'buzz', 0.16], [c + 0.9, 'buzz', 0.12], [k + 0.14, 'click', 0.2], [k + 0.45, 'whoosh', 0.07], [m, 'whoosh', 0.1], [m + 0.8, 'pop', 0.1], [m + 0.6, 'down', 0.09]]; }
		case 'four': return [0, 1, 2, 3].map((i): Fx => [wt('төрт') + 0.05 + i * 0.2, 'pop', 0.15]).concat([[wt('төрт'), 'sparkle', 0.12]]);
		case 's1': return [[0.15, 'pop', 0.14], [wt('қойып') + 0.05, 'thud', 0.16], [wt('қойып') + 0.35, 'steps', 0.13, 1.0], [wt('отырыңыз') + 0.35, 'cloth', 0.18], [wt('отырыңыз') + 0.9, 'chime', 0.09]];
		case 's2': { const e = wt('сұраңыз') + 0.45; return [[0.15, 'pop', 0.14], [0.35, 'clink', 0.1], [wt('күніңіз') - 0.1, 'pop', 0.12], [e, 'pop', 0.14], [e + 0.2, 'pop', 0.09], [e + 0.95, 'pop', 0.09], [e + 1.7, 'pop', 0.1], [e + 1.9, 'sparkle', 0.1]]; }
		case 's3': return [[0.15, 'pop', 0.14], [0, 'water', 0.07, Math.min(5.5, dur)], [0, 'bubbles', 0.07, Math.min(5.5, dur)], [0.4, 'steps', 0.12, 1.0], [wt('айтқызбай') + 1.9, 'clink', 0.13], [wt('айтқызбай') + 3.15, 'clink', 0.13], [wt('көмектесіңіз') + 0.5, 'sparkle', 0.1]];
		case 's4': return [[0.15, 'pop', 0.14], [wt('рақмет') + 0.15, 'steps', 0.12, 1.0], [wt('жақсы') + 0.3, 'cloth', 0.18], [wt('жақсы') + 0.5, 'chime', 0.12], [wt('жақсы') + 0.7, 'sparkle', 0.12]];
		case 'call': return [[0.1, 'whoosh', 0.08], [wt('қазір') + 0.1, 'click', 0.12], [wt('қоңырау') - 0.1, 'ring', 0.09, 0.75], [wt('қоңырау') + 0.65, 'chime', 0.11]];
		case 'minute': return [[0.1, 'pop', 0.12], ...[0, 1, 2, 3].map((i): Fx => [wt('бір') - 0.35 + i * 0.35, 'tick', 0.13]), [wt('үлкен') - 0.35, 'whoosh', 0.12], [wt('үлкен') + 0.1, 'sparkle', 0.17], [wt('үлкен') + 0.35, 'chime', 0.13]];
		case 'final': return [[0.05, 'steps', 0.11, 0.8], [0.95, 'pop', 0.13], ...[0, 1, 2].map((i): Fx => [wt('видеоны') + i * 0.3, 'sent', 0.1]), [wt('жіберіңіз') + 0.7, 'sparkle', 0.13], [wt('жіберіңіз') + 1.1, 'chime', 0.11]];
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

export const Ata: React.FC = () => {
	useFonts();
	const t = useCurrentFrame() / FPS;
	return (
		<AbsoluteFill style={{background: '#16294A'}}>
			{ST.map(({seg, start, end}, i) => (
				<Sequence key={seg.id} from={Math.round(start * FPS)} durationInFrames={Math.round((end - start) * FPS) + (i === ST.length - 1 ? 3 : 0)}>
					<Scene i={i} id={seg.id} start={start} dur={end - start} seg={seg} />
				</Sequence>
			))}
			<Subtitles t={t} />
			{T.audio ? <Html5Audio src={staticFile(T.audio)} /> : null}
			{ST.flatMap(({seg, start, end}, i) => {
				const fx = sfxFor(seg.id, makeWt(seg), end - start);
				if (i > 0) fx.push([0, 'whoosh', 0.1]);
				fx.push([0, 'birds', 0.03, Math.min(9, end - start)]);
				return fx.map((x, j) => (
					<Sequence key={seg.id + j} from={Math.max(0, Math.round((start + x[0]) * FPS))} durationInFrames={Math.round((x[3] ?? 1.6) * FPS)}>
						<Html5Audio src={staticFile(`sfx/${x[1]}.wav`)} volume={x[2]} />
					</Sequence>
				));
			})}
		</AbsoluteFill>
	);
};
