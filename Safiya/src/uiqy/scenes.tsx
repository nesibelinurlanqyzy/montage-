import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, Motif} from '../Safiya';
import {BigText, Cam, Check, Chip, FONT, H, PopIn, SceneCtx, W, clamp01, easeIO, lerp, ramp, sp} from '../lib';
import {LOOKS, P2, Person, PersonProps, REST_LH, REST_RH, mix2, neckY} from '../sadaqa/rig';
import {Glow, HeartShape, rnd} from '../sadaqa/world';
import {Bath, BedBack, BedFront, Book, CREAM, Dim, LAMP, MY, Moon, Motes, NAVY, NightSky, Phone, Pillow, Quilt, Room, Sink, Star, WIN, drop} from './world';

export const AR = 'Amiri';
const L = C.line;
const GOLD = '#FFD45C';
const PJ = LOOKS.pajama;
const PJS = {...PJ, sock: true};
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute', inset: 0}}>{children}</svg>;
const S: React.FC<Omit<PersonProps, 'who'> & {sock?: boolean}> = ({sock, ...p}) => <Person who={sock ? PJS : PJ} {...p} />;
const pulse = (t: number, a: number, b: number, f = 0.25) => ramp(t, a, a + f, easeIO) * (1 - ramp(t, b - f, b, easeIO));

