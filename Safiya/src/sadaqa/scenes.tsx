import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../Safiya';
import {BigText, Cam, Check, Chip, FONT, H, PopIn, SceneCtx, W, clamp01, easeIO, lerp, ramp, sp} from '../lib';
import {LOOKS, P2, Person, PersonProps, REST_LH, REST_RH, mix2, neckY} from './rig';
import {Bench, Branch, Bubble, Coin, Glow, GroceryBag, HeartFlow, HeartShape, Park, Petals, PhoneMap, Pram, Rise, Street, Wallet, WarmBg, rnd} from './world';

const MAROON = '#5A1F28';
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
	<svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute', inset: 0}}>{children}</svg>
);
const S: React.FC<Omit<PersonProps, 'who'>> = (p) => <Person who={LOOKS.safiya} {...p} />;

// Көрініс тақырыбы: «КҮЛІМСІРЕУ — САДАҚА» + хадис дереккөзі
const Head2: React.FC<{c: SceneCtx; text: string; size: number; src: string}> = ({c, text, size, src}) => {
	const ts = c.wt('садақа');
	return (
		<>
			<BigText t={c.t} at={0.25} text={text} top={205} size={size} />
			<BigText t={c.t} at={ts - 0.05} text="— САДАҚА" top={205 + size * 1.08} size={98} color="#FFD45C" />
			<Chip t={c.t} at={0.7} text={src} top={205 + size * 1.08 + 122} />
		</>
	);
};
// Қозғалыс: a секундтан b секундқа x0→x1, жүріп өткен жолы мен қадам күші
const walk = (t: number, a: number, b: number, x0: number, x1: number) => {
	const k = clamp01((t - a) / (b - a));
	const e = k < 0.82 ? k * 1.1 : 0.902 + (1 - 0.902) * Math.sin(((k - 0.82) / 0.18) * (Math.PI / 2)); // соңында жұмсақ тоқтау
	const x = lerp(x0, x1, Math.min(1, e));
	return {x, dist: Math.abs(x - x0), stride: Math.min(ramp(t, a, a + 0.15), 1 - ramp(t, b - 0.28, b)), dir: (x1 > x0 ? 1 : -1) as 1 | -1};
};
// Қол бұлғау
const wave = (t: number, k: number, side: 1 | -1): P2 => mix2(side < 0 ? REST_RH : REST_LH, {x: side * (150 + Math.sin(t * 11) * 26), y: -70}, k);

// ============ INTRO ============
const Intro: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, wt, mouth} = c;
	const open = sp(t, 0.35, 12, 120);
	const tt = wt('тиын');
	const ts = wt('садақа');
	const tq = wt('білесіз');
	const zin = ramp(t, 0.15, 0.95, easeIO) - ramp(t, ts - 0.25, ts + 0.45, easeIO);
	const ask = ramp(t, ts, ts + 0.5, easeIO);
	const shake = t > 0.9 && t < ts - 0.2 ? Math.sin(t * 26) * 7 * ramp(t, 0.9, 1.1) * (1 - ramp(t, 1.5, 1.8)) : 0;
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={lerp(1, 1.75, zin)} cx={540} cy={lerp(960, 985, zin)}>
					<WarmBg t={t} rays={0.5} cy={900} />
					<S x={540} gy={1330} s={1.18} t={t} mouth={mouth} look={0} headTilt={lerp(-5, 5, ask)} expr={ask > 0.3 ? 'smile' : 'soft'}
						rh={mix2({x: -98, y: 172}, {x: -150, y: 40}, ask)} rOpen={ask > 0.5} lh={{x: lerp(98, 128, ask), y: 172}} lOpen
						front={undefined}
					/>
					<g transform={`translate(${540 + shake + ask * 86} ${neckY(LOOKS.safiya, 1330, 1.18) + 1.18 * 178}) rotate(${shake * 0.6}) scale(${1.05 - ask * 0.25})`}><Wallet open={open} />
						{/* іші бос: күбір мен шаң */}
						{t > 0.7 && t < ts + 0.3 ? Array.from({length: 5}).map((_, i) => { const p = ((t - 0.7) * 0.8 + i * 0.2) % 1; return <circle key={i} cx={(rnd(i) - 0.5) * 110 + Math.sin(t * 3 + i) * 10} cy={-50 - p * 110} r={5 + rnd(i + 3) * 6} fill="#C9A77F" opacity={(1 - p) * 0.7} />; }) : null}
					</g>
					{/* сұрақ белгісі */}
					<PopIn t={t} at={0.95} x={540} y={890} out={ts - 0.3}><text textAnchor="middle" y={40} fontFamily={FONT} fontWeight={900} fontSize={130} fill="#FFD45C" stroke={MAROON} strokeWidth={14} paintOrder="stroke">?</text></PopIn>
					{/* теңгелер */}
					{[[-230, 850], [-190, 1050], [230, 850], [190, 1060], [-250, 690], [250, 690]].map(([x, y], i) => {
						const a = Math.max(0.5, tt - 0.45) + i * 0.09;
						const k = sp(t, a, 9, 170);
						const out = ramp(t, ts - 0.1 + i * 0.04, ts + 0.5 + i * 0.04, (v) => v * v);
						return k > 0 && out < 1 ? <g key={i} transform={`translate(${540 + x * (0.6 + 0.4 * k)} ${y + Math.sin(t * 3 + i) * 8 + out * 1100}) scale(${k * 0.85})`}><Coin flip={Math.cos(t * 3.2 + i)} /></g> : null;
					})}
					<PopIn t={t} at={tq} x={800} y={500}><Bubble w={170} h={150}><text textAnchor="middle" y={42} fontFamily={FONT} fontWeight={900} fontSize={118} fill={C.goldDeep}>?</text></Bubble></PopIn>
				</Cam>
			</Svg>
			<BigText t={t} at={ts} text="АҚШАСЫЗ САДАҚА?" top={225} size={84} color="#FFD45C" />
		</AbsoluteFill>
	);
};

