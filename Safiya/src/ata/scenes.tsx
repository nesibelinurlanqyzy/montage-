import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, Hand} from '../Safiya';
import {Cam, H, SceneCtx, W, clamp01, easeIO, lerp, ramp, sp} from '../lib';
import {LOOKS, Look, Person, PersonProps, REST_LH, REST_RH, mix2, neckY} from '../sadaqa/rig';
import {Glow, HeartFlow, HeartShape, Rise} from '../sadaqa/world';
import {Bub, Calm, Clock, Finger, Txt, pulse} from '../ashu/world';
import {HandPhone, Lines, Num} from '../ashu/scenes';
import {Aul, Baursaks, BigPhone, City, Counter, Dish, Home, INK, Icon, Kitchen, Laugh, Msg, Piala, Soap, SofaBack, SofaFront, Teapot, morph} from './world';

const L = C.line;
const GOLD = '#FFD45C';
const SY = 1112;
const SAF = LOOKS.safiya, ANA = LOOKS.ana, AKE = LOOKS.ake;
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute', inset: 0}}>{children}</svg>;
const S: React.FC<Omit<PersonProps, 'who'>> = (p) => <Person who={SAF} {...p} />;
const Rays: React.FC<{t: number; o: number; y?: number}> = ({t, o, y = 860}) => <g opacity={o}>{Array.from({length: 16}).map((_, i) => <path key={i} transform={`translate(540 ${y}) rotate(${i * 22.5 + t * 6})`} d="M -70 -1600 L 0 0 L 70 -1600 Z" fill="#FFF3CF" opacity={0.45} />)}</g>;
const talk = (t: number, a: number, b: number) => (t > a && t < b ? Math.abs(Math.sin(t * 13)) * 0.6 + 0.12 * Math.abs(Math.sin(t * 31)) : 0);
const PH_R = {x: -36, y: 160}, PH_L = {x: 40, y: 160};
const seatSh = (who: Look, gy: number, s: number) => neckY(who, gy, s, 1);

// ============ КІРІСПЕ ============
const Intro: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, dur, mouth} = c;
	const s = 1.08, gy = 1335, x = 540;
	const ny = seatSh(SAF, gy, s);
	const out: [number, number, number, string, number, boolean][] = [[0.05, 205, 890, 'Сәлем!', 190, false], [0.35, 880, 820, 'Хаха', 160, true], [0.75, 170, 730, '', 90, false], [1.05, 890, 660, 'Кеттік!', 190, true], [1.5, 215, 600, 'Көрдің бе?', 250, false], [1.95, 885, 950, '', 90, true]];
	const ty = Math.sin(t * 22) * 4;
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={lerp(1.14, 1.0, ramp(t, 0, 1.6, easeIO)) + 0.03 * ramp(t, 1.6, dur)} cx={540} cy={960}>
					<Home t={t} cam={t * 5} /><SofaBack y={SY} /><SofaFront y={SY} />
					<S x={x} gy={gy} s={s} t={t} sit={1} mouth={mouth} expr={t > 1.9 ? 'happy' : 'smile'} headTilt={4 + Math.sin(t * 2) * 2} look={Math.sin(t * 2.2) * 0.4} rh={{x: PH_R.x, y: 160 + ty}} lh={{x: PH_L.x, y: 160 - ty}} front={<g transform="translate(3 136)"><HandPhone /></g>} />
					{out.map(([at, bx, by, tx, w, mine], i) => { const k = sp(t, at, 11, 110); const q = clamp01(k); return k > 0.001 ? <g key={i} transform={`translate(${lerp(x, bx, k)} ${lerp(ny + 130, by, k) - Math.sin(q * Math.PI) * 60 + Math.sin(t * 2 + i) * 7}) scale(${0.3 + 0.7 * k}) rotate(${Math.sin(t * 1.6 + i) * 3})`}><Msg w={w} mine={mine} h={80}>{tx ? <Txt size={36} fill={mine ? '#FFF' : INK}>{tx}</Txt> : <Laugh r={29} />}</Msg></g> : null; })}
				</Cam>
			</Svg>
			<Lines t={t} top={205} rows={[['АТА-АНАҢЫЗҒА', 104, 0.5], ['БҮГІН НЕ АЙТТЫҢЫЗ?', 68, 1.2, GOLD]]} />
		</AbsoluteFill>
	);
};