// Тақырып: нөмір + мәтін + дереккөз
const Title: React.FC<{c: SceneCtx; n: number; text: string; at: number; size: number; src: string}> = ({c, n, text, at, size, src}) => {
	const k = sp(c.t, 0.15, 10, 170);
	return (
		<>
			<div style={{position: 'absolute', top: 178, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${k}) rotate(${(1 - k) * -90}deg)`}}>
				<div style={{width: 104, height: 104, borderRadius: 60, background: GOLD, border: '6px solid #FFF7E0', boxShadow: '0 0 40px rgba(255,212,92,.55)', fontFamily: FONT, fontWeight: 900, fontSize: 64, lineHeight: '100px', textAlign: 'center', color: NAVY}}>{n}</div>
			</div>
			<BigText t={c.t} at={at - 0.05} text={text} top={296} size={size} stroke={NAVY} />
			<Chip t={c.t} at={at + 0.45} text={src} top={296 + size * 1.14 + 12} />
		</>
	);
};
const walk = (t: number, a: number, b: number, x0: number, x1: number) => {
	const k = clamp01((t - a) / (b - a));
	const x = lerp(x0, x1, k < 0.8 ? k * 1.1 : 0.88 + 0.12 * Math.sin(((k - 0.8) / 0.2) * (Math.PI / 2)));
	return {x, dist: Math.abs(x - x0), stride: Math.min(ramp(t, a, a + 0.15), 1 - ramp(t, b - 0.25, b)), dir: (x1 > x0 ? 1 : -1) as 1 | -1};
};

// ============ INTRO ============
const Intro: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, wt, mouth} = c;
	const tal = wt('мына') - 0.16;
	const down = ramp(t, tal - 0.45, tal + 0.25, easeIO);
	const lamp = ramp(t, tal + 0.15, tal + 0.5);
	const zin = ramp(t, 0, 1.9, easeIO) - ramp(t, tal - 0.2, tal + 0.7, easeIO);
	const px = 440, s = 1.1, gy = 1330;
	const ny = neckY(PJ, gy, s, 1);
	const phY = lerp(150, 214, down);
	const glow = 1 - down;
	const drift = Math.sin(t * 0.5) * 14;
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={lerp(1.04, 1.5, zin)} cx={lerp(540, 520, zin)} cy={lerp(960, 890, zin)}>
					<Room t={t} on={lamp} cam={drift} />
					<BedBack /><g transform={`translate(${330} ${MY - 40}) rotate(-6)`}><Pillow /></g><BedFront />
					<S x={px} gy={gy} s={s} t={t} sit={1} mouth={mouth} headTilt={lerp(7, -4, down)} headTurn={lerp(0.15, 0.2, down)} look={lerp(0.35, 0, down)} expr="smile"
						rh={mix2({x: -34, y: phY}, {x: -96, y: 190}, ramp(t, tal + 0.3, tal + 0.7, easeIO))} lh={mix2({x: 40, y: phY}, {x: 142, y: 66 + Math.sin(t * 4) * 8}, ramp(t, tal + 0.55, tal + 1, easeIO))} lOpen={t > tal + 0.7}
						front={<g transform={`translate(${lerp(3, 0, down)} ${phY - 22 + down * 26}) rotate(${down * 82}) scale(${1 - down * 0.15})`}><Phone back /></g>} />
					<Dim o={0.42 * (1 - lamp)} />
					{/* телефон жарығы */}
					<g style={{mixBlendMode: 'screen'}} opacity={glow * (0.88 + 0.12 * Math.sin(t * 13) * Math.sin(t * 5))}><Glow x={px + 4} y={ny + 60} r={300} o={0.6} c="#8FC4FF" /><Glow x={px + 10} y={ny - 110} r={190} o={0.42} c="#B9DBFF" /></g>
					{/* хабарламалар ұшады */}
					{Array.from({length: 7}).map((_, i) => {
						const p = ((t - 0.2 - i * 0.28) * 0.62) % 1.9;
						if (t < 0.2 + i * 0.28 || p > 1) return null;
						const sd = i % 2 ? 1 : -1;
						return (
							<g key={i} opacity={Math.sin(p * Math.PI) * glow} transform={`translate(${px + sd * (90 + p * 150 + rnd(i) * 40)} ${ny + 90 - p * 330}) scale(${0.6 + p * 0.5}) rotate(${Math.sin(t * 3 + i) * 10})`}>
								{i % 3 === 0 ? <HeartShape s={0.8} /> : i % 3 === 1 ? <g><rect x={-44} y={-30} width={88} height={56} rx={18} fill="#FFF" stroke={L} strokeWidth={4} /><path d="M -20 24 L -26 44 L 0 25 Z" fill="#FFF" stroke={L} strokeWidth={4} />{[-20, 0, 20].map((x, j) => <circle key={x} cx={x} cy={-2 - Math.max(0, Math.sin(t * 7 - j)) * 6} r={6} fill="#7A5BA8" />)}</g> : <g><circle r={34} fill="#5FA3D6" stroke="#FFF" strokeWidth={5} /><path d="M -10 -15 L 17 0 L -10 15 Z" fill="#FFF" /></g>}
							</g>
						);
					})}
					<Motes t={t} n={14} />
				</Cam>
			</Svg>
			<BigText t={t} at={tal + 0.05} text="ҰЙЫҚТАР АЛДЫНДАҒЫ" top={222} size={70} stroke={NAVY} />
			<BigText t={t} at={wt('алты') - 0.05} text="6 СҮННЕТ" top={310} size={158} color={GOLD} glow stroke={NAVY} />
		</AbsoluteFill>
	);
};

// ============ 1. ДӘРЕТ ============
const S1: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, dur, wt, mouth} = c;
	const w = walk(t, 0, 0.95, 60, 408);
	const reach = ramp(t, 0.95, 1.35, easeIO);
	const water = ramp(t, 1.15, 1.4, (v) => v) * (1 - ramp(t, dur - 0.75, dur - 0.6));
	const face = pulse(t, 2.75, 3.95, 0.32);
	const rub = Math.sin(t * 13) * 9 * reach * (1 - face);
	const s = 1.02, sx = 606, gy = 1330, ny = neckY(PJ, gy, s), hy = 996;
	const wash = (sd: 1 | -1): P2 => ({x: (sx - 408) / s + sd * 14 + (sd > 0 ? rub : -rub), y: (hy - ny) / s - 22 + sd * rub * 0.5});
	const hf = (sd: 1 | -1): P2 => ({x: sd * 50, y: -62 + Math.sin(t * 9) * 16});
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={lerp(1, 1.1, ramp(t, 0.8, 2.4, easeIO))} cx={540} cy={lerp(960, 940, ramp(t, 0.8, 2.4))}>
					<Bath t={t} cam={w.dist * 0.1} />
					<Sink t={t} w={water} x={sx} hy={hy} />
					<S x={w.x} gy={gy} s={s} t={t} dist={w.dist} stride={w.stride} dir={w.dir} mouth={mouth} headTurn={lerp(0.9, 0.5, face) * (1 - pulse(t, dur - 0.7, dur + 1))} look={lerp(0.7, 0, face)} headTilt={reach * 6 * (1 - face)} expr={face > 0.6 || t > dur - 0.6 ? 'happy' : 'smile'} lean={reach * 4 * (1 - face)}
						rBend={lerp(1, -1, face)} lBend={lerp(-1, 1, face)} rolled={reach > 0.4 ? 1 : 0} armsFront={reach > 0.05}
						rh={mix2(REST_RH, mix2(wash(-1), hf(-1), face), reach)} lh={mix2(REST_LH, mix2(wash(1), hf(1), face), reach)} rOpen lOpen
						over={face > 0.35 ? <g>{Array.from({length: 11}).map((_, i) => { const p = ((t - 2.8) * 1.3 + rnd(i)) % 1; return <path key={i} transform={`translate(${(rnd(i + 3) - 0.5) * 190} ${-60 + p * 170}) scale(${0.35 + rnd(i) * 0.25})`} d={drop} fill="#BFE6FA" stroke="#5FA3D6" strokeWidth={5} opacity={(1 - p) * face} />; })}</g> : null} />
					{/* су қолдың үстінен */}
					{water > 0.95 && face < 0.3 ? <g transform={`translate(${sx} 0)`}>{Array.from({length: 9}).map((_, i) => { const p = (t * 2 + rnd(i + 40)) % 1; return <circle key={i} cx={(rnd(i + 41) - 0.5) * 170 * p} cy={hy - 26 - Math.sin(p * Math.PI) * 42} r={6 * (1 - p) + 3} fill="#D8F1FF" stroke="#5FA3D6" strokeWidth={2} />; })}</g> : null}
					{[[230, 640, 0.9], [905, 700, 1.1], [880, 560, 0.7]].map(([x, y, k], i) => <PopIn key={i} t={t} at={wt('дәрет') + 0.3 + i * 0.16} x={x} y={y + Math.sin(t * 2 + i) * 12} s={k}><path d={drop} fill="#8FD0F2" stroke="#FFF" strokeWidth={5} /><path d="M -10 10 C -10 18 -4 22 2 23" fill="none" stroke="#FFF" strokeWidth={5} strokeLinecap="round" /></PopIn>)}
				</Cam>
			</Svg>
			<Title c={c} n={1} text="ДӘРЕТ АЛЫП ЖАТУ" at={wt('дәрет')} size={82} src="Бұхари, 247" />
		</AbsoluteFill>
	);
};

// ============ 2. ТӨСЕКТІ ҚАҒУ ============
const S2: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, dur, wt, mouth} = c;
	const t0 = 0.75, t1 = dur - 1.55;
	const lift = ramp(t, 0.3, t0, easeIO);
	const lay = ramp(t, t1, t1 + 0.45, easeIO);
	const ph = clamp01((t - t0) / (t1 - t0)) * 3;
	const flap = t > t0 && t < t1 ? Math.sin(ph * Math.PI * 2) : 0;
	const px = 590, s = 1.03, gy = 1322, ny = neckY(PJ, gy, s);
	const hy = lerp(lerp(232, 138, lift), 226, lay) + flap * 50;
	const hx = 128;
	const Y = (y: number) => (y - ny) / s;
	const low = Y(MY + 4);
	const b = flap * 58 + Math.sin(t * 6) * 5;
	const cloth = `M ${-hx - 16} ${hy - 12} C -70 ${hy + 16 + b * 0.3} 70 ${hy + 16 - b * 0.3} ${hx + 16} ${hy - 12} C ${200 + b} ${lerp(hy, low, 0.4)} ${232 - b * 0.8} ${lerp(hy, low, 0.7)} ${330 + b * 0.5} ${low} C 160 ${low + 14} -160 ${low + 14} ${-300 + b * 0.5} ${low} C ${-222 - b * 0.8} ${lerp(hy, low, 0.7)} ${-196 + b} ${lerp(hy, low, 0.4)} ${-hx - 16} ${hy - 12} Z`;
	const pil = sp(t, t1 + 0.35, 7, 190);
	const hit = Math.max(0, -flap);
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={lerp(1, 1.1, ramp(t, 0.4, 1.8, easeIO)) + flap * 0.006} cx={550} cy={940}>
					<Room t={t} on={1} cam={Math.sin(t * 0.6) * 12} phone />
					<BedBack />
					<S x={px} gy={gy} s={s} t={t} noShadow mouth={mouth} headTilt={Math.sin(ph * Math.PI * 2) * 4} headTurn={-0.2 + Math.sin(t * 1.4) * 0.3} hop={hit * 6} lean={flap * 2.4} expr={t > t1 + 0.4 ? 'happy' : 'smile'}
						rh={mix2({x: -hx, y: hy}, {x: -120, y: 215}, ramp(t, t1 + 0.7, t1 + 1.1, easeIO))} lh={mix2({x: hx, y: hy}, {x: 150, y: 50}, ramp(t, t1 + 0.7, t1 + 1.1, easeIO))} lOpen={t > t1 + 0.8}
						front={lay < 1 ? <g strokeLinejoin="round"><path d={cloth} fill="#4E4A9C" stroke={L} strokeWidth={4.5} /><path d={`M -90 ${hy + 34} C ${-120 + b * 0.6} ${lerp(hy, low, 0.5)} ${-150 - b * 0.5} ${lerp(hy, low, 0.8)} -170 ${low} M 84 ${hy + 32} C ${110 + b * 0.6} ${lerp(hy, low, 0.5)} ${150 - b * 0.5} ${lerp(hy, low, 0.8)} 180 ${low}`} fill="none" stroke="#3B3782" strokeWidth={7} strokeLinecap="round" />{low - hy > 60 ? [-110, 0, 110].map((x, i) => <g key={x} transform={`translate(${x + b * 0.4} ${lerp(hy, low, 0.62)}) rotate(${flap * (x / 14)}) scale(${0.78} ${0.78 * clamp01((low - hy) / 160)})`}><Motif color="#EFC272" sw={7} /></g>) : null}</g> : null} />
					{/* жайылған көрпе */}
					{lay > 0.2 ? <g opacity={ramp(lay, 0.2, 0.6)} strokeLinejoin="round"><path d={`M 420 ${MY - 26} C 560 ${MY - 44 - (1 - lay) * 60} 860 ${MY - 44 - (1 - lay) * 60} 1026 ${MY - 26} V ${MY + 14} H 410 Z`} fill="#5E59AE" stroke={L} strokeWidth={4.5} /></g> : null}
					<BedFront />
					{lay > 0.2 ? <g opacity={ramp(lay, 0.2, 0.6)}><path d={`M 412 ${MY + 4} H 1026 V ${1176 + Math.sin(t * 5) * 4 * (1 - pil)} C 900 1190 700 1164 412 1180 Z`} fill="#4E4A9C" stroke={L} strokeWidth={4.5} strokeLinejoin="round" /><rect x={412} y={MY + 4} width={614} height={20} fill={CREAM} stroke={L} strokeWidth={3.5} />{[500, 620, 740, 860, 970].map((x) => <g key={x} transform={`translate(${x} 1150) scale(0.55)`}><Motif color="#EFC272" sw={8} /></g>)}</g> : null}
					{/* жастық: қаққанда секіреді */}
					<g transform={`translate(${324} ${MY - 34 - hit * 46 - (pil > 0 ? Math.sin(Math.min(1, pil) * Math.PI) * 60 : 0)}) rotate(${-4 + flap * 9})`}><Pillow s={1 + (pil > 0 ? (pil - 1) * 0.4 : 0) - hit * 0.08} /></g>
					{/* шаң-тозаң */}
					{[0, 1, 2].map((n) => { const st = t0 + ((n + 0.72) * (t1 - t0)) / 3; return Array.from({length: 12}).map((_, i) => { const p = (t - st) / 0.95; if (p < 0 || p > 1) return null; const a = -Math.PI * (0.05 + 0.9 * rnd(i + n * 20)); const d = (1 - (1 - p) ** 2) * (170 + rnd(i + 3) * 230); return <circle key={n + '-' + i} cx={620 + Math.cos(a) * d * 1.25} cy={MY - 60 + Math.sin(a) * d * 0.8} r={(5 + rnd(i + n) * 10) * (1 - p * 0.5)} fill={i % 3 ? '#E9DDF3' : '#FFE7A6'} opacity={(1 - p) * 0.85} />; }); })}
					{t > t1 + 0.4 ? [[420, 1020], [760, 1040], [960, 1010], [330, 960]].map(([x, y], i) => <PopIn key={i} t={t} at={t1 + 0.45 + i * 0.1} x={x} y={y} out={dur - 0.1}><g transform={`rotate(${t * 50})`}><Star r={26} fill="#FFDF8E" /></g></PopIn>) : null}
				</Cam>
			</Svg>
			<Title c={c} n={2} text="ТӨСЕКТІ ҚАҒЫП АЛУ" at={wt('төсегіңізді') - 0.35} size={84} src="Бұхари, 6320" />
		</AbsoluteFill>
	);
};

// ============ 3. АЯТҮЛ КҮРСИ ============
const S3: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, dur, wt, mouth} = c;
	const px = 440, s = 1.12, gy = 1332, ny = neckY(PJ, gy, s, 1);
	const op = sp(t, 0.1, 13, 90);
	const g = ramp(t, wt('аятүл') - 0.2, wt('аятүл') + 0.7);
	const by = 128 + Math.sin(t * 1.5) * 4;
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={lerp(1.02, 1.12, ramp(t, 0, dur, easeIO))} cx={lerp(560, 520, ramp(t, 0, dur, easeIO))} cy={945}>
					<Room t={t} on={0.85} cam={lerp(-22, 26, t / dur)} phone />
					<BedBack /><g transform={`translate(330 ${MY - 40}) rotate(-6)`}><Pillow /></g><BedFront />
					<g transform={`translate(${px} ${ny + s * by})`} opacity={g * 0.5}>{Array.from({length: 14}).map((_, i) => <path key={i} transform={`rotate(${i * 25.7 + t * 9})`} d="M -26 -640 L 0 0 L 26 -640 Z" fill="#FFE7A6" opacity={0.22 + 0.1 * Math.sin(t * 2 + i)} />)}</g>
					<Glow x={px} y={ny + 60} r={420} o={g * 0.75} c="#FFDF8E" />
					<S x={px} gy={gy} s={s} t={t} sit={1} mouth={mouth} headTilt={4 + Math.sin(t * 1.1) * 2} look={Math.sin(t * 2.2) * 0.45} expr="soft"
						rh={{x: -106, y: by + 34}} lh={{x: 106, y: by + 34}} rBend={1} lBend={-1}
						front={<g transform={`translate(0 ${by}) scale(${lerp(0.3, 0.86, op)} 0.86)`}><Book t={t} g={g} /></g>} />
					{/* айналған жұлдыздар шеңбері */}
					{Array.from({length: 10}).map((_, i) => { const a = (i / 10) * Math.PI * 2 + t * 0.5; return <g key={i} opacity={g * (0.6 + 0.4 * Math.sin(t * 3 + i))} transform={`translate(${px + Math.cos(a) * 335 * g} ${ny - 60 + Math.sin(a) * 250 * g})`}><Star r={12 + (i % 3) * 6} fill="#FFDF8E" /></g>; })}
					<Motes t={t} n={24} />
				</Cam>
			</Svg>
			<Title c={c} n={3} text="АЯТҮЛ КҮРСИДІ ОҚУ" at={wt('аятүл')} size={84} src="Бұхари, 2311" />
		</AbsoluteFill>
	);
};

// ============ 4. ҮШ СҮРЕ ============
const Card: React.FC<{t: number; at: number; i: number; name: string; lit: number; small: number}> = ({t, at, i, name, lit, small}) => {
	const k = sp(t, at, 12, 130);
	if (k <= 0.001) return null;
	const cols = ['#7A5BA8', '#3E5BA5', '#1F6B57'][i];
	const x = 215 + i * 325;
	return (
		<g transform={`translate(${x} ${lerp(480, 398, small) + Math.sin(t * 1.8 + i) * 7 * (1 - small) + (1 - k) * 220}) scale(${k * lerp(1, 0.7, small) * (1 + lit * 0.07)}) rotate(${(1 - k) * 25 + (i - 1) * 3 * (1 - small)})`} strokeLinejoin="round">
			<rect x={-140} y={-185} width={280} height={370} rx={34} fill="#FFDF8E" opacity={0.25 + lit * 0.45} transform="scale(1.07 1.05)" />
			<rect x={-140} y={-185} width={280} height={370} rx={34} fill={cols} stroke={GOLD} strokeWidth={8} /><rect x={-118} y={-163} width={236} height={326} rx={24} fill="none" stroke={CREAM} strokeWidth={3} strokeDasharray="10 8" strokeDashoffset={-t * 24} />
			<g transform="translate(0 -52)">
				<g transform={`rotate(${t * 14})`}><rect x={-56} y={-56} width={112} height={112} rx={10} fill="none" stroke={GOLD} strokeWidth={5} /><rect x={-56} y={-56} width={112} height={112} rx={10} fill="none" stroke={GOLD} strokeWidth={5} transform="rotate(45)" /></g>
				{i === 0 ? <Star r={42} fill={CREAM} /> : i === 1 ? <g><path d="M -44 20 A 44 44 0 0 1 44 20 Z" fill={GOLD} />{[-60, -30, 0, 30, 60].map((a) => <path key={a} d="M 0 -34 V -52" transform={`translate(0 20) rotate(${a})`} stroke={GOLD} strokeWidth={7} strokeLinecap="round" />)}<path d="M -56 22 H 56" stroke={CREAM} strokeWidth={6} strokeLinecap="round" /></g> : <g fill={CREAM}>{[-26, 26, 0].map((q, j) => <g key={q} transform={`translate(${q} ${j === 2 ? 4 : -4})`}><circle cy={-14} r={13} /><path d="M -19 24 C -19 2 19 2 19 24 Z" /></g>)}</g>}
			</g>
			<text y={92} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={i === 0 ? 47 : 54} fill="#FFF" stroke={NAVY} strokeWidth={8} paintOrder="stroke">{name}</text>
			<g transform="translate(0 134) scale(0.5)"><Motif color={GOLD} sw={8} /></g>
		</g>
	);
};
// Сипау: бас → жүз → дене. p: 0..1
const wipe = (p: number, sd: 1 | -1): P2 => {
	const K: [number, P2][] = [[0, {x: 19, y: 80}], [0.16, {x: 62, y: -200}], [0.3, {x: 74, y: -160}], [0.42, {x: 52, y: -120}], [0.58, {x: 44, y: -40}], [0.74, {x: 40, y: 70}], [0.9, {x: 50, y: 170}], [1, {x: 74, y: 205}]];
	let j = 0;
	while (j < K.length - 2 && p > K[j + 1][0]) j++;
	const k = easeIO(clamp01((p - K[j][0]) / (K[j + 1][0] - K[j][0])));
	const q = mix2(K[j][1], K[j + 1][1], k);
	return {x: q.x * sd, y: q.y};
};
// қол иықтан жоғары көтерілсе, шынтақ сыртқа қарайды
const bend = (y: number) => lerp(-1, 1, easeIO(clamp01((y + 70) / 120)));
const S4: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, dur, wt, mouth} = c;
	const tc = [wt('ықылас'), wt('фалақ'), wt('нас')];
	const ta = wt('алақанға'), tu = wt('үрлеп'), td = wt('денеңізді'), tw = wt('үш');
	const small = ramp(t, ta - 0.35, ta + 0.25, easeIO);
	const cup = ramp(t, tc[0] - 0.7, tc[0] - 0.2, easeIO);
	// үрлеп-сипаудың 1-ші (баяу) айналымы, сосын 3 ретке толтыратын қайталау
	const end = dur - 0.75;
	const cyc: [number, number, number][] = [[tu, td, td + 1.15]];
	const q0 = td + 1.35, qd = (end - q0) / 2;
	for (let i = 0; i < 2; i++) cyc.push([q0 + i * qd, q0 + i * qd + 0.42, q0 + (i + 1) * qd - 0.12]);
	let p = 0, blow = 0, n = 0;
	cyc.forEach(([a, b, e], i) => {
		if (t >= a) n = i + 1;
		if (t >= a - 0.1 && t < e + 0.15) { p = clamp01((t - b) / (e - b)); blow = pulse(t, a, b + 0.12, 0.12); }
	});
	if (t > cyc[2][2] + 0.15) p = 1;
	const back = cyc.slice(0, 2).reduce((m, [, , e], i) => (t > e && t < cyc[i + 1][1] ? ramp(t, e, cyc[i + 1][0], easeIO) : m), -1);
	const pose = (sd: 1 | -1): P2 => {
		const w = back >= 0 && t < cyc[n === 0 ? 0 : n - 1][1] + 0.001 ? mix2(wipe(1, sd), wipe(0, sd), back) : wipe(p, sd);
		return mix2({x: sd * 78, y: 205}, w, cup);
	};
	const px = 540, s = 1.0, gy = 1332, ny = neckY(PJ, gy, s, 1);
	const cnt = t > tu - 0.1 ? 1 : 0;
	const wiping = p > 0.02 && p < 0.99;
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={lerp(1, 1.07, ramp(t, ta - 0.3, tu + 0.4, easeIO))} cx={540} cy={lerp(945, 938, small)}>
					<Room t={t} on={0.9} cam={Math.sin(t * 0.45) * 20} phone />
					<BedBack /><g transform={`translate(324 ${MY - 40}) rotate(-6)`}><Pillow /></g><BedFront />
					<Glow x={px} y={ny} r={400} o={0.45 + 0.4 * (wiping ? 1 : 0) * Math.sin(p * Math.PI)} c="#FFDF8E" />
					<S x={px} gy={gy} s={s} t={t} sit={1} mouth={blow > 0.2 ? 0 : mouth} armsFront headTilt={blow * 4 + Math.sin(t * 1.2) * 1.5} expr={blow > 0.2 ? 'surprised' : p > 0.35 && p < 0.72 ? 'sleep' : 'smile'} rOpen lOpen
						rBend={bend(pose(-1).y)} lBend={-bend(pose(1).y)} rh={pose(-1)} lh={pose(1)}
						over={<g>
							{blow > 0 ? Array.from({length: 9}).map((_, i) => { const q = (t * 2.3 + i / 9) % 1; return <g key={i} transform={`translate(${(rnd(i) - 0.5) * 60 * (0.4 + q)} ${lerp(-46, 84, q)})`} opacity={blow * Math.sin(q * Math.PI)}><path d="M -16 0 C -8 -8 0 8 16 0" stroke="#E6F4FF" strokeWidth={5} fill="none" strokeLinecap="round" /></g>; }) : null}
							{wiping ? [-1, 1].map((sd) => Array.from({length: 7}).map((_, i) => { const w = wipe(Math.max(0, p - i * 0.022), sd as 1 | -1); return <g key={sd + '' + i} transform={`translate(${w.x + (rnd(i + 5) - 0.5) * 46} ${w.y + (rnd(i) - 0.5) * 40}) rotate(${t * 90})`} opacity={0.9 - i * 0.11}><Star r={15 - i * 1.4} fill="#FFE08A" /></g>; })) : null}
						</g>} />
					<Motes t={t} n={16} />
				</Cam>
				{['ЫҚЫЛАС', 'ФАЛАҚ', 'НАС'].map((nm, i) => <Card key={nm} t={t} at={tc[i] - 0.12} i={i} name={nm} small={small} lit={pulse(t, tc[i], (tc[i + 1] ?? tc[i] + 0.7) + 0.1, 0.12)} />)}
				{/* 1-2-3 санағышы */}
				{cnt > 0 ? <g transform={`translate(905 ${800}) scale(${sp(t, tu - 0.1, 10, 160)})`}>
					<circle r={100} fill={NAVY} stroke="#FFF7E0" strokeWidth={6} /><circle r={84} fill="none" stroke="#4E4A9C" strokeWidth={13} />
					<circle r={84} fill="none" stroke={GOLD} strokeWidth={13} strokeLinecap="round" transform="rotate(-90)" strokeDasharray={528} strokeDashoffset={528 * (1 - lerp((n - 1) / 3, n / 3, n ? ramp(t, cyc[n - 1][0], cyc[n - 1][0] + 0.4) : 0))} />
					<g transform={`scale(${n ? 0.55 + 0.45 * sp(t, cyc[n - 1][0], 8, 220) : 1})`}><text y={36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={104} fill={GOLD}>{Math.max(1, n)}</text></g>
					<g transform="translate(0 142)"><rect x={-86} y={-28} width={172} height={56} rx={28} fill={GOLD} stroke="#FFF7E0" strokeWidth={4} opacity={ramp(t, tw - 0.1, tw + 0.1)} /><text y={14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill={NAVY} opacity={ramp(t, tw - 0.1, tw + 0.1)}>ҮШ РЕТ</text></g>
				</g> : null}
			</Svg>
			<div style={{position: 'absolute', top: 176, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${sp(t, 0.15, 10, 170)})`}}><div style={{width: 92, height: 92, borderRadius: 60, background: GOLD, border: '6px solid #FFF7E0', fontFamily: FONT, fontWeight: 900, fontSize: 56, lineHeight: '88px', textAlign: 'center', color: NAVY}}>4</div></div>
			<Chip t={t} at={ta - 0.15} text="Бұхари, 5017" top={542} />
		</AbsoluteFill>
	);
};