// Тиын → жүрек морфингі (екі пішін де 4 кубик Безье)
const CIRC = [[0, 44], [-24, 44, -44, 24, -44, 0], [-44, -24, -24, -44, 0, -44], [24, -44, 44, -24, 44, 0], [44, 24, 24, 44, 0, 44]];
const HRT = [[0, 52], [-34, 28, -60, 6, -56, -18], [-52, -48, -14, -54, 0, -26], [14, -54, 52, -48, 56, -18], [60, 6, 34, 28, 0, 52]];
const morph = (k: number) => CIRC.map((seg, i) => (i ? 'C ' : 'M ') + seg.map((v, j) => lerp(v, HRT[i][j], k).toFixed(2)).join(' ')).join(' ') + ' Z';

const Hook: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, wt, mouth} = c;
	const tm = wt('шектелмейді') - 0.1;
	const k = ramp(t, tm, tm + 0.5, easeIO);
	const beat = 1 + Math.sin(t * 6) * 0.05 * k;
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={lerp(1.06, 1, ramp(t, 0, 1.2))} cx={540} cy={960}>
					<WarmBg t={t} rays={0.6 + 0.4 * k} cy={1000} />
					<Glow x={800} y={860} r={230} o={k} />
					<S x={440} gy={1340} s={0.93} t={t} mouth={mouth} headTilt={-3} look={0.5} expr="smile" lh={mix2(REST_LH, {x: 190, y: 40}, ramp(t, 0.1, 0.6, easeIO))} lOpen rh={mix2(REST_RH, {x: -34, y: 130}, k)} rOpen />
					<g transform={`translate(${800} ${860 + Math.sin(t * 2.4) * 10}) scale(${sp(t, 0.2, 10, 150) * (1.7 + 0.7 * k) * beat * (k > 0 && k < 1 ? 1 : 1)} ${sp(t, 0.2, 10, 150) * (1.7 + 0.7 * k) * beat})`}>
						<path d={morph(k)} fill={k < 0.5 ? '#FFD972' : '#E0605A'} stroke={k < 0.5 ? L_ : '#FFF'} strokeWidth={5} strokeLinejoin="round" />
						<text y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill="#8A5F10" opacity={1 - k * 2 < 0 ? 0 : 1 - k * 2}>₸</text>
					</g>
					<Rise t={t} at={tm + 0.3} x={800} y={840} w={320} n={10} />
				</Cam>
			</Svg>
			<BigText t={t} at={0.05} text="АҚШАСЫЗ ДА" top={205} size={100} />
			<BigText t={t} at={0.35} text="САДАҚА" top={308} size={150} color="#FFD45C" glow />
			<BigText t={t} at={0.65} text="БЕРУГЕ БОЛАДЫ!" top={470} size={90} />
		</AbsoluteFill>
	);
};
const L_ = C.line;

// ============ 1: КҮЛІМСІРЕУ ============
const S1: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, wt, mouth} = c;
	const ts = Math.max(1, wt('күлімсіреу') + 0.1);
	const w = walk(t, -0.3, ts, -160, 320);
	const g = ramp(t, ts, ts + 0.35, easeIO);
	const m = ramp(t, ts + 0.65, ts + 1.35, easeIO);
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={lerp(1, 1.05, ramp(t, ts - 0.3, ts + 1.3, easeIO))} cx={540} cy={lerp(960, 985, ramp(t, ts - 0.3, ts + 1.3, easeIO))}>
					<Park t={t} cam={w.x * 0.35} blossom />
					<g transform="translate(770 1285)"><Bench /></g>
					<Glow x={770} y={900} r={330} o={m * 0.8} />
					<Rise t={t} at={ts + 1.2} x={770} y={800} />
					<Person who={LOOKS.aru} x={770} gy={1300} s={1} t={t} sit={1} mood={lerp(-1, 1, m)} laugh={m > 0.96} headTilt={lerp(9, -4, m)} headTurn={lerp(0.5, -1, ramp(t, ts + 0.2, ts + 0.6))} look={lerp(0.2, -0.8, ramp(t, ts + 0.1, ts + 0.4))} lean={lerp(3, 0, m)} seed={5}
						rh={mix2({x: -40, y: 236}, {x: -120, y: 60 + Math.sin(t * 11) * 18}, m)} rOpen={m > 0.5} lh={{x: 40, y: 236}} />
					<S x={w.x} gy={1318} s={0.98} t={t} dist={w.dist} stride={w.stride} dir={1} mouth={mouth} headTurn={1.1} look={0.7} headTilt={g * 4} expr={g > 0.5 ? 'happy' : 'smile'} lh={g > 0 ? wave(t, g, 1) : undefined} lOpen={g > 0.4} />
					<HeartFlow t={t} at={ts + 0.15} from={[410, 860]} to={[740, 850]} n={9} />
					<Petals t={t} />
				</Cam>
			</Svg>
			<Head2 c={c} text="КҮЛІМСІРЕУ" size={106} src="Тирмизи, 1956" />
		</AbsoluteFill>
	);
};