// ============ «КЕЙІН» ============
const Chat: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, dur, wt, mouth} = c;
	const call = wt('ал') - 0.25, tk = wt('кейін');
	const kit = wt('саламыз') + 0.45; // ас үйге ауысу
	const inC = sp(t, call, 13, 120) * (1 - ramp(t, tk + 0.45, tk + 0.8, easeIO));
	const press = pulse(t, tk + 0.12, tk + 0.42, 0.1);
	const ring = t > call + 0.1 && t < tk + 0.1 ? clamp01(0.5 + 1.5 * Math.sin(t * 9)) : 0;
	const reach = ramp(t, tk - 0.45, tk + 0.12, easeIO), away = ramp(t, tk + 0.45, tk + 0.9, easeIO);
	const at = [0.15, 0.55, 0.95, 1.35, 1.75, 2.15];
	const px = 775, py = 880;
	const wipe = ramp(t, kit, kit + 0.5, easeIO);
	const m = t - kit;
	const ty = Math.sin(t * 22) * 4 * (inC > 0.1 ? 0 : 1);
	return (
		<AbsoluteFill>
			{wipe < 1 ? <><Svg>
				<Cam z={1 + 0.03 * ramp(t, 0, kit)} cx={540} cy={960}>
					<Home t={t} cam={20} />
					<S x={272} gy={1335} s={1.04} t={t} mouth={mouth} expr={inC > 0.3 && t < tk ? 'surprised' : 'smile'} headTurn={0.6} look={0.6} headTilt={3 + Math.sin(t * 2) * 2} rh={{x: -36, y: 156 + ty}} lh={{x: 40, y: 156 - ty}} front={<g transform={`translate(${3 + Math.sin(t * 85) * 4 * ring} 132)`}><HandPhone s={0.96} /></g>} />
				</Cam>
				<g transform={`translate(${px + (1 - sp(t, 0.05, 13, 120)) * 500} ${py}) rotate(3) scale(0.98)`}><BigPhone t={t} at={at} call={inC} press={press} ring={ring} /></g>
				<g transform={`translate(${lerp(960, 664, reach) + away * 300} ${lerp(1560, 1160, reach) + away * 420}) scale(${1.15 - press * 0.07})`} opacity={ramp(t, tk - 0.5, tk - 0.3) * (1 - away)}><Finger c="#7B2C35" /></g>
			</Svg><Lines t={t} top={200} rows={[['ДОСТАРҒА —', 84, 0.15], ['КҮНІ БОЙЫ', 92, wt('күні') - 0.05, GOLD]].map((r) => r as [string, number, number, string?]).filter(() => t < call)} /><Lines t={t} top={200} rows={[['АНАМА —', 84, wt('анамыздың') - 0.05], ['«КЕЙІН...»', 108, tk - 0.05, GOLD]].map((r) => r as [string, number, number, string?]).filter(() => t >= call)} /></> : null}
			{wipe > 0 ? (
				<AbsoluteFill style={{clipPath: wipe < 1 ? `circle(${wipe * 1300}px at 640px 1160px)` : undefined}}>
					<Svg>
						<Cam z={lerp(1.0, 1.16, ramp(m, 0, dur - kit, easeIO))} cx={540} cy={lerp(960, 900, ramp(m, 0, 2.4, easeIO))}>
							<Kitchen t={t} back cam={m * 8} />
							<Person who={ANA} x={540} gy={1345} s={1.04} t={t} mood={lerp(0.2, -1, ramp(m, 0.3, 1.3, easeIO))} headTilt={lerp(0, 9, ramp(m, 0.5, 1.6, easeIO))} look={-0.1} rh={mix2({x: 62, y: 112}, {x: -30, y: 168}, ramp(m, 0.3, 1.1, easeIO))} lh={{x: 40, y: 172}} front={<g transform={`translate(4 ${lerp(118, 146, ramp(m, 0.3, 1.1, easeIO))})`}><HandPhone s={0.9} /></g>} />
							<g transform={`translate(815 ${930}) scale(${sp(m, 0.8, 11, 160)})`}><Bub w={300} h={112} fill="#FFFDF6"><Txt size={33} y={-20} fill={INK}>Қызым</Txt><Txt size={27} y={22} fill="#C0453B">жауап бермеді</Txt></Bub></g>
						</Cam>
						<rect width={W} height={H} fill="#2B3A66" opacity={0.2 * ramp(m, 0.4, 1.6)} />
					</Svg>
				</AbsoluteFill>
			) : null}
		</AbsoluteFill>
	);
};

// ============ ТӨРТ НӘРСЕ ============
const Four: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, dur, wt, mouth} = c;
	const t4 = wt('төрт');
	const idea = ramp(t, t4 - 0.15, t4 + 0.25, easeIO);
	const pos: [number, number][] = [[178, 850], [270, 590], [810, 590], [902, 850]];
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={lerp(1.0, 1.06, ramp(t, 0, dur, easeIO))} cx={540} cy={960}>
					<Home t={t} cam={-10} /><Rays t={t} o={idea * 0.8} /><Glow x={540} y={820} r={600} o={0.35 + 0.5 * idea} c="#FFF3CF" />
					<S x={540} gy={1335} s={1.06} t={t} mouth={mouth} expr={idea > 0.5 ? 'happy' : 'soft'} headTilt={lerp(-7, 2, idea) + Math.sin(t * 2)} look={lerp(-0.5, 0, idea)} hop={pulse(t, t4 - 0.1, t4 + 0.4, 0.22) * 26} rh={mix2({x: -20, y: 170}, {x: -165, y: 60 + Math.sin(t * 5) * 6}, idea)} rOpen={idea > 0.5} lh={mix2({x: 26, y: -20}, {x: 165, y: 60 - Math.sin(t * 5) * 6}, idea)} lOpen={idea > 0.5} />
					{pos.map(([x, y], i) => { const a = t4 + 0.05 + i * 0.2; const k = sp(t, a, 10, 150); return k > 0.001 ? <g key={i} transform={`translate(${lerp(540, x, k)} ${lerp(960, y, k) + Math.sin(t * 2.2 + i) * 7}) scale(${k * 1.12})`}><Icon i={i} /><g transform="translate(74 -72)"><circle r={34} fill={GOLD} stroke={L} strokeWidth={4.5} /><Txt size={42} fill={INK}>{String(i + 1)}</Txt></g></g> : null; })}
				</Cam>
			</Svg>
			<Lines t={t} top={200} rows={[['БҮГІН ЖАСАП КӨРІҢІЗ:', 66, wt('мына') - 0.05], ['4 ЖЫЛЫ ІС', 118, t4 - 0.05, GOLD]]} />
		</AbsoluteFill>
	);
};