// ============ Жату ============  Сафияның оң жағы — экранда СОЛ жақ; -82° бұрғанда оң қыры төменге (төсекке) тиеді.
const HIPL = 225;
const Lying: React.FC<{t: number; k: number; q: number; mouth: number; expr: PersonProps['expr']; hug?: number}> = ({t, k, q, mouth, expr}) => {
	const a = lerp(0, -83, k);
	const hx = lerp(660, 716, k), hy = lerp(1330 - 174, MY - 88, k) - Math.sin(k * Math.PI) * 26;
	const gy = 1330 - lerp(1330 - 174, 1330 - 235, k) + 1330 - 1330; // мойынға қатысты
	const ground = HIPL + lerp(174, 235, k) + gy * 0;
	const person = (
		<g transform={`translate(${hx} ${hy}) rotate(${a}) translate(0 ${-HIPL})`}>
			<S sock x={0} gy={ground} s={1} t={t} sit={1 - k} noShadow mouth={mouth} expr={expr} headTilt={lerp(0, 9, k)} rh={mix2(REST_RH, {x: -92, y: -66}, k)} rOpen lh={mix2(REST_LH, {x: 74, y: 268}, k)} />
		</g>
	);
	return (
		<g>
			<BedBack />
			<g transform={`translate(330 ${MY - 38}) rotate(${lerp(-6, -2, k)})`}><Pillow s={1 - k * 0.1} /></g>
			{k > 0.86 ? person : null}
			<BedFront />
			{k > 0.86 ? null : person}
			{k > 0.86 ? <g><path d={`M 222 ${MY - 6} C 260 ${MY - 34} 400 ${MY - 30} 450 ${MY - 4} C 452 ${MY + 16} 440 ${MY + 24} 420 ${MY + 24} C 340 ${MY + 34} 260 ${MY + 30} 232 ${MY + 20} C 220 ${MY + 12} 218 ${MY + 2} 222 ${MY - 6} Z`} fill="#FFF7E8" stroke={L} strokeWidth={4} strokeLinejoin="round" opacity={ramp(k, 0.86, 0.95)} /></g> : null}
			<Quilt k={q} t={t} />
		</g>
	);
};
const S5: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, dur, wt, mouth} = c;
	const to = wt('оң');
	const k = ramp(t, to - 0.55, to + 0.35, easeIO);
	const q = ramp(t, to + 0.75, to + 1.6, easeIO);
	const lab = to + 0.45;
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={lerp(1.02, 1.12, ramp(t, to - 0.4, to + 1.4, easeIO))} cx={lerp(560, 545, k)} cy={lerp(960, 985, k)}>
					<Room t={t} on={0.75} cam={Math.sin(t * 0.5) * 14} phone />
					<Lying t={t} k={k} q={q} mouth={mouth} expr={t > to + 1.7 ? 'happy' : 'smile'} />
					{/* оң жақ белгісі: төсекке тиіп тұрған қыры */}
					<g opacity={ramp(t, lab, lab + 0.2)} transform={`translate(560 ${1262 - Math.abs(Math.sin(t * 4.5)) * 14})`}><path d="M -22 74 V 26 H -48 L 0 -30 L 48 26 H 22 V 74 Z" fill={GOLD} stroke={NAVY} strokeWidth={7} strokeLinejoin="round" /></g>
					<PopIn t={t} at={wt('жату') + 0.25} x={865} y={905}><Check p={ramp(t, wt('жату') + 0.4, wt('жату') + 0.8)} r={74} /></PopIn>
					<Motes t={t} n={14} />
				</Cam>
			</Svg>
			<Title c={c} n={5} text="ОҢ ЖАҚ ҚЫРЫМЕН ЖАТУ" at={to} size={62} src="Бұхари, 247" />
		</AbsoluteFill>
	);
};