// ============ 2: ЖЫЛЫ СӨЗ ============
const S2: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, wt, mouth} = c;
	const w = walk(t, -0.4, 0.75, -120, 392);
	const sit = ramp(t, 0.7, 1.15, easeIO);
	const tk = wt('көңілін');
	const m = ramp(t, tk - 0.2, tk + 1.1, easeIO);
	const hug = ramp(t, tk - 0.4, tk + 0.1, easeIO);
	const b = [1.25, tk - 0.1, tk + 0.75];
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={lerp(1, 1.05, ramp(t, 0, c.dur, easeIO))} cx={540} cy={1000}>
					<Park t={t + 4} cam={420 + t * 6} tone="gold" />
					<g transform="translate(540 1285) scale(1.35 1)"><Bench /></g>
					<Glow x={560} y={880} r={430} o={m * 0.85} />
					<Rise t={t} at={tk + 0.6} x={690} y={800} w={420} n={12} />
					<Person who={LOOKS.dana} x={690} gy={1300} s={1} t={t} sit={1} mood={lerp(-1, 1, m)} laugh={m > 0.97} headTilt={lerp(10, -5, m)} headTurn={lerp(0.6, -0.9, ramp(t, 1.2, 1.7))} look={lerp(0.3, -0.7, ramp(t, 1.1, 1.5))} lean={lerp(4, -2, m)} seed={6}
						rh={mix2({x: -36, y: 232}, {x: -20, y: 150}, m)} lh={mix2({x: 36, y: 232}, {x: 24, y: 150}, m)} />
					<S x={w.x} gy={lerp(1318, 1300, sit)} s={1} t={t} dist={w.dist} stride={w.stride} sit={sit} mouth={mouth} headTurn={1.1} look={0.7} headTilt={sit * 4} expr={t > c.wt('садақа') ? 'happy' : 'smile'}
						lh={mix2(REST_LH, {x: 190, y: 70}, hug)} lOpen={hug > 0.5} rh={mix2(REST_RH, {x: lerp(-40, -96, 0.5 + Math.sin(t * 4) / 2), y: 150}, sit)} rOpen={sit > 0.5} />
					{/* сөйлеу бұлттары */}
					<PopIn t={t} at={b[0]} x={185} y={650} out={tk - 0.35}><Bubble w={180} h={130} dir={-1}><g transform="translate(0 4)"><HeartShape s={0.95} stroke="none" /></g></Bubble></PopIn>
					<PopIn t={t} at={b[1]} x={185} y={650}><Bubble w={170} h={130} dir={-1}><g fill="none" stroke={C.goldDeep} strokeWidth={8} strokeLinecap="round"><circle r={40} fill="#FFE08A" stroke="#E2A53A" strokeWidth={6} /><path d="M -14 -10 v 2 M 14 -10 v 2" stroke={L_} /><path d="M -18 10 C -8 24 8 24 18 10" stroke={L_} strokeWidth={6} /></g></Bubble></PopIn>
					<PopIn t={t} at={b[2]} x={905} y={650}><g transform={`scale(${1 + Math.sin(t * 6) * 0.06})`}><HeartShape s={1.5} /></g></PopIn>
					<Petals t={t} colors={['#F2C062', '#E79A4B', '#FFF1C8']} n={12} />
				</Cam>
			</Svg>
			<Head2 c={c} text="ЖЫЛЫ СӨЗ" size={112} src="Сахих әл-Бұхари, 2989" />
		</AbsoluteFill>
	);
};