// ============ 1. ҚАСЫНА ОТЫРУ ============
const S1: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, dur, wt, mouth} = c;
	const tp = wt('телефонды'), tq = wt('қойып'), to = wt('отырыңыз');
	const put = ramp(t, tp - 0.1, tq + 0.1, easeIO);
	const go = ramp(t, tq + 0.35, to + 0.1, easeIO);
	const sit = ramp(t, to, to + 0.65, easeIO);
	const near = ramp(t, to + 0.7, to + 1.4, easeIO);
	const x = lerp(285, 455, go), s = 1.02, gy = 1335;
	const wk = Math.sin(go * Math.PI);
	const glad = ramp(t, to - 0.2, to + 0.7);
	const down = put > 0.96;
	const hand = mix2({x: -36, y: 156}, {x: -150, y: 196}, put);
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={lerp(1.0, 1.1, ramp(t, to, dur, easeIO))} cx={lerp(540, 570, near)} cy={960}>
					<Home t={t} cam={Math.sin(t * 0.5) * 14} /><Glow x={580} y={880} r={560} o={glad * 0.7} c="#FFF0C0" /><SofaBack y={SY} /><SofaFront y={SY} />
					<g stroke={L} strokeWidth={4.5} strokeLinejoin="round"><path d="M 112 1108 L 100 1340 H 118 L 132 1108 Z M 196 1108 L 208 1340 H 190 L 176 1108 Z" fill="#8A5A36" /><ellipse cx={154} cy={1110} rx={104} ry={24} fill="#C98A5C" /><ellipse cx={154} cy={1102} rx={104} ry={24} fill="#E3B07A" /></g>
					<Rise t={t} at={to + 0.8} x={590} y={820} n={11} w={300} /><Person who={ANA} x={725} gy={1335} s={1.0} t={t} sit={1} mood={lerp(-0.4, 1, glad)} laugh={near > 0.9 && t % 2.6 < 1.7} headTurn={lerp(-0.2, -0.7, glad)} look={lerp(0, -0.7, glad)} headTilt={lerp(4, -5, near)} lh={{x: 46, y: 196}} rh={mix2({x: -40, y: 200}, {x: -150, y: 188}, near)} rBend={1} seed={7} />
					{down ? <g transform="translate(140 1096) scale(1.05 0.34) rotate(82)"><HandPhone s={0.95} /></g> : null}
					<S x={x} gy={gy} s={s} t={t} sit={sit} stride={wk > 0.05 ? Math.min(1, wk * 1.6) : 0} dist={go * 170} mouth={mouth} expr={near > 0.7 ? 'happy' : 'smile'} headTurn={lerp(lerp(-0.6 * put, 0.7, go), 0.6, sit)} look={lerp(-0.6 * put, 0.7, go)} headTilt={lerp(0, 7, near) + Math.sin(t * 1.8)} rh={go > 0 ? mix2(mix2({x: -150, y: 196}, REST_RH, clamp01(go * 3)), {x: -44, y: 200}, sit) : hand} lh={mix2(mix2(put < 1 ? {x: 40, y: 156} : REST_LH, REST_LH, put), {x: 128, y: 184}, near)} front={down ? null : <g transform={`translate(${lerp(3, hand.x - 6, put)} ${lerp(130, hand.y + 4, put)}) rotate(${put * 70})`}><HandPhone s={0.95} /></g>} />
				</Cam>
			</Svg>
			<Num t={t} n={1} />
			<Lines t={t} top={296} rows={[['ТЕЛЕФОНДЫ ҚОЙЫП,', 70, tp - 0.05], ['ҚАСЫНА ОТЫРЫҢЫЗ', 80, wt('қасына') - 0.05, GOLD]]} />
		</AbsoluteFill>
	);
};

