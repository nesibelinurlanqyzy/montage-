import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Html5Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import timing from './timing.json';
import {SCENES} from './scenes';
import {FONT, FPS, SceneCtx, ease, ramp, sp} from './lib';
import {C} from './Safiya';

type Word = {text: string; start: number; end: number; kw: boolean};
type Seg = {id: string; w0: number; w1: number; start: number; end: number};
const T = timing as unknown as {duration: number; audio: string | null; words: Word[]; segments: Seg[]; amp: number[]};

export const TAIL = 1.2;
export const totalFrames = () => Math.ceil((T.duration + TAIL) * FPS);

const OVER = 0.3;
const sceneTimes = () =>
	T.segments.map((s, i) => {
		const start = i === 0 ? 0 : s.start - 0.2;
		const next = i + 1 < T.segments.length ? T.segments[i + 1].start - 0.2 : T.duration + TAIL;
		return {seg: s, start, end: next + (i + 1 < T.segments.length ? OVER : 0)};
	});

const clean = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const makeWt = (seg: Seg, start: number) => (needle: string, nth = 0) => {
	const n = clean(needle);
	let hit = 0;
	for (let k = seg.w0; k <= seg.w1; k++) {
		if (clean(T.words[k].text).startsWith(n)) {
			if (hit === nth) return T.words[k].start - start;
			hit++;
		}
	}
	return 0;
};

export const useFonts = () => {
	const [h] = useState(() => delayRender('fonts'));
	useEffect(() => {
		const faces = [
			new FontFace(FONT, `url(${staticFile('fonts/Montserrat-Black.ttf')})`, {weight: '900'}),
			new FontFace(FONT, `url(${staticFile('fonts/Montserrat-ExtraBold.ttf')})`, {weight: '800'}),
			new FontFace(FONT, `url(${staticFile('fonts/Montserrat-Bold.ttf')})`, {weight: '700'}),
		];
		Promise.all(faces.map((f) => f.load().then((ff) => document.fonts.add(ff)))).then(() => continueRender(h));
	}, [h]);
};

const mouthAt = (frame: number) => {
	const a = T.amp;
	const v = ((a[frame] ?? 0) * 2 + (a[frame - 1] ?? 0) + (a[frame + 1] ?? 0)) / 4;
	return Math.min(1, v * 1.25);
};

// ---------- Субтитр ----------
type Chunk = {w: number[]; start: number; end: number};
const chunks = (): Chunk[] => {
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
			if (tx === '—') {
				cur.push(k);
				continue;
			}
			if (cur.length && (len + tx.length > 19 || cur.filter((x) => T.words[x].text !== '—').length >= 3)) flush();
			cur.push(k);
			len += tx.length + 1;
			if (/[.?!,]$/.test(tx)) flush();
		}
		flush();
	});
	return out.map((c, i) => ({...c, end: i + 1 < out.length ? Math.min(out[i + 1].start, c.end + 0.6) : c.end + 0.8}));
};
const CH = chunks();

const Subtitles: React.FC<{t: number}> = ({t}) => {
	const c = CH.find((x) => t >= x.start - 0.06 && t < x.end);
	if (!c) return null;
	const k = sp(t, c.start - 0.06, 12, 220);
	return (
		<div style={{position: 'absolute', top: 1335, left: 70, right: 150, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignContent: 'flex-start', gap: '0 26px', transform: `translateY(${(1 - k) * 24}px)`, opacity: Math.min(1, k * 1.4)}}>
			{c.w.map((i) => {
				const w = T.words[i];
				const said = t >= w.start - 0.02;
				const active = said && t < w.end + 0.05;
				const pk = active ? sp(t, w.start - 0.02, 10, 260) : 1;
				const col = w.kw ? '#FFD45C' : '#FFFFFF';
				return (
					<span
						key={i}
						style={{
							fontFamily: FONT, fontWeight: 900, fontSize: 64, lineHeight: 1.18, color: col,
							WebkitTextStroke: '11px #1E3A2A', paintOrder: 'stroke fill',
							opacity: said ? 1 : 0.55,
							transform: `scale(${active ? 1 + 0.1 * (2 - pk) * 0.5 : 1})`,
							display: 'inline-block',
							textShadow: '0 6px 10px rgba(0,0,0,0.25)',
						}}
					>
						{w.text.replace('—', '–')}
					</span>
				);
			})}
		</div>
	);
};