// ============ 3: КӨМЕКТЕСУ ============
const S3: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, wt, mouth} = c;
	const tk = Math.max(1.6, wt('көмектесу') - 0.3);
	const V = 175;
	const cam = t * V;
	const k = ramp(t, -0.3, tk - 0.3, (v) => v);
	const sx = lerp(-190, 350, k);
	const has = t >= tk;
	const relief = ramp(t, tk, tk + 0.6, easeIO);
	const ax = 725;
	const as = 1;
	const ss = 0.98;
	const swing = (o: number) => Math.sin(t * 5.2 + o) * 5;
	const aNy = neckY(LOOKS.apa, 1305, as);
	const sNy = neckY(LOOKS.safiya, 1325, ss);
	const heavyR: P2 = {x: -100, y: 232 + Math.sin(t * 5.2) * 6};
	const reach = ramp(t, tk - 0.5, tk, easeIO);
	const settle = ramp(t, tk, tk + 0.45, easeIO);
	const grab: P2 = {x: (ax - 100 * as - sx) / ss, y: (aNy + 232 * as - sNy) / ss};
	const sl = has ? mix2(grab, {x: 104, y: 214 + Math.sin(t * 6.6) * 5}, settle) : mix2(REST_LH, grab, reach);
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={lerp(1, 1.04, ramp(t, tk - 0.4, tk + 0.8, easeIO))} cx={540} cy={990}>
					<Street t={t} cam={cam} />
					<Glow x={ax} y={820} r={300} o={relief * 0.7} />
					<Rise t={t} at={tk + 0.5} x={540} y={820} w={460} n={11} />
					<Person who={LOOKS.apa} x={ax} gy={1305} s={as} t={t} dist={cam * 0.98} stride={0.8} dir={1} lean={lerp(9, 2, relief)} mood={lerp(-0.75, 1, relief)} laugh={relief > 0.97 && t > tk + 0.9} headTilt={lerp(7, -4, relief)} headTurn={lerp(1, -0.8, ramp(t, tk + 0.1, tk + 0.6))} look={lerp(0.5, -0.8, ramp(t, tk - 0.3, tk))} seed={4}
						rh={has ? mix2(heavyR, {x: -40, y: 130}, settle) : heavyR} rOpen={settle > 0.6} lh={{x: 98, y: 236 + Math.sin(t * 5.2 + 2) * 6}}
						rHold={has ? null : <GroceryBag a={swing(0)} />} lHold={<GroceryBag a={swing(2)} c="#CFE0C9" v={1} />} />
					<S x={sx} gy={1325} s={ss} t={t} dist={cam + sx + 190} stride={1} dir={1} lean={settle * -2} mouth={mouth} headTurn={1.2} look={0.7} expr={relief > 0.8 ? 'happy' : 'smile'} lh={reach > 0 ? sl : undefined}
						lHold={has ? <GroceryBag a={swing(1)} /> : null} />
					{!has ? [0, 1].map((i) => { const p = (t * 1.1 + i * 0.5) % 1; return <path key={i} transform={`translate(${ax + 92 + i * 26} ${660 + p * 60}) scale(${1 - p * 0.4})`} opacity={1 - p} d="M 0 -16 C 8 -2 12 6 0 14 C -12 6 -8 -2 0 -16 Z" fill="#8CCBEA" stroke="#3E8FB8" strokeWidth={3} />; }) : null}
				</Cam>
			</Svg>
			<Head2 c={c} text="КӨМЕКТЕСУ" size={106} src="Сахих әл-Бұхари, 2989" />
		</AbsoluteFill>
	);
};

// ============ 4: ЖОЛ КӨРСЕТУ ============
const S4: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, wt, mouth} = c;
	const tb = wt('бағыт');
	const w = walk(t, -0.3, Math.max(0.9, tb - 0.4), 1250, 850);
	const pop = sp(t, tb - 0.45, 12, 130);
	const p = ramp(t, tb, tb + 1.3, easeIO);
	const m = ramp(t, tb + 0.9, tb + 1.6, easeIO);
	const pt = ramp(t, tb - 0.35, tb + 0.05, easeIO);
	const lost = 1 - ramp(t, tb - 0.6, tb - 0.2);
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={lerp(1.05, 1, ramp(t, 0, 1.2))} cx={540} cy={980}>
					<Street t={t} cam={900 + t * 10} dusk />
					<Rise t={t} at={tb + 1.5} x={215} y={760} w={240} n={7} />
					<Person who={LOOKS.woman} x={215} gy={1305} s={0.96} t={t} mood={lerp(-0.7, 1, m)} laugh={m > 0.97} headTurn={lost * Math.sin(t * 3.4) * 1.1 + (1 - lost) * 0.9} look={lerp(Math.sin(t * 3.4) * 0.7, 0.8, 1 - lost)} headTilt={lerp(-7, 3, m)} seed={7}
						lh={mix2({x: 58, y: 120}, {x: 40, y: 140}, m)} rh={mix2({x: -70, y: -20 + Math.sin(t * 6) * 5}, {x: -24, y: 142}, ramp(t, tb - 0.3, tb + 0.2))} rOpen
						lHold={<g transform="translate(6 -34) rotate(-8)"><rect x={-24} y={-44} width={48} height={84} rx={8} fill="#2A3049" stroke={L_} strokeWidth={4} /><rect x={-18} y={-36} width={36} height={64} rx={3} fill="#CFE6D0" /></g>} />
					{/* сұрақтар */}
					{lost > 0 ? [[90, 560], [320, 540], [215, 500]].map(([x, y], i) => <g key={i} opacity={lost} transform={`translate(${x} ${y + Math.sin(t * 4 + i) * 10}) scale(${sp(t, 0.15 + i * 0.15)}) rotate(${(i - 1) * -14})`}><text textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={84} fill="#FFD45C" stroke={MAROON} strokeWidth={11} paintOrder="stroke">?</text></g>) : null}
					{pop > 0.01 ? <g transform={`translate(${lerp(290, 530, Math.min(1, pop))} ${lerp(800, 840, Math.min(1, pop))}) scale(${pop * 0.94}) rotate(${(1 - pop) * -20})`}><PhoneMap t={t} p={p} pin={sp(t, tb + 0.95, 9, 150)} /></g> : null}
					<S x={w.x} gy={1322} s={0.98} t={t} dist={w.dist} stride={w.stride} dir={-1} mouth={mouth} headTurn={-1.1} look={-0.7} headTilt={-3 * pt} expr={m > 0.8 ? 'happy' : 'smile'}
						rh={pt > 0 ? mix2(REST_RH, {x: lerp(-178, -186, p), y: lerp(170, -40, p)}, pt) : undefined} rOpen={pt > 0.3} />
					{/* жердегі бағыттауыштар */}
					{[0, 1, 2, 3, 4].map((i) => { const a = ramp(t, tb + 0.3 + i * 0.1, tb + 0.6 + i * 0.1); const q = (Math.sin(t * 7 - i * 1.1) + 1) / 2; return <path key={i} opacity={a * (0.45 + 0.55 * q)} transform={`translate(${340 + i * 95} 1275) scale(${0.9 + q * 0.2})`} d="M -26 -24 L 6 0 L -26 24 L -2 24 L 30 0 L -2 -24 Z" fill="#FFD45C" stroke={MAROON} strokeWidth={5} strokeLinejoin="round" />; })}
				</Cam>
			</Svg>
			<Head2 c={c} text="ЖОЛ КӨРСЕТУ" size={98} src="Тирмизи, 1956" />
		</AbsoluteFill>
	);
};