// ============ 2. КҮНІҢІЗ ҚАЛАЙ ӨТТІ? ============
const S2: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, dur, wt, mouth} = c;
	const tk = wt('күніңіз'), te = wt('сұраңыз') + 0.45;
	const ask = pulse(t, tk - 0.1, te + 0.1, 0.25);
	const tell = ramp(t, te, te + 0.4, easeIO);
	const step = clamp01((t - te - 0.15) / 0.85) + clamp01((t - te - 1.0) / 0.85) + clamp01((t - te - 1.85) / 0.6);
	const sip = pulse(t, 0.3, tk + 0.1, 0.35);
	const cup = mix2({x: 60, y: 176}, {x: 26, y: 40}, sip);
	const ics = [<g key="s"><circle r={26} fill={GOLD} stroke={L} strokeWidth={4} />{Array.from({length: 8}).map((_, i) => <path key={i} transform={`rotate(${i * 45 + t * 40})`} d="M 0 -36 V -48" stroke={GOLD} strokeWidth={9} strokeLinecap="round" />)}</g>, <g key="b" stroke={L} strokeWidth={4.5} strokeLinejoin="round"><path d="M -16 -26 V -40 H 16 V -26" fill="none" strokeWidth={7} /><rect x={-42} y={-26} width={84} height={60} rx={9} fill="#A9744A" /><path d="M -42 2 H 42" /><rect x={-8} y={-5} width={16} height={15} fill={GOLD} /></g>, <Laugh key="l" r={40} />];
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={lerp(1.0, 1.05, ramp(t, 0, dur, easeIO))} cx={lerp(525, 555, tell)} cy={960}>
					<Kitchen t={t} cam={Math.sin(t * 0.5) * 16} /><Glow x={560} y={850} r={600} o={0.5} c="#FFF0C0" />
					<S x={300} gy={1352} s={0.98} t={t} sit={1} noShadow mouth={mouth} expr={tell > 0.6 ? 'happy' : 'smile'} headTurn={0.65} look={0.7} headTilt={lerp(0, 7, tell) + Math.sin(t * 2) * 1.5} rh={mix2({x: -60, y: 158}, {x: -60, y: 158}, 0)} lh={mix2({x: 70, y: 158}, {x: 165, y: 76 + Math.sin(t * 5) * 8}, ask)} lOpen={ask > 0.4} />
					<Person who={AKE} x={775} gy={1362} s={1.06} t={t} sit={1} noShadow seed={8} mouth={talk(t, te + 0.1, dur - 0.7)} mood={lerp(0.5, 1, tell)} laugh={t > te + 1.9} headTurn={lerp(-0.1, -0.65, ramp(t, tk - 0.2, tk + 0.3))} look={lerp(0, -0.7, ramp(t, tk - 0.2, tk + 0.3))} headTilt={sip * -4 + tell * Math.sin(t * 3) * 3} rh={mix2({x: -66, y: 164}, {x: -160, y: 76 + Math.sin(t * 6) * 16}, tell)} rOpen={tell > 0.4} lh={cup} over={<g transform={`translate(${cup.x - 4} ${cup.y - 8}) rotate(${sip * -12})`}><Piala t={t} steam={sip < 0.2} s={0.95} /></g>} />
					{/* дастарқан */}
					<g stroke={L} strokeWidth={4.5} strokeLinejoin="round"><path d="M 120 1180 V 1350 H 150 V 1180 Z M 930 1180 V 1350 H 960 V 1180 Z" fill="#8A5A36" /><path d="M 60 1110 H 1020 L 1040 1240 C 960 1262 880 1226 800 1246 C 700 1266 620 1228 540 1246 C 460 1264 380 1228 280 1246 C 200 1262 120 1228 40 1240 Z" fill="#B9473F" /><path d="M 60 1110 C 200 1080 880 1080 1020 1110 C 880 1136 200 1136 60 1110 Z" fill="#C9574A" /><path d="M 50 1204 C 200 1222 380 1194 540 1210 C 700 1226 880 1194 1030 1204" fill="none" stroke={GOLD} strokeWidth={6} /></g>
					<g transform="translate(540 1096)"><Baursaks /></g><g transform="translate(248 1096)"><Piala t={t + 0.4} steam /></g><g transform="translate(925 1100) scale(0.95)"><Teapot /></g>
					{ask > 0.01 ? <g transform={`translate(470 602) scale(${ask * 0.92})`}><Bub w={320} h={124} fill="#5FAFE6"><Txt size={38} y={-22}>Күніңіз</Txt><Txt size={38} y={24}>қалай өтті?</Txt></Bub></g> : null}
					{tell > 0.01 ? <g transform={`translate(500 606) scale(${sp(t, te, 11, 150) * 0.86})`}><Bub w={390} h={134} dir={-1} fill="#FFFDF6">{ics.map((n, i) => <g key={i} transform={`translate(${-122 + i * 122} 0) scale(${sp(t, te + 0.2 + i * 0.75, 9, 170)})`}>{n}</g>)}</Bub></g> : null}
				</Cam>
			</Svg>
			<Num t={t} n={2} />{void step}
			<Lines t={t} top={296} rows={[['«КҮНІҢІЗ ҚАЛАЙ', 82, tk - 0.05], ['ӨТТІ?»', 116, wt('өтті') - 0.05, GOLD]]} />
		</AbsoluteFill>
	);
};