// ============ 6. ҰЙҚЫ ДҰҒАСЫ ============
const S6: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, dur, wt, mouth} = c;
	const tb = wt('бисмикә'), te = wt('ахя') + 0.6, tm = wt('мағынасы'), ts = wt('сенің');
	const card = sp(t, tb - 0.6, 14, 110);
	const ws = [wt('бисмикә'), wt('амуту'), wt('уа')];
	const kz: [string, number][] = [['Бисмикә', ws[0]], ['амуту', ws[1]], ['уа ахя', ws[2]]];
	const mean: [string, number][] = [['Сенің', ts], ['атыңмен', wt('атыңмен')], ['өлемін', wt('өлемін')], ['және', wt('және')], ['тірілемін.', wt('тірілемін')]];
	const on = (at: number) => t >= at - 0.03;
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={lerp(1.12, 1.32, ramp(t, 0, tb, easeIO))} cx={lerp(545, 480, ramp(t, 0, tb, easeIO))} cy={lerp(985, 952, ramp(t, 0, tb, easeIO))}>
					<Room t={t} on={0.6} cam={lerp(-10, 24, t / dur)} phone />
					<Glow x={330} y={960} r={420} o={0.5 * card} c="#FFDF8E" />
					<Lying t={t} k={1} q={1} mouth={mouth} expr={t > te && t < tm ? 'sleep' : 'soft'} />
					{/* дұға — алтын ұшқындар болып көтеріледі */}
					{t > tb ? Array.from({length: 16}).map((_, i) => { const p = ((t - tb) * 0.42 + rnd(i)) % 1; if (t - tb < rnd(i) * 1.2) return null; return <g key={i} transform={`translate(${lerp(390, 480 + (rnd(i + 3) - 0.5) * 620, p)} ${lerp(990, 640, p)}) rotate(${t * 60 + i * 20})`} opacity={Math.sin(p * Math.PI) * 0.95}><Star r={9 + rnd(i + 6) * 11} fill="#FFDF8E" /></g>; }) : null}
				</Cam>
			</Svg>
			<div style={{opacity: 1 - ramp(t, tb - 0.75, tb - 0.45)}}><Title c={c} n={6} text="ҰЙҚЫ ДҰҒАСЫ" at={0.55} size={108} src="Бұхари, 6312" /></div>
			{card > 0.001 ? (
				<div style={{position: 'absolute', top: 172, left: 56, right: 56, height: lerp(420, 620, ramp(t, tm - 0.15, tm + 0.35, easeIO)), transform: `translateY(${(1 - card) * -120}px) scale(${0.85 + 0.15 * card})`, opacity: Math.min(1, card * 1.3), background: 'linear-gradient(180deg,#2C2768 0%,#4A3B8C 100%)', border: `7px solid ${GOLD}`, borderRadius: 44, boxShadow: '0 16px 50px rgba(8,6,40,.55)', overflow: 'hidden', textAlign: 'center'}}>
					<div style={{position: 'absolute', inset: 14, border: '3px dashed rgba(255,243,207,.55)', borderRadius: 30}} />
					{/* арабша: оңнан солға маскамен ашылады, әріптер бөлінбейді */}
					<div dir="rtl" lang="ar" style={{position: 'absolute', top: 40, left: 30, right: 30, fontFamily: AR, fontWeight: 700, fontSize: 112, lineHeight: '190px', color: GOLD, textShadow: '0 0 34px rgba(255,212,92,.55)', clipPath: `inset(-20px -20px -20px ${(1 - ramp(t, tb - 0.25, te - 0.4, (v) => v)) * 100}%)`}}>بِاسْمِكَ أَمُوتُ وَأَحْيَا</div>
					<div style={{position: 'absolute', top: 240, left: 30, right: 30, display: 'flex', justifyContent: 'center', gap: 20, fontFamily: FONT, fontWeight: 900, fontSize: 60, color: '#FFF', WebkitTextStroke: `9px ${NAVY}`, paintOrder: 'stroke fill'}}>{kz.map(([w, at], i) => { const k = sp(t, at - 0.05, 12, 190); return <span key={i} style={{display: 'inline-block', opacity: Math.min(1, k), transform: `translateY(${(1 - k) * 26}px)`}}>{w}</span>; })}</div>
					<div style={{position: 'absolute', top: 334, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: ramp(t, tb, tb + 0.4)}}><div style={{fontFamily: FONT, fontWeight: 700, fontSize: 32, color: '#3C2A1A', background: 'rgba(255,250,240,.95)', border: `3px solid ${C.gold}`, borderRadius: 40, padding: '6px 26px'}}>📖 Бұхари, 6312</div></div>
					<div style={{position: 'absolute', top: 420, left: 40, right: 40, opacity: ramp(t, tm - 0.05, tm + 0.25)}}>
						<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 38, color: '#D9C3F0'}}>Мағынасы:</div>
						<div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 16px', marginTop: 4, fontFamily: FONT, fontWeight: 900, fontSize: 48, lineHeight: 1.2}}>{mean.map(([w, at], i) => <span key={i} style={{color: on(at) ? CREAM : 'rgba(255,243,207,.28)'}}>{w}</span>)}</div>
					</div>
				</div>
			) : null}
		</AbsoluteFill>
	);
};