// ---------- Дыбыс эффектілері ----------
type Fx = {at: number; name: string; vol: number; dur?: number};
const sfxFor = (id: string, wt: (n: string) => number): Fx[] => {
	const L = (at: number, name: string, vol = 0.22, dur?: number): Fx => ({at, name, vol, dur});
	const badge = [L(0.05, 'pop', 0.18)];
	switch (id) {
		case 'intro': return [0.7, 0.95, 1.2, 1.45, 1.7, 1.95].map((a) => L(a, 'pop', 0.16)).concat([L(0.0, 'whoosh', 0.2), L(wt('білесіз'), 'pop', 0.2)]);
		case 'title': return [L(0.35, 'chime', 0.18), ...[0, 1, 2, 3, 4, 5, 6].map((i) => L(0.6 + i * 0.08, 'tick', 0.1))];
		case 's1': return [...badge, L(0.15, 'tick', 0.15), L(0.45, 'water', 0.2, 2.8), L(1.1, 'bubbles', 0.14), L(wt('қолыңызды'), 'pop', 0.16)];
		case 's2': return [...badge, L(0.4, 'clink', 0.12), L(0.8, 'clink', 0.1), L(wt('Бисмилләһ'), 'chime', 0.16)];
		case 's3': return [...badge, L(0.6, 'clink', 0.14), L(1.6, 'pop', 0.18)];
		case 's4': return [...badge, L(wt('жақын'), 'pop', 0.16), L(wt('жақын') + 0.8, 'clink', 0.1)];
		case 's5': return [...badge, L(1.8, 'clink', 0.12), L(2.2, 'pop', 0.16), L(wt('Пайғамбарымыз') - 0.2, 'whoosh', 0.14), L(wt('ұнаса'), 'tick', 0.12), L(wt('ұнамаса'), 'tick', 0.12), L(wt('жамандамаған'), 'tick', 0.12)];
		case 's6': return [...badge, L(0.05, 'whoosh', 0.14), L(0.9, 'pop', 0.16), L(1.2, 'pop', 0.16), L(wt('мөлшерде'), 'chime', 0.12)];
		case 's7': return [...badge, L(0.95, 'clink', 0.14), L(wt('Әлхамдулилләһ'), 'chime', 0.18)];
		case 'outro': return [L(0.3, 'pop', 0.14), L(wt('ұмытпайық'), 'pop', 0.16)];
		case 'final': return [...[0, 1, 2, 3, 4, 5, 6].map((i) => L(0.45 + i * 0.16, 'tick', 0.12)), L(wt('нешеуін'), 'pop', 0.18), L(wt('Пікірге'), 'pop', 0.18), L(wt('бөлісіңіз'), 'pop', 0.18)];
	}
	return [];
};

const SceneWrap: React.FC<{i: number; id: string; start: number; dur: number; seg: Seg}> = ({i, id, start, dur, seg}) => {
	const f = useCurrentFrame();
	const t = f / FPS;
	const gt = start + t;
	const Comp = SCENES[id];
	const wt = makeWt(seg, start);
	const ctx: SceneCtx = {t, dur, wt, mouth: mouthAt(Math.round(gt * FPS)), gt};
	const k = i === 0 ? 1 : ramp(t, 0, OVER, ease);
	const dir = i % 2 ? 1 : -1;
	return (
		<AbsoluteFill style={{opacity: k, transform: `translateX(${(1 - k) * 120 * dir}px) scale(${1 + (1 - k) * 0.04})`, overflow: 'hidden'}}>
			<Comp c={ctx} />
		</AbsoluteFill>
	);
};

export const Main: React.FC<{preview?: boolean}> = () => {
	useFonts();
	const f = useCurrentFrame();
	const t = f / FPS;
	const st = sceneTimes();
	return (
		<AbsoluteFill style={{background: '#F4E8D3'}}>
			{st.map(({seg, start, end}, i) => (
				<Sequence key={seg.id} from={Math.round(start * FPS)} durationInFrames={Math.max(1, Math.round((end - start) * FPS))}>
					<SceneWrap i={i} id={seg.id} start={start} dur={end - start} seg={seg} />
				</Sequence>
			))}
			<Subtitles t={t} />
			{T.audio ? <Html5Audio src={staticFile(T.audio)} /> : null}
			{st.flatMap(({seg, start}, i) => {
				const wt = makeWt(seg, start);
				const fx = sfxFor(seg.id, wt);
				if (i > 0) fx.push({at: 0, name: 'whoosh', vol: 0.16});
				return fx.map((x, j) => (
					<Sequence key={seg.id + j} from={Math.max(0, Math.round((start + x.at) * FPS))} durationInFrames={Math.round((x.dur ?? 1.8) * FPS)}>
						<Html5Audio src={staticFile(`sfx/${x.name}.wav`)} volume={x.vol} />
					</Sequence>
				));
			})}
		</AbsoluteFill>
	);
};

export const sceneStarts = () => sceneTimes().map((s) => ({id: s.seg.id, start: s.start, end: s.end}));