// ============ 3. КӨМЕКТЕСУ ============
const S3: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, dur, wt, mouth} = c;
	const ta = wt('айтқызбай'), tk = wt('көмектесіңіз');
	const come = ramp(t, 0.35, ta + 0.35, easeIO);
	const wk = Math.sin(come * Math.PI);
	const x = lerp(-150, 345, come);
	const start = ta + 0.7;
	const cyc = Math.max(0, t - start) / 1.25; // әр 1.25 с — бір тарелка
	const p = cyc % 1, on = t > start;
	const done = Math.min(4, Math.floor(cyc));
	const wipe = {x: Math.cos(t * 11) * 22, y: Math.sin(t * 11) * 22};
	const hx = lerp(150, 24, easeIO(clamp01(p * 4))), hy = 168; // тарелканың Сафиядағы орны
	const drop = easeIO(clamp01((p - 0.78) / 0.22));
	const s = 1.02, gy = 1345, ny = neckY(SAF, gy, s);
	const mw = {x: Math.cos(t * 8) * 16, y: Math.sin(t * 8) * 10};
	const glad = ramp(t, ta - 0.1, ta + 0.6);
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={lerp(1.0, 1.07, ramp(t, ta, dur, easeIO))} cx={540} cy={960}>
					<Kitchen t={t} cam={Math.sin(t * 0.5) * 14} />
					{/* шүмек */}
					<g fill="none" strokeLinecap="round"><path d="M 905 1118 V 960 C 905 900 822 900 822 960 V 976" stroke={L} strokeWidth={30} /><path d="M 905 1118 V 960 C 905 900 822 900 822 960 V 976" stroke="#C9D3DA" strokeWidth={20} /><path d={`M 822 984 V 1112`} stroke="#8FCDF0" strokeWidth={16} /><path d={`M 819 984 V 1112`} stroke="#E4F5FF" strokeWidth={5} strokeDasharray="22 16" strokeDashoffset={-t * 260} /></g>
					<Rise t={t} at={tk + 0.5} x={520} y={ny - 60} n={9} w={420} /><Person who={ANA} x={690} gy={1345} s={1.02} t={t} seed={7} mood={lerp(-0.1, 1, glad)} laugh={t > tk + 0.7} headTurn={lerp(0.1, -0.6, glad)} look={lerp(0, -0.7, glad)} headTilt={lerp(6, -3, glad)} rolled={1} rh={{x: -42 + mw.x, y: 238 + mw.y}} lh={{x: 52 + mw.x * 0.5, y: 236 + mw.y}} front={<g transform={`translate(${2 + mw.x} ${226 + mw.y})`}><Dish dirt={0.8} /></g>} />
					<S x={x} gy={gy} s={s} t={t} stride={wk > 0.05 ? Math.min(1, wk * 1.6) : 0} dist={come * 495} mouth={mouth} expr={on ? 'happy' : 'smile'} headTurn={0.5} look={on ? 0.1 : 0.7} headTilt={Math.sin(t * 2) * 2} rolled={1} rh={on ? {x: -34 + wipe.x, y: hy + wipe.y} : REST_RH} lh={on ? {x: hx + 40, y: hy + drop * 50} : REST_LH}
						front={on ? <g transform={`translate(${hx} ${hy + drop * 70})`}><Dish dirt={0} /></g> : null}
						over={on ? <g transform={`translate(${-28 + wipe.x} ${hy + wipe.y})`} opacity={1 - drop * 0}><path d="M -34 -22 C -10 -34 26 -28 36 -14 C 40 10 34 40 28 58 L 10 48 L -6 60 L -20 46 L -36 54 C -40 28 -42 0 -34 -22 Z" fill="#F4C95D" stroke={L} strokeWidth={4} strokeLinejoin="round" /><path d="M -30 28 C -10 36 14 34 30 28" stroke="#C9574A" strokeWidth={5} fill="none" /></g> : null} />
					<Counter t={t} foam={1} />
					{/* таза ыдыс */}
					{Array.from({length: 2 + done}).map((_, i) => <g key={i} transform={`translate(130 ${1112 - i * 13})`}><ellipse rx={74} ry={17} fill="#FFFDF6" stroke={L} strokeWidth={4} /></g>)}
					{on ? [0, 1, 2].map((i) => { const q = (p + i * 0.33) % 1; return <path key={i} transform={`translate(${[84, 176, 134][i]} ${1010 - i * 26}) scale(${Math.sin(q * Math.PI)})`} d="M 0 -26 L 6 -6 L 26 0 L 6 6 L 0 26 L -6 6 L -26 0 L -6 -6 Z" fill="#FFF3C4" stroke={GOLD} strokeWidth={3} />; }) : null}
					<Soap t={t} o={1} x={700} y={1100} />
				</Cam>
			</Svg>
			<Num t={t} n={3} />
			<Lines t={t} top={296} rows={[['АЙТҚЫЗБАЙ-АҚ', 90, ta - 0.05], ['КӨМЕКТЕСІҢІЗ', 100, tk - 0.05, GOLD]]} />
		</AbsoluteFill>
	);
};