// ============ 5: ЗИЯНДЫ ЗАТТЫ АЛУ ============
const S5: React.FC<{c: SceneCtx}> = ({c}) => {
	const {mouth} = c;
	const t = c.t * 1.22; // әрекет дауыс ырғағына сай жылдамырақ
	const s = 0.96;
	const w1 = walk(t, -0.3, 1.1, -160, 330); // келеді
	const cr = ramp(t, 1.35, 1.75, easeIO) - ramp(t, 1.95, 2.35, easeIO); // еңкейіп алады
	const T = 1.85;
	const w2 = walk(t, 2.35, 3.35, 330, 860); // апарады
	const cr2 = ramp(t, 3.35, 3.65, easeIO) - ramp(t, 3.85, 4.15, easeIO); // қояды
	const D = 3.75;
	const x = t < 2.35 ? w1.x : w2.x;
	const gy = lerp(1322, 1262, ramp(t, 2.4, 3.3, easeIO));
	const crouch = Math.max(cr, cr2);
	const ny = neckY(LOOKS.safiya, gy, s, 0, crouch);
	const held = t >= T && t < D;
	const carry = ramp(t, 1.95, 2.4, easeIO) - ramp(t, 3.35, 3.7, easeIO);
	const hands = {x: lerp(70, 6, carry), y: lerp(215, 120, carry)};
	const floor = {x: 430, y: 1300};
	const drop = {x: 895, y: 1232};
	const inHand = {x: x + hands.x * s, y: ny + (hands.y + 14) * s};
	const kIn = ramp(t, T, T + 0.25);
	const kOut = ramp(t, D - 0.25, D);
	const b = t < T ? floor : t >= D ? drop : {x: lerp(lerp(floor.x, inHand.x, kIn), drop.x, kOut), y: lerp(lerp(floor.y, inHand.y, kIn), drop.y, kOut)};
	const hold = Math.min(ramp(t, 1.35, 1.8, easeIO), 1 - ramp(t, 3.8, 4.1, easeIO));
	const mt = 3.7;
	const mk = Math.max(0, t - mt);
	const mx = -330 + mk * 285;
	const wv = ramp(t, 4.3, 4.6, easeIO);
	const branch = <g transform={`translate(${b.x} ${b.y}) scale(0.92) rotate(${held ? Math.sin(t * 9) * 2 : t >= D ? -6 : 3})`}><Branch /></g>;
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={lerp(1, 1.06, ramp(t, 1, 1.8, easeIO) - ramp(t, 2.3, 3.2, easeIO))} cx={540} cy={1000}>
					<Park t={t + 9} cam={900 + t * 4} tone="fresh" />
					<Rise t={t} at={mt + 1.6} x={440} y={820} w={420} />
					{!held && t >= D ? branch : null}
					<S x={x} gy={gy} s={s} t={t} dist={t < 2.35 ? w1.dist : w2.dist} stride={t < 2.35 ? w1.stride : w2.stride} dir={1} crouch={crouch} lean={crouch * 9} mouth={mouth}
						headTurn={t < 3.4 ? 0.9 : lerp(0.5, -1.1, ramp(t, 3.9, 4.2))} look={t < 3.6 ? 0.6 : -0.7} headTilt={crouch * 7} expr={wv > 0.5 ? 'happy' : t > 0.95 && t < 1.5 ? 'surprised' : 'smile'}
						rh={wv > 0 ? wave(t, wv, -1) : hold > 0 ? mix2(REST_RH, {x: hands.x - 50, y: hands.y}, hold) : undefined} rOpen={wv > 0.4}
						lh={hold > 0 ? mix2(REST_LH, {x: hands.x + 60, y: hands.y}, hold) : undefined} />
					{t < D ? branch : null}
					<PopIn t={t} at={0.85} x={430} y={1130} out={1.9}><g><path d="M 0 -58 L 60 46 L -60 46 Z" fill="#FFD45C" stroke={MAROON} strokeWidth={9} strokeLinejoin="round" /><path d="M 0 -22 V 12" stroke={MAROON} strokeWidth={11} strokeLinecap="round" /><circle cy={30} r={6.5} fill={MAROON} /></g></PopIn>
					{t > mt ? (
						<g>
							<Person who={LOOKS.mother} x={mx} gy={1338} s={0.98} t={t} dist={mk * 285} stride={1} dir={1} mood={0.8} laugh={t > mt + 1.2} headTurn={0.9} look={0.6} seed={8} rh={{x: 86, y: 206}} lh={{x: 116, y: 204}} />
							<g transform={`translate(${mx + 332} 1366) scale(1.25)`}><Pram dist={mk * 285} t={t} /></g>
						</g>
					) : null}
					<Petals t={t} n={8} colors={['#FFFFFF', '#CFE8B8']} />
				</Cam>
				<PopIn t={t} at={mt + 1.1} x={540} y={600}><Check p={ramp(t, mt + 1.2, mt + 1.6)} r={72} /></PopIn>
			</Svg>
			<Head2 c={c} text="ЗИЯНДЫ ЗАТТЫ АЛУ" size={82} src="Сахих әл-Бұхари, 2989" />
		</AbsoluteFill>
	);
};

