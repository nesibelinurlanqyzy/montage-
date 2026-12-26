import React from 'react';
import {AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import timing from './timing.json';
import {SCENES} from './scenes';
import {FONT, FPS, SceneCtx, easeIO, ramp, sp} from '../lib';
import {useFonts} from '../Main';

type Word = {text: string; start: number; end: number; kw: boolean};
type Seg = {id: string; w0: number; w1: number; start: number; end: number; from: number};
const T = timing as unknown as {duration: number; audio: string | null; words: Word[]; segments: Seg[]; amp: number[]};
export const jeliFrames = () => Math.ceil(T.duration * FPS);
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
const keys = (a: number, b: number, v = 0.16): Fx[] => Array.from({length: Math.floor((b - a) / 0.095)}).map((_, i): Fx => [a + i * 0.095 + (i % 3) * 0.012, i % 2 ? 'key' : 'key2', v, 0.2]);
const sfxFor = (id: string, wt: (n: string, k?: number) => number, dur: number): Fx[] => {
	switch (id) {
		case 'hook': { const a = wt('күнә') - 0.1, r = wt('мүмкін') - 0.05, b = wt('бе') + 0.2, f = wt('бес') - 0.05; return [[0.2, 'notif', 0.12], [a, 'whoosh', 0.1], ...[0, 2, 4, 6].map((i): Fx => [a + 0.15 + i * 0.07, 'pop', 0.09]), [r, 'buzz', 0.16, 0.6], [r + 0.05, 'notif', 0.12], [r + 0.45, 'pop', 0.12], [b, 'whoosh', 0.09], ...[0, 1, 2, 3, 4].map((i): Fx => [f + i * 0.13, 'pop', 0.11])]; }
		case 'mock': { const b = wt('келемеждеп') + 0.35, k = wt('пікір'); return [[0.15, 'pop', 0.13], [0.6, 'sparkle', 0.08], [wt('сырт') - 0.05, 'notif', 0.12], [wt('киімін'), 'notif', 0.09], [wt('өмірін'), 'pop', 0.1], [wt('өмірін') + 0.26, 'pop', 0.09], [b, 'whoosh', 0.08], [k, 'crack', 0.22], [k + 0.35, 'down', 0.09]]; }
		case 'ghibat': { const b = wt('кемшіліктерін') + 0.15, d = wt('айтқаныңыз') - 0.12; return [[0.15, 'pop', 0.13], [wt('құрбыларыңызбен') - 0.35, 'sent', 0.14], [wt('жеке') - 0.1, 'pop', 0.13], [wt('басқа') - 0.05, 'sent', 0.12], [wt('адамның') + 0.1, 'notif', 0.09], [b, 'whoosh', 0.09], [b + 0.4, 'pop', 0.1], [d, 'whoosh', 0.07], [wt('рас') - 0.1, 'pop', 0.12], [wt('ғайбат', 1) + 0.05, 'thud', 0.13]]; }
		case 'fake': { const p = wt('тарату') - 0.25, b = wt('тарату') + 0.12, x = wt('жібермес') - 0.35, d = wt('оның') - 0.1, n = wt('жеткізіңіз') + 0.35; return [[0.1, 'buzz', 0.05, 0.45], [0.15, 'notif', 0.09], [wt('тексерілмеген'), 'pop', 0.1], [p, 'click', 0.18], [b, 'sent', 0.16], ...[0, 1, 2].map((i): Fx => [b + 0.62 + i * 0.07, 'pop', 0.1]), ...[0, 2, 4, 6, 8].map((i): Fx => [x + 0.38 + i * 0.04, 'pop', 0.09]), [d, 'whoosh', 0.08], [wt('рас'), 'thud', 0.16], [wt('екеніне') + 0.15, 'stop', 0.1], [n, 'chime', 0.09]]; }
		case 'suspect': { const b = wt('жасау') + 0.12; return [[0.15, 'pop', 0.12], [wt('біреудің') - 0.15, 'whoosh', 0.14], [wt('оның') - 0.35, 'bubbles', 0.1, 0.8], [wt('дәлелсіз') - 0.15, 'bubbles', 0.1, 0.8], [b, 'whoosh', 0.09], [b + 0.75, 'pop', 0.1], [b + 1.15, 'pop', 0.13], [b + 1.25, 'clink', 0.1], [b + 1.4, 'puff', 0.08], [b + 1.5, 'sparkle', 0.1]]; }
		case 'spy': { const n = wt('өзгенің') - 0.2, s = wt('рұқсатсыз'), k = wt('іздеу') + 0.1; return [[n, 'buzz', 0.1, 0.7], [n + 0.03, 'notif', 0.11], [wt('басқа') + 0.1, 'cloth', 0.1], [s, 'thud', 0.13], [s + 0.3, 'click', 0.2], [k, 'cloth', 0.09], [k + 0.4, 'chime', 0.09]]; }
		case 'human': { const h = wt('жүрегі') - 0.15; return [...[0, 1, 2, 3, 4, 5].map((i): Fx => [0.05 + i * 0.12, 'pop', 0.08]), [h, 'whoosh', 0.07], [h + 0.5, 'sparkle', 0.12], [wt('бар'), 'chime', 0.1]]; }
		case 'final': { const u = wt('бөліспес') - 0.1, b = wt('әлеуметтік') - 0.2; return [...keys(0.55, 1.2), ...keys(1.3, 2.35), [2.5, 'click', 0.16], [2.65, 'sent', 0.18], [2.8, 'sparkle', 0.1], [u + 0.35, 'pop', 0.12], [wt('тексеріңіз'), 'pop', 0.11], [b, 'whoosh', 0.08], [wt('мұсылмандық') - 0.05, 'pop', 0.1], [Math.min(wt('сақтайық') + 0.75, dur - 1.6), 'chime', 0.1]]; }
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

export const Jeli: React.FC = () => {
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
				return fx.map((x, j) => (
					<Sequence key={seg.id + j} from={Math.max(0, Math.round((start + x[0]) * FPS))} durationInFrames={Math.round((x[3] ?? 1.6) * FPS)}>
						<Html5Audio src={staticFile(`sfx/${x[1]}.wav`)} volume={x[2]} />
					</Sequence>
				));
			})}
		</AbsoluteFill>
	);
};