// ============ 4. ҚҰШАҚ ============
const S4: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, dur, wt, mouth} = c;
	const tr = wt('рақмет'), tj = wt('жақсы');
	const go = ramp(t, tr + 0.1, tj + 0.35, easeIO);
	const hug = ramp(t, tj + 0.05, tj + 0.65, easeIO);
	const wk = Math.sin(go * Math.PI);
	const x = lerp(225, 432, go), s = 1.02, gy = 1345;
	const mx = lerp(800, 650, ramp(t, tj - 0.3, tj + 0.5, easeIO)), ms = 1.04;
	const sway = Math.sin(t * 1.9) * 2.4 * hug;
	const ny = neckY(SAF, gy, s);
	const open = pulse(t, tr, tj + 0.6, 0.35);
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={lerp(1.0, 1.1, ramp(t, tj, dur, easeIO))} cx={540} cy={lerp(960, 925, hug)}>
					<Home t={t} cam={-16} /><Rays t={t} o={hug * 0.8} y={860} /><Glow x={545} y={860} r={640} o={0.3 + 0.6 * hug} c="#FFE9A8" />
					<Rise t={t} at={tj + 0.4} x={545} y={800} n={22} w={820} /><g transform={`rotate(${sway} 540 1340)`}>
						<Person who={ANA} x={mx} gy={1345} s={ms} t={t} seed={7} mood={1} laugh={hug > 0.7} headTurn={-0.6 * (1 - hug)} look={-0.7 * (1 - hug)} headTilt={lerp(0, -8, hug)} rh={mix2(mix2(REST_RH, {x: -170, y: 70}, open), {x: -196, y: 106}, hug)} rOpen={open > 0.5} lh={mix2(mix2(REST_LH, {x: 165, y: 70}, open), {x: 40, y: 150}, hug)} lOpen={open > 0.5 && hug < 0.5} />
						<S x={x} gy={gy} s={s} t={t} stride={wk > 0.05 ? Math.min(1, wk * 1.6) : 0} dist={go * 207} mouth={mouth} expr={hug > 0.6 ? 'happy' : 'smile'} headTurn={0.6 * (1 - hug)} look={0.7 * (1 - hug)} headTilt={lerp(0, 9, hug)} rh={mix2(mix2(REST_RH, {x: -165, y: 70}, open), {x: 70, y: 172}, hug)} rBend={1} rOpen={open > 0.5 && hug < 0.5} lh={mix2(mix2(REST_LH, {x: 170, y: 66}, open), {x: 226, y: 118}, hug)} lOpen={open > 0.4} />
						{/* анасының қолы Сафияның иығында */}
						{hug > 0.75 ? <g opacity={ramp(hug, 0.75, 0.95)} transform={`translate(${x - 74} ${ny + 92}) rotate(-62) scale(1)`}><Hand side={1} open /></g> : null}
					</g>
					<HeartFlow t={t} at={tr + 0.15} from={[330, 860]} to={[620, 590]} n={5} />
				</Cam>
			</Svg>
			<Num t={t} n={4} />
			<Lines t={t} top={296} rows={[['«РАҚМЕТ, СІЗДІ', 82, tr - 0.05], ['ЖАҚСЫ КӨРЕМІН»', 86, tj - 0.05, GOLD]]} />
		</AbsoluteFill>
	);
};

// ============ ҚОҢЫРАУ ============
const Call: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, dur, wt, mouth} = c;
	const tq = wt('қазір'), tk = wt('қоңырау');
	const open = ramp(t, 0.05, 0.7, easeIO);
	const lift = ramp(t, tq - 0.2, tq + 0.35, easeIO);
	const ans = ramp(t, tk + 0.1, tk + 0.6, easeIO);
	const line = ramp(t, tk - 0.1, tk + 0.6, easeIO);
	const d = `M 372 800 C 440 610 600 590 668 790`;
	const pt = (k: number) => { const a = [372, 800], b = [440, 610], e = [600, 590], f = [668, 790]; const q = 1 - k; return [0, 1].map((i) => q ** 3 * a[i] + 3 * q * q * k * b[i] + 3 * q * k * k * e[i] + k ** 3 * f[i]); };
	const div = lerp(1180, 540, open);
	return (
		<AbsoluteFill>
			<Svg>
				<clipPath id="cl"><path d={`M -10 -10 H ${div + 26} L ${div - 26} 1930 H -10 Z`} /></clipPath><clipPath id="cr"><path d={`M ${div + 26} -10 H 1300 V 1930 H ${div - 26} Z`} /></clipPath>
				<g clipPath="url(#cl)"><g transform={`translate(${-20 - t * 4} 0)`}><City t={t} /></g>
					<S x={255} gy={1340} s={0.98} t={t} mouth={mouth} armsFront={lift > 0.4} expr={ans > 0.5 ? 'happy' : 'smile'} headTurn={0.3} look={0.5} headTilt={lerp(0, 6, lift) + Math.sin(t * 2) * 1.5} rh={{x: -92, y: 268}} lh={mix2({x: 46, y: 150}, {x: 106, y: -28}, lift)} lHold={<g transform={`translate(${lerp(-6, -6, lift)} ${lerp(-40, -40, lift)}) rotate(${lerp(0, 14, lift)})`}><HandPhone s={0.78} /></g>} /></g>
				<g clipPath="url(#cr)"><g transform={`translate(${20 - t * 4} 0)`}><Aul t={t} /></g>
					<Person who={AKE} x={925} gy={1335} s={0.92} t={t} seed={8} mood={lerp(0.1, 1, ans)} laugh={ans > 0.9} headTurn={-0.5} look={-0.7} headTilt={lerp(0, -5, ans)} rh={mix2(REST_RH, {x: -120, y: 120}, ans)} />
					<Person who={ANA} x={730} gy={1342} s={0.92} t={t} seed={7} armsFront={ans > 0.4} mouth={talk(t, tk + 1.1, dur - 0.6)} mood={lerp(-0.3, 1, ans)} headTurn={-0.2} look={-0.4} headTilt={lerp(4, -5, ans)} lh={{x: 60, y: 200}} rh={mix2({x: -46, y: 160}, {x: -104, y: -20}, ans)} rHold={<g transform={`translate(6 -40) rotate(${lerp(0, -14, ans)})`}><HandPhone s={0.78} /></g>} /></g>
				<path d={`M ${div + 26} -10 L ${div - 26} 1930`} stroke="#FFF" strokeWidth={16} />
				{/* жарық жол */}
				{line > 0 ? <g fill="none" strokeLinecap="round"><path d={d} pathLength={1} stroke={GOLD} strokeWidth={34} opacity={0.35} strokeDasharray="1 2" strokeDashoffset={1 - line} /><path d={d} pathLength={1} stroke="#FFF8DC" strokeWidth={12} strokeDasharray="1 2" strokeDashoffset={1 - line} /></g> : null}
				{line >= 1 ? [0, 1, 2].map((i) => { const k = (t * 0.55 + i / 3) % 1; const q = pt(i % 2 ? 1 - k : k); return <g key={i} transform={`translate(${q[0]} ${q[1]}) scale(${0.55 * Math.sin(k * Math.PI) + 0.12})`}><HeartShape s={1} /></g>; }) : null}
				<Rise t={t} at={tk + 1.1} x={540} y={760} n={10} w={820} />
			</Svg>
			<Lines t={t} top={205} rows={[['АЛЫСТА БОЛСАҢЫЗ —', 70, 0.25], ['ҚОҢЫРАУ ШАЛЫҢЫЗ', 72, tk - 0.05, GOLD]]} />
		</AbsoluteFill>
	);
};

