import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Html5Audio, continueRender, delayRender, Sequence, staticFile, useCurrentFrame} from 'remotion';
import timing from './timing.json';
import {AR, SCENES} from './scenes';
import {FONT, FPS, SceneCtx, easeIO, ramp, sp} from '../lib';
import {useFonts} from '../Main';

type Word = {text: string; start: number; end: number; kw: boolean};
type Seg = {id: string; w0: number; w1: number; start: number; end: number; from: number};
const T = timing as unknown as {duration: number; audio: string | null; words: Word[]; segments: Seg[]; amp: number[]};
export const ashuFrames = () => Math.ceil(T.duration * FPS);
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

export const useArabic = () => {
	const [h] = useState(() => delayRender('amiri'));
	useEffect(() => {
		new FontFace(AR, `url(${staticFile('fonts/amiri-arabic-700-normal.woff2')})`, {weight: '700'}).load().then((f) => { document.fonts.add(f); continueRender(h); });
	}, [h]);
};

type Fx = [number, string, number, number?];
const keys = (a: number, b: number, v = 0.16): Fx[] => Array.from({length: Math.floor((b - a) / 0.095)}).map((_, i): Fx => [a + i * 0.095 + (i % 3) * 0.012, i % 2 ? 'key' : 'key2', v, 0.2]);
const sfxFor = (id: string, wt: (n: string, k?: number) => number, dur: number): Fx[] => {
	switch (id) {
		case 'intro': return [[0.12, 'buzz', 0.3], [0.2, 'notif', 0.2], [0.85, 'whoosh', 0.16], [0.95, 'rumble', 0.2], [1.15, 'thud', 0.16], [1.3, 'buzz', 0.12, 0.4], [1.5, 'thud', 0.18]];
		case 'stop': { const s = wt('исламда') - 0.3; return [...keys(0.15, s - 0.6), [s - 0.55, 'whoosh', 0.12], [s, 'stop', 0.3], [s + 0.8, 'whoosh', 0.07], [s + 1.3, 'pop', 0.16]]; }
		case 'pana': return [[0.15, 'pop', 0.14], [wt('алладан') - 0.05, 'pop', 0.1], [wt('ағузу') - 0.5, 'whoosh', 0.09], [wt('деп'), 'chime', 0.08]];
		case 'sit': return [[0.15, 'pop', 0.14], [0.35, 'pop', 0.1], [wt('отырыңыз') - 0.1, 'cloth', 0.16], [wt('отырыңыз') + 0.65, 'thud', 0.16], [wt('отырыңыз') + 0.8, 'down', 0.12]];
		case 'lie': return [[0.15, 'pop', 0.14], [wt('жатыңыз') - 0.7, 'cloth', 0.2], [wt('жатыңыз') + 0.45, 'cloth', 0.2], [wt('жатыңыз') + 0.5, 'down', 0.1], [wt('жатыңыз') + 1.4, 'puff', 0.12]];
		case 'wait': return [[0.15, 'pop', 0.14], ...[0, 1, 2, 3].map((i): Fx => [wt('ауыр') - 0.35 + i * 0.22, 'pop', 0.13]), ...[0, 1, 2, 3].map((i): Fx => [wt('асықпаңыз') + 0.15 + i * 0.22, 'puff', 0.08, 0.5]), [wt('үндемей'), 'whoosh', 0.12], ...[0, 1, 2, 3].map((i): Fx => [wt('уақыт') + i * 0.5, 'tick', 0.1]), [wt('уақыт') + 0.75, 'thud', 0.13]];
		case 'strong': return [[0.1, 'chime', 0.09], [wt('шынайы') - 0.5, 'whoosh', 0.1], [wt('шынайы') + 0.35, 'thud', 0.13], [wt('шынайы') + 0.6, 'pop', 0.13], [wt('жеңген') + 0.1, 'pop', 0.13], [wt('ашуланған'), 'puff', 0.12], [wt('өзін'), 'sparkle', 0.14], [wt('өзін') + 0.5, 'chime', 0.1]];
		case 'heart': { const m = dur - 0.45 - 1.95; return [[0.1, 'pop', 0.14], [wt('сәттік'), 'whoosh', 0.1], [wt('сәттік') + 0.42, 'crack', 0.22], [wt('бұзуы'), 'crack', 0.32], [m, 'pop', 0.14], [m + 0.9, 'sparkle', 0.16], [m + 1.0, 'chime', 0.12]]; }
		case 'final': return [...Array.from({length: 7}).map((_, i): Fx => [0.35 + i * 0.1, 'key', 0.15, 0.2]), ...keys(1.15, 2.05, 0.13), [2.2, 'click', 0.16], [2.3, 'sent', 0.2], [wt('ашуыңызды') - 0.1, 'whoosh', 0.09], [wt('өзіңізді') + 0.5, 'sparkle', 0.14], [wt('жеңіңіз') + 0.5, 'chime', 0.1]];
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

export const Ashu: React.FC = () => {
	useFonts();
	useArabic();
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