// ============ 6: ТАТУЛАСТЫРУ ============
const ZIG = 'L 556 640 L 516 760 L 566 880 L 512 1000 L 564 1120 L 524 1240 L 556 1360 L 520 1500 L 548 1640 L 530 2400';
const S6: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, wt, mouth} = c;
	const tt = wt('татуластыру');
	const come = ramp(t, 0.1, 0.9, easeIO);
	const k = ramp(t, tt, tt + 0.7, easeIO);
	const turn = ramp(t, tt - 0.5, tt + 0.1, easeIO);
	const gap = lerp(ramp(t, 0, 0.5, easeIO) * 26, 0, k);
	const wl = walk(t, tt + 0.05, tt + 0.95, 215, 272);
	const hands = ramp(t, tt + 0.7, tt + 1.2, easeIO);
	const sGirl = 0.98;
	const talk = Math.sin(t * 5);
	const crossR: P2 = {x: 34, y: 134};
	const crossL: P2 = {x: -34, y: 118};
	const shake = k > 0.95 ? sp(t, tt + 0.65, 6, 220) : 1;
	const ribbon = 1 - k;
	return (
		<AbsoluteFill>
			<Svg>
				<Glow x={1} y={1} r={1} o={0} />
				<g transform={`translate(${-gap} 0)`}>
					<clipPath id="hl"><path d={`M -300 -100 L 540 -100 L 530 520 ${ZIG} L -300 2400 Z`} /></clipPath>
					<g clipPath="url(#hl)"><Park t={t + 14} cam={1500} tone="spring" /><rect x={-300} y={-100} width={900} height={2500} fill="#4A6FA5" opacity={0.42 * ribbon} /></g>
				</g>
				<g transform={`translate(${gap} 0)`}>
					<clipPath id="hr"><path d={`M 1400 -100 L 540 -100 L 530 520 ${ZIG} L 1400 2400 Z`} /></clipPath>
					<g clipPath="url(#hr)"><Park t={t + 14} cam={1500} tone="spring" /><rect x={480} y={-100} width={920} height={2500} fill="#8A5A7A" opacity={0.42 * ribbon} /></g>
				</g>
				{k > 0.995 ? <Park t={t + 14} cam={1500} tone="spring" /> : null}
				<path d={`M 540 -100 L 530 520 ${ZIG}`} fill="none" stroke="#FFF7E8" strokeWidth={gap * 1.9} strokeLinejoin="round" opacity={ribbon} />
				<path d={`M 540 -100 L 530 520 ${ZIG}`} fill="none" stroke="#FFD45C" strokeWidth={16} opacity={k * (1 - ramp(t, tt + 0.7, tt + 1.2))} strokeLinejoin="round" />
				<Glow x={540} y={900} r={520} o={k * 0.75} />
				<Rise t={t} at={tt + 0.8} x={540} y={820} w={760} n={18} />
				{/* Сафия — ортада, сәл артта */}
				<S x={540} gy={lerp(1210, 1262, come)} s={lerp(0.68, 0.78, come)} t={t} stride={come < 1 ? 0.8 * (1 - ramp(t, 0.7, 0.95)) : 0} dist={come * 260} mouth={mouth} expr={k > 0.8 ? 'happy' : 'smile'}
					headTurn={k > 0.5 ? 0 : Math.sin(t * 2.6) * 1.1} look={k > 0.5 ? 0 : Math.sin(t * 2.6) * 0.8} headTilt={Math.sin(t * 2.6) * 3 * (1 - k)}
					rh={mix2(mix2(REST_RH, {x: -150, y: 90 + talk * 22}, ramp(t, 0.8, 1.2)), {x: -30, y: 112}, k)} rOpen lh={mix2(mix2(REST_LH, {x: 150, y: 90 - talk * 22}, ramp(t, 0.8, 1.2)), {x: 30, y: 112}, k)} lOpen />
				{/* екі қыз: ренжіп теріс қарайды → бір-біріне бұрылады */}
				<Person who={LOOKS.ayla} x={wl.x - gap} gy={1318} s={sGirl} t={t} dist={wl.dist} stride={wl.stride * 0.7} dir={1} mood={lerp(-1, 1, k)} laugh={k > 0.97 && t > tt + 0.9} headTurn={lerp(-1.7, 1.2, turn)} look={lerp(-0.9, 0.8, turn)} headTilt={lerp(-6, 4, turn)} seed={9}
					rh={mix2(crossR, REST_RH, k)} lh={mix2(mix2(crossL, REST_LH, k), {x: 272, y: 128}, hands)} />
				<Person who={LOOKS.mira} x={1080 - wl.x + gap} gy={1318} s={sGirl} t={t} dist={wl.dist} stride={wl.stride * 0.7} dir={-1} mood={lerp(-1, 1, k)} laugh={k > 0.97 && t > tt + 0.9} headTurn={lerp(1.7, -1.2, turn)} look={lerp(0.9, -0.8, turn)} headTilt={lerp(6, -4, turn)} seed={11}
					rh={mix2(mix2(crossR, REST_RH, k), {x: -272, y: 128}, hands)} lh={mix2(crossL, REST_LH, k)} />
				{/* ренішті сызықтар */}
				{ribbon > 0.02 ? [[215, 1], [865, -1]].map(([x, d], i) => <g key={i} opacity={ribbon * ramp(t, 0.4, 0.7)} transform={`translate(${x} ${540 + Math.sin(t * 9) * 4}) scale(${d} 1)`}><path d="M -40 0 C -30 -34 6 -34 4 -8 C 2 10 -22 8 -18 -8 C -12 -30 34 -30 40 2" fill="none" stroke="#39415E" strokeWidth={9} strokeLinecap="round" /></g>) : null}
				{/* сынған жүрек → бүтін жүрек */}
				<g transform={`translate(540 ${594 + Math.sin(t * 3) * 5}) scale(${sp(t, 0.5, 11, 150) * (1.25 + 0.3 * k) * (0.85 + 0.15 * shake)})`}>
					{k > 0.995 ? <HeartShape s={1} /> : [-1, 1].map((sd) => (
						<g key={sd} transform={`translate(${sd * 26 * (1 - k)} ${(1 - k) * 4}) rotate(${sd * 13 * (1 - k)})`}>
							<clipPath id={'hh' + sd}><path d={`M 0 -80 L 8 -34 L -10 -14 L 10 8 L -6 26 L 0 80 L ${sd * 120} 80 L ${sd * 120} -80 Z`} /></clipPath>
							<g clipPath={`url(#hh${sd})`}><HeartShape s={1} fill={k > 0.6 ? '#E0605A' : '#A8646C'} sw={k > 0.9 ? 6 : 5} /></g>
						</g>
					))}
				</g>
			</Svg>
			<Head2 c={c} text="ТАТУЛАСТЫРУ" size={98} src="Сахих әл-Бұхари, 2989" />
		</AbsoluteFill>
	);
};