// ============ БІР МИНУТ ============
const Minute: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, dur, wt} = c;
	const tb = wt('бір'), to = wt('олар'), tu = wt('үлкен');
	const k = ramp(t, tu - 0.35, tu + 0.45, easeIO);
	const beat = 1 + 0.05 * Math.max(0, Math.sin(t * 7)) * k;
	const r = lerp(185, 352, sp(t, tu - 0.3, 10, 90)) * Math.min(1.08, sp(t, 0.1, 10, 150));
	const cy = lerp(880, 850, k);
	const inn = ramp(t, tu + 0.25, tu + 0.7, easeIO);
	const sweep = ramp(t, tb - 0.4, to, (v) => v) * 360;
	const pd = morph(k, r);
	return (
		<AbsoluteFill>
			<Svg>
				<defs><linearGradient id="mg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F4B66E" /><stop offset="1" stopColor="#FFF0D2" /></linearGradient></defs>
				<rect width={W} height={H} fill="url(#mg)" /><Rays t={t} o={0.45 + 0.5 * k} y={890} /><Calm t={t} n={20} /><Glow x={540} y={cy} r={680} o={0.35 + 0.55 * k} c="#FFF3C4" />
				<g transform={`translate(540 ${cy}) scale(${beat})`}>
					<path d={pd} transform="scale(1.09)" fill={GOLD} stroke={L} strokeWidth={6} strokeLinejoin="round" />
					<path d={pd} fill={k > 0 ? `rgb(${Math.round(lerp(255, 224, k))},${Math.round(lerp(253, 96, k))},${Math.round(lerp(246, 90, k))})` : '#FFFDF6'} stroke={L} strokeWidth={6} strokeLinejoin="round" />
					{k < 1 ? <g opacity={1 - k} transform={`scale(${r / 150})`}>{Array.from({length: 12}).map((_, i) => <path key={i} transform={`rotate(${i * 30})`} d="M 0 -132 V -114" stroke={L} strokeWidth={7} strokeLinecap="round" />)}<path d={`M 0 0 L 0 -104 A 104 104 0 ${sweep > 180 ? 1 : 0} 1 ${104 * Math.sin((Math.min(359.9, sweep) * Math.PI) / 180)} ${-104 * Math.cos((Math.min(359.9, sweep) * Math.PI) / 180)} Z`} fill="#F4B66E" opacity={0.8} /><path transform={`rotate(${sweep})`} d="M 0 14 V -100" stroke="#C0453B" strokeWidth={9} strokeLinecap="round" /><circle r={13} fill={L} /></g> : null}
					{inn > 0 ? <g opacity={inn}><clipPath id="hc"><path d={morph(1, r * 0.965)} /></clipPath><g clipPath="url(#hc)">
						<Person who={ANA} x={-118} gy={62 + 0.98 * 507 + (1 - inn) * 120} s={0.98} t={t} seed={7} noShadow mood={1} laugh headTilt={7 + Math.sin(t * 2) * 2} rh={{x: -30, y: 90}} lh={{x: 40, y: 100}} />
						<Person who={AKE} x={118} gy={66 + 0.98 * 495 + (1 - inn) * 120} s={0.98} t={t} seed={8} noShadow mood={1} laugh={t > tu + 1} headTilt={-7 + Math.sin(t * 2) * 2} />
					</g></g> : null}
				</g>
				{k > 0.3 ? Array.from({length: 12}).map((_, i) => { const p = clamp01((t - tu - 0.05) / 1.1); const a = (i / 12) * Math.PI * 2; return p < 1 ? <g key={i} transform={`translate(${540 + Math.cos(a) * (250 + p * 420)} ${cy + Math.sin(a) * (250 + p * 420)}) scale(${(1 - p) * 0.7})`}><HeartShape s={1} fill={i % 2 ? '#F08A7E' : '#E0605A'} /></g> : null; }) : null}
				<Rise t={t} at={tu + 0.8} x={540} y={820} n={16} w={900} />
			</Svg>
			{t < to - 0.12 ? <Lines t={t} top={205} rows={[['СІЗ ҮШІН —', 86, 0.12], ['БІР МИНУТ', 118, tb - 0.05, GOLD]]} /> : <Lines t={t} top={205} rows={[['ОЛАР ҮШІН —', 86, to - 0.1], ['ҮЛКЕН ҚУАНЫШ', 94, tu - 0.05, GOLD]]} />}
			{void dur}
		</AbsoluteFill>
	);
};