// ============ ФИНАЛ ============
const ICON: React.ReactNode[] = [
	<g transform="scale(1.35)"><path d={drop} fill="#8FD0F2" stroke="#FFF" strokeWidth={4} /></g>,
	<g transform="scale(0.36)"><Pillow /></g>,
	<g transform="translate(0 2) scale(0.36)"><Book t={0} g={0} /></g>,
	<g fill={CREAM} stroke={L} strokeWidth={3}>{[-1, 1].map((s) => <path key={s} transform={`scale(${s} 1)`} d="M 3 34 C 34 32 42 4 40 -26 C 36 -34 30 -28 29 -18 C 26 0 14 8 3 10 Z" />)}<text y={-10} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={32} fill={GOLD} stroke="none">×3</text></g>,
	<g><path d="M -46 24 H 46 M -46 -14 V 34 M 46 10 V 34" stroke={CREAM} strokeWidth={8} strokeLinecap="round" /><circle cx={-24} cy={-1} r={13} fill="#F2C7A0" stroke={L} strokeWidth={3} /><path d="M -8 18 C -6 -10 44 -8 44 18 Z" fill="#C5A0D6" stroke={L} strokeWidth={3} /></g>,
	<g transform="translate(-4 2)"><Moon r={34} t={0} /></g>,
];
const Final: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, dur, wt, mouth} = c;
	const tk = wt('жақындарыңызға');
	const off = ramp(t, 1.5, 2.6, easeIO);
	const go = ramp(t, 1.9, 4.0, easeIO);
	const mx = WIN.x + 62, my = WIN.y - 118;
	const z = lerp(1.3, 3.1, go);
	const sky = ramp(t, 3.0, 4.0, easeIO);
	const sleep = t > 0.5;
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={z} cx={lerp(480, mx, go)} cy={lerp(952, my + 40, go)}>
					<Room t={t} on={0.6 * (1 - off)} phone />
					<Lying t={t} k={1} q={1} mouth={sleep ? 0 : mouth} expr={sleep ? 'sleep' : 'soft'} />
					<Dim o={off * 0.4 * (1 - go * 0.7)} />
					<g transform={`translate(${WIN.x} ${WIN.y})`} opacity={off * (1 - sky)}><path d="M -170 -225 H 170 L 60 480 H -420 Z" fill="#CFE0FF" opacity={0.1} /></g>
					{[0, 1, 2].map((i) => { const p = ((t - 0.8) * 0.45 + i / 3) % 1; return t > 0.8 ? <text key={i} x={330 + p * 70 + Math.sin(p * 7) * 14} y={880 - p * 170} fontFamily={FONT} fontWeight={900} fontSize={34 + p * 34} fill={CREAM} stroke={NAVY} strokeWidth={7} paintOrder="stroke" opacity={Math.sin(p * Math.PI) * (1 - go)}>z</text> : null; })}
				</Cam>
				{/* айға өту: аспан толық экранға жайылады */}
				{sky > 0 ? <g opacity={sky}>
					<defs><linearGradient id="fs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#12153F" /><stop offset="0.6" stopColor="#3A3582" /><stop offset="1" stopColor="#6A4F9C" /></linearGradient></defs>
					<rect width={W} height={H} fill="url(#fs)" /><g transform="translate(540 850)"><NightSky t={t} w={1080} h={1700} n={80} seed={3} /></g>
					<g transform="translate(-60 0)">{Array.from({length: 13}).map((_, i) => <g key={i} transform={`translate(${i * 100} 90) scale(0.55)`} opacity={0.6}><Motif color="#EFC272" sw={7} /></g>)}</g>
					<path d="M 0 1920 V 1650 C 140 1560 240 1650 380 1600 C 520 1540 640 1660 780 1600 C 900 1550 1000 1620 1080 1590 V 1920 Z" fill="#221F58" />
				</g> : null}
				<g opacity={sky} transform={`translate(540 ${lerp(860, 900, sky)}) scale(${lerp(0.8, 1, sky)})`}><Glow x={0} y={0} r={360} o={0.55} /><Moon r={138} t={t} /></g>
				{ICON.map((ic, i) => {
					const k = sp(t, 3.7 + i * 0.2, 11, 120);
					if (k <= 0.001) return null;
					const a = -Math.PI / 2 + (i / 6) * Math.PI * 2 + (1 - Math.min(1, k)) * 0.8 + Math.sin(t * 0.5) * 0.06;
					return <g key={i} transform={`translate(${540 + Math.cos(a) * 335 * k} ${900 + Math.sin(a) * 325 * k}) scale(${k * (1 + 0.07 * Math.max(0, Math.sin(t * 2.6 - i)))})`}><circle r={78} fill="#4E3D8F" stroke={GOLD} strokeWidth={7} /><circle r={66} fill="none" stroke={CREAM} strokeWidth={2.5} strokeDasharray="7 8" transform={`rotate(${t * 20})`} />{ic}<g transform="translate(56 -56)"><circle r={24} fill={GOLD} stroke="#FFF" strokeWidth={4} /><text y={10} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={29} fill={NAVY}>{i + 1}</text></g></g>;
				})}
			</Svg>
			<BigText t={t} at={tk - 0.05} text="ЖАҚЫНДАРЫҢЫЗҒА ДА" top={215} size={68} stroke={NAVY} />
			<BigText t={t} at={wt('еске') - 0.05} text="ЕСКЕ САЛЫҢЫЗ" top={300} size={98} color={GOLD} glow stroke={NAVY} />
		</AbsoluteFill>
	);
};
export const SCENES: Record<string, React.FC<{c: SceneCtx}>> = {intro: Intro, s1: S1, s2: S2, s3: S3, s4: S4, s5: S5, s6: S6, final: Final};