// ============ ҚУАНЫШ ============
const Joy: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, wt, mouth} = c;
	const tj = wt('жақсылық');
	const tb = wt('үлкен');
	const give = ramp(t, 0.4, 0.9, easeIO);
	const fly = ramp(t, tj + 0.2, tb - 0.1, easeIO);
	const big = sp(t, tb - 0.05, 9, 110);
	const hx = lerp(430, 760, fly);
	const hy = lerp(930, 640, fly) - Math.sin(fly * Math.PI) * 130;
	const hop = big > 0.3 ? Math.abs(Math.sin((t - tb) * 6.5)) * 34 : 0;
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={lerp(1.08, 1, ramp(t, tb - 0.2, tb + 0.6, easeIO))} cx={lerp(430, 540, ramp(t, 0.4, tb, easeIO))} cy={lerp(1000, 960, ramp(t, tb - 0.2, tb + 0.6, easeIO))}>
					<WarmBg t={t} rays={0.3 + 0.7 * Math.min(1, big)} cy={700} />
					<Glow x={760} y={680} r={420} o={Math.min(1, big)} c="#FFDF8E" />
					<Rise t={t} at={tb + 0.3} x={775} y={760} w={560} n={18} />
					<S x={300} gy={1325} s={0.98} t={t} mouth={mouth} headTurn={0.9} look={0.7} expr={big > 0.5 ? 'happy' : 'smile'} lh={mix2(REST_LH, {x: 134, y: 60}, give - ramp(t, tb + 0.2, tb + 0.7))} lOpen rh={mix2(REST_RH, {x: -30, y: 140}, give)} />
					<Person who={LOOKS.aru} x={775} gy={1325} s={0.98} t={t} hop={hop} mood={lerp(-0.2, 1, Math.min(1, big))} laugh={big > 0.5} headTurn={-0.6} look={lerp(-0.7, 0, Math.min(1, big))} seed={5} rh={mix2(REST_RH, {x: -152, y: -128}, Math.min(1, big))} lh={mix2(REST_LH, {x: 152, y: -128}, Math.min(1, big))} rOpen={big > 0.4} lOpen={big > 0.4} />
					{Array.from({length: 7}).map((_, i) => { const p = clamp01(fly - i * 0.035); return fly > 0 && fly < 1 ? <circle key={i} cx={lerp(430, 760, p)} cy={lerp(930, 640, p) - Math.sin(p * Math.PI) * 130} r={9 - i} fill="#FFD772" opacity={0.9 - i * 0.11} /> : null; })}
					<g transform={`translate(${hx} ${hy - Math.min(1, big) * 165 + Math.sin(t * 3) * 6}) scale(${sp(t, 0.55) * lerp(0.6, 2.35, big) * (1 + Math.sin(t * 7) * 0.03)})`}><HeartShape s={1} /><path d="M -26 -26 C -34 -20 -36 -10 -32 -2" fill="none" stroke="#FFF" strokeWidth={6} strokeLinecap="round" opacity={0.8} /></g>
				</Cam>
			</Svg>
			<BigText t={t} at={wt('кішкентай')} text="КІШКЕНТАЙ ЖАҚСЫЛЫҚ" top={200} size={62} out={tb - 0.35} />
			<BigText t={t} at={tb} text="ҮЛКЕН ҚУАНЫШ" top={215} size={100} color="#FFD45C" glow />
		</AbsoluteFill>
	);
};