// ============ ФИНАЛ ============
const Final: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, dur, wt, mouth} = c;
	const tv = wt('видеоны'), tj = wt('жіберіңіз');
	const come = ramp(t, 0.0, 0.8, easeIO);
	const wk = Math.sin(come * Math.PI);
	const sway = Math.sin(t * 1.8) * 1.6;
	const wave = pulse(t, tj + 0.7, dur + 1, 0.4);
	const zin = ramp(t, 1.4, dur - 0.3, easeIO);
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={lerp(1.0, 1.1, zin)} cx={540} cy={lerp(960, 930, zin)}>
					<Home t={t} cam={-8} /><Rays t={t} o={0.7} /><Glow x={540} y={850} r={700} o={0.7} c="#FFF0BE" />
					<Rise t={t} at={0.9} x={540} y={840} n={24} w={940} /><Person who={ANA} x={lerp(140, 318, come)} gy={1318} s={1.02} t={t} seed={7} stride={wk > 0.05 ? Math.min(1, wk * 1.4) : 0} dist={come * 178} mood={1} laugh={t > 1.2} headTilt={5 + sway} look={0.4} lh={mix2(REST_LH, {x: 150, y: 96}, ramp(t, 0.7, 1.2, easeIO))} />
					<Person who={AKE} x={lerp(940, 770, come)} gy={1318} s={1.07} t={t} seed={8} dir={-1} stride={wk > 0.05 ? Math.min(1, wk * 1.4) : 0} dist={come * 170} mood={1} laugh={t > 2} headTilt={-5 + sway} look={-0.4} rh={mix2(REST_RH, {x: -150, y: 96}, ramp(t, 0.7, 1.2, easeIO))} />
					<S x={540} gy={1348} s={1.0} t={t} mouth={mouth} expr={t > tj + 0.5 ? 'happy' : 'smile'} headTilt={sway * 1.6} rh={mix2(REST_RH, {x: -6, y: 128}, ramp(t, 0.8, 1.3, easeIO))} lh={mix2(REST_LH, {x: 168, y: 10 + Math.sin(t * 10) * 14}, wave)} lOpen={wave > 0.4} />
				</Cam>
				{/* бөлісу: қағаз ұшақтар */}
				{[0, 1, 2].map((i) => { const p = clamp01((t - tv - i * 0.3) / 1.5); const q = easeIO(p); const x = lerp(540, [60, 1050, 60][i], q), y = lerp(1010, [560, 1130, 1080][i], q) - Math.sin(q * Math.PI) * 110; return p > 0 && p < 1 ? <g key={i} transform={`translate(${x} ${y}) scale(${(i === 1 ? 1 : -1) * 1.1} 1.1) rotate(${-24 + q * 20})`} opacity={1 - ramp(p, 0.85, 1)}><path d="M -46 6 L 54 -34 L 16 44 L 2 14 Z" fill="#FFFDF6" stroke={L} strokeWidth={5} strokeLinejoin="round" /><path d="M 54 -34 L 2 14 L -4 40 L 10 26" fill="#F2C9A0" stroke={L} strokeWidth={4} strokeLinejoin="round" /><g transform="translate(-74 24) scale(0.32)"><HeartShape s={1} /></g></g> : null; })}
			</Svg>
			<Lines t={t} top={205} rows={[['БІР МИНУТ —', 90, 0.5], ['ҮЛКЕН ҚУАНЫШ', 94, 0.95, GOLD]]} />
		</AbsoluteFill>
	);
};
void Clock;

export const SCENES: Record<string, React.FC<{c: SceneCtx}>> = {intro: Intro, chat: Chat, four: Four, s1: S1, s2: S2, s3: S3, s4: S4, call: Call, minute: Minute, final: Final};