// ============ ФИНАЛ ============
const ICONS: React.ReactNode[] = [
	<g><circle r={36} fill="#FFE08A" stroke="#E2A53A" strokeWidth={5} /><path d="M -13 -8 v 1 M 13 -8 v 1" stroke={L_} strokeWidth={9} strokeLinecap="round" /><path d="M -17 9 C -8 23 8 23 17 9" fill="none" stroke={L_} strokeWidth={6} strokeLinecap="round" /></g>,
	<g transform="scale(0.5)"><Bubble w={150} h={110}><g transform="scale(0.8)"><HeartShape stroke="none" /></g></Bubble></g>,
	<g transform="translate(0 -40) scale(0.5)"><GroceryBag /></g>,
	<g><path d="M -36 -14 H 6 V -34 L 40 0 L 6 34 V 14 H -36 Z" fill="#FFD45C" stroke="#FFF" strokeWidth={5} strokeLinejoin="round" /></g>,
	<g><circle r={57} fill="#F6EBD3" /><g transform="rotate(-25) scale(0.27)"><Branch /></g></g>,
	<g transform="translate(0 4)"><HeartShape s={0.85} sw={5} /></g>,
];
const Final: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, wt, mouth} = c;
	const tq = wt('ал');
	const tv = wt('осы');
	const tsend = wt('жіберіп');
	const teske = wt('еске');
	const q = ramp(t, tq - 0.2, tq + 0.3, easeIO);
	const v = ramp(t, tv - 0.15, tv + 0.35, easeIO);
	const pos = (i: number): [number, number] => {
		const col = i % 2 ? 1 : -1;
		const row = Math.floor(i / 2);
		return [540 + col * [285, 340, 300][row], [720, 905, 1090][row]];
	};
	const plane = ramp(t, tsend + 0.35, tsend + 1.25, easeIO);
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={lerp(1, 1.05, ramp(t, 0, c.dur, easeIO))} cx={540} cy={990}>
					<WarmBg t={t} rays={0.8} cy={950} />
					<Glow x={540} y={900} r={440} o={0.8} />
					<S x={540} gy={1330} s={1} t={t} mouth={mouth} expr={(t > wt('қажеті') && t < tq - 0.3) || t > teske ? 'happy' : 'smile'} headTilt={Math.sin(t * 1.3) * 3 + q * (1 - v) * 5}
						rh={v > 0 && t > teske ? wave(t, ramp(t, teske, teske + 0.35), -1) : mix2(mix2({x: -150, y: 60}, {x: -26, y: 128}, q), REST_RH, v)} rOpen
						lh={mix2(mix2({x: 150, y: 60}, {x: 150, y: 20 + Math.sin(t * 4) * 10}, q), {x: 40, y: 140}, v)} lOpen />
					{ICONS.map((ic, i) => {
						const k = sp(t, 0.1 + i * 0.22, 12, 110);
						const [x, y] = pos(i);
						const fl = Math.sin(t * 2.2 + i * 1.3) * 9;
						return k > 0.001 ? (
							<g key={i} transform={`translate(${lerp(540, x, k)} ${lerp(950, y, k) + fl}) scale(${k * (1 + 0.1 * Math.max(0, Math.sin(t * 3 - i)))}) rotate(${(1 - k) * 180})`}>
								<circle r={72} fill={MAROON} stroke={C.gold} strokeWidth={7} /><circle r={60} fill="none" stroke={C.gold} strokeWidth={2.5} strokeDasharray="7 8" transform={`rotate(${t * 20})`} />{ic}
							</g>
						) : null;
					})}
					<Rise t={t} at={1.6} x={540} y={760} w={860} n={14} />
					{/* бөлісу: қағаз ұшақ */}
					{t > tsend ? <g transform={`translate(${lerp(700, 1250, plane)} ${lerp(860, 330, plane) - Math.sin(plane * Math.PI) * 60}) scale(${sp(t, tsend, 10, 170) * 1.35}) rotate(${-plane * 14})`}><path d="M -56 4 L 56 -46 L 26 52 L 4 18 Z" fill="#FFF" stroke={L_} strokeWidth={5} strokeLinejoin="round" /><path d="M 4 18 L 56 -46 L -14 12 L -10 44 Z" fill="#E9D8C0" stroke={L_} strokeWidth={4} strokeLinejoin="round" /></g> : null}
				</Cam>
			</Svg>
			<BigText t={t} at={0.1} text="ЖАҚСЫЛЫҚ ЖАСАУ ҮШІН" top={195} size={66} out={tq - 0.35} />
			<BigText t={t} at={wt('бай') - 0.05} text="БАЙ БОЛУДЫҢ ҚАЖЕТІ ЖОҚ" top={275} size={92} color="#FFD45C" out={tq - 0.35} />
			<BigText t={t} at={tq} text="АЛ СІЗ БҮГІН ҚАНДАЙ" top={215} size={70} />
			<BigText t={t} at={wt('жақсылық', 1)} text="ЖАҚСЫЛЫҚ ЖАСАДЫҢЫЗ?" top={298} size={92} color="#FFD45C" />
		</AbsoluteFill>
	);
};

export const SCENES: Record<string, React.FC<{c: SceneCtx}>> = {intro: Intro, hook: Hook, s1: S1, s2: S2, s3: S3, s4: S4, s5: S5, s6: S6, joy: Joy, final: Final};
