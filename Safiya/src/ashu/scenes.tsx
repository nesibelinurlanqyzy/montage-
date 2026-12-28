import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, Motif} from '../Safiya';
import {BigText, Cam, Check, Chip, Cross, FONT, H, PopIn, SceneCtx, W, clamp01, easeIO, lerp, ramp, sp} from '../lib';
import {LOOKS, P2, Person, PersonProps, REST_LH, REST_RH, mix2, neckY} from '../sadaqa/rig';
import {Glow, HeartFlow, HeartShape, Rise, rnd} from '../sadaqa/world';
import {BLUE, Bub, CREAM, Calm, Chair, ChatPhone, Clock, Dumbbell, Embers, Finger, Fumes, GOLD, INK, Living, Meter, ORANGE, RED, Shield, SofaBack, SofaFront, Stop, Txt, mixc, pulse} from './world';

export const AR = 'Amiri';
const L = C.line;
const B = LOOKS.blue;
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute', inset: 0}}>{children}</svg>;
const S: React.FC<Omit<PersonProps, 'who'>> = (p) => <Person who={B} {...p} />;
export const HandPhone: React.FC<{back?: boolean; s?: number}> = ({s = 1}) => <g transform={`scale(${s})`} strokeLinejoin="round"><rect x={-40} y={-72} width={80} height={144} rx={16} fill="#22304D" stroke={L} strokeWidth={4} /><rect x={-28} y={-60} width={32} height={32} rx={9} fill="#3C4C70" /><circle cx={-18} cy={-50} r={5.5} fill="#0F1A30" /><circle cx={-6} cy={-39} r={5.5} fill="#0F1A30" /></g>;
const bend = (y: number) => lerp(-1, 1, easeIO(clamp01((y + 70) / 120)));

export const Num: React.FC<{t: number; n: number}> = ({t, n}) => {
	const k = sp(t, 0.15, 10, 170);
	return <div style={{position: 'absolute', top: 178, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${k}) rotate(${(1 - k) * -90}deg)`}}><div style={{width: 104, height: 104, borderRadius: 60, background: GOLD, border: '6px solid #FFF7E0', boxShadow: '0 0 36px rgba(255,212,92,.6)', fontFamily: FONT, fontWeight: 900, fontSize: 64, lineHeight: '100px', textAlign: 'center', color: INK}}>{n}</div></div>;
};
// Екі жолды тақырып
export const Lines: React.FC<{t: number; rows: [string, number, number, string?][]; top: number; src?: string; srcAt?: number; tip?: string}> = ({t, rows, top, src, srcAt = 0, tip}) => {
	let y = top;
	const els = rows.map(([tx, sz, at, col], i) => { const e = <BigText key={i} t={t} at={at} text={tx} top={y} size={sz} stroke={INK} color={col ?? '#FFF'} />; y += sz * 1.14; return e; });
	const k = sp(t, srcAt, 13, 160);
	return <>{els}{src ? <Chip t={t} at={srcAt} text={src} top={y + 14} /> : null}{tip && k > 0.001 ? <div style={{position: 'absolute', top: y + 14, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * -30}px)`}}><div style={{fontFamily: FONT, fontWeight: 800, fontSize: 34, color: '#FFF', background: '#3E8FD0', border: '4px solid #FFF', borderRadius: 40, padding: '8px 30px'}}>💡 {tip}</div></div> : null}</>;
};

// ============ 1. ХАБАРЛАМА КЕЛДІ ============
const Intro: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, mouth} = c;
	const a = 0.75;
	const mad = ramp(t, a + 0.1, a + 0.75, easeIO);
	const zin = ramp(t, a + 0.05, a + 0.6);
	const x = 540, s = 1.12, gy = 1330;
	const ny = neckY(B, gy, s, 1);
	const buzz = pulse(t, 0.12, 0.8, 0.08) + 0.5 * pulse(t, 1.3, 1.7, 0.08);
	const shake = pulse(t, a, a + 0.6, 0.1);
	const bk = sp(t, 0.25, 9, 200);
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={lerp(1.04, 1.34, zin) + Math.sin(t * 1.3) * 0.006} cx={540 + Math.sin(t * 70) * 7 * shake} cy={lerp(960, 905, zin) + Math.cos(t * 61) * 6 * shake}>
					<Living t={t} heat={mad} cam={t * 6} />
					<Embers t={t} o={mad} />
					<Chair x={x} y={ny + s * 262} />
					<S x={x} gy={gy} s={s} t={t} sit={1} mouth={mouth} mad={mad} expr={mad > 0.3 ? 'calm' : t > 0.3 ? 'surprised' : 'smile'} headTilt={lerp(5, -3, mad) + Math.sin(t * 20) * mad * 0.8} look={lerp(0.25, 0, mad)}
						rh={{x: -36, y: 168 - mad * 14}} lh={{x: 40, y: 168 - mad * 14}}
						front={<g transform={`translate(${2 + Math.sin(t * 90) * 5 * buzz} ${142 - mad * 14}) rotate(${Math.sin(t * 80) * 5 * buzz})`}><HandPhone />{buzz > 0.05 ? [-1, 1].map((k) => <path key={k} transform={`scale(${k} 1)`} d="M 58 -40 Q 76 0 58 40 M 76 -52 Q 100 0 76 52" fill="none" stroke="#FFF" strokeWidth={7} strokeLinecap="round" opacity={buzz} />) : null}</g>} />
					<Fumes t={t} x={x} y={ny - 118} k={mad * sp(t, a + 0.3, 9, 160)} s={0.98} />
				</Cam>
				{/* хабарлама бұлты телефоннан шығады */}
				<g transform={`translate(${lerp(560, 545, bk)} ${lerp(1050, 1235, 0) - bk * 0 + 85}) scale(${bk})`}><Bub w={700} h={132} fill={mixc('#FFFFFF', '#FFE1D6', mad)}><g transform="translate(-290 0)"><circle r={36} fill="#7FB7D6" stroke={L} strokeWidth={4} /><Txt size={36}>Қ</Txt></g><g transform="translate(40 0)"><Txt size={34} y={-22} fill={mixc(INK, RED, mad)}>Сенімен енді сөйлескім</Txt><Txt size={34} y={24} fill={mixc(INK, RED, mad)}>келмейді!</Txt></g></Bub></g>
			</Svg>
			<Lines t={t} top={210} rows={[['АШУЛАНҒАНДА', 106, 1.15], ['НЕ ІСТЕУ КЕРЕК?', 98, 1.5, GOLD]]} />
		</AbsoluteFill>
	);
};

// ============ 2. STOP ============
const BAD = 'Сен үнемі мені ренжітесің! Маған енді жазба!!!';
const StopS: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, wt, mouth} = c;
	const ts = wt('исламда') - 0.3; // STOP сәті
	const typed = BAD.slice(0, Math.round(ramp(t, 0.1, ts - 0.55, (v) => v) * BAD.length));
	const reach = ramp(t, ts - 0.6, ts - 0.05, easeIO);
	const st = sp(t, ts, 8, 210);
	const back = ramp(t, ts + 0.75, ts + 1.35, easeIO);
	const calm = ramp(t, ts + 0.4, ts + 1.6, easeIO);
	const ft = t < ts ? t : t < ts + 0.6 ? ts : t - 0.6; // бір сәтке қатып қалу
	const heat = lerp(1, 0.45, calm);
	const mad = lerp(1, 0.12, calm);
	const flash = t < ts ? 0 : 1 - ramp(t, ts, ts + 0.3);
	const x = 285, s = 1.06, gy = 1330, ny = neckY(B, gy, s);
	const out = ramp(t, ts + 0.95, ts + 1.3, easeIO);
	const tap = t < ts - 0.6 ? Math.abs(Math.sin(t * 17)) * 8 : 0;
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{filter: t >= ts && t < ts + 0.6 ? `grayscale(${0.75 * (1 - ramp(t, ts + 0.35, ts + 0.6))})` : undefined}}><Svg>
				<Cam z={1.04 + 0.03 * ramp(t, 0, ts)} cx={540} cy={960}>
					<Living t={ft} heat={heat} cam={20} /><Embers t={ft} o={1 - calm} />
					<S x={x} gy={gy} s={s} t={ft} mouth={mouth} mad={mad} expr={calm > 0.5 ? 'soft' : 'calm'} headTurn={lerp(0.9, 0.35, calm)} look={lerp(0.9, 0.2, calm)} headTilt={calm > 0 ? lerp(3, -6, calm) : 3 + Math.sin(ft * 18)}
						rh={mix2({x: -34, y: 150 + tap}, {x: -70, y: 175}, calm)} lh={mix2({x: 38, y: 150 + (tap ? 8 - tap : 0)}, {x: 26, y: -22}, calm)} lBend={lerp(-1, -1, calm)}
						front={<g transform={`translate(${lerp(2, -52, calm)} ${lerp(128, 150, calm)}) rotate(${lerp(0, -10, calm)})`}><HandPhone s={0.95} /></g>} />
					<Fumes t={ft} x={x} y={ny - 118} k={1 - calm} s={0.86} />
				</Cam>
			</Svg>
			<ChatPhone t={ft} x={770} y={880} s={0.96} rot={3} draft={typed} bad={calm < 0.6} /></AbsoluteFill>
			<Svg>
				{/* саусақ батырмаға жақындайды да, кері тартылады */}
				<g transform={`translate(${lerp(1000, 940, reach) + back * 260} ${lerp(1540, 1262, reach) + back * 260 + (t < ts ? Math.sin(t * 9) * 5 : 0)}) scale(1.15)`} opacity={ramp(t, ts - 0.75, ts - 0.55) * (1 - back)}><Finger /></g>
				{st > 0.001 ? <g transform={`translate(${lerp(765, 765, out)} 760) scale(${st * 1.5 * (1 - out)}) rotate(${(1 - st) * -30})`}><Stop /></g> : null}
				{[0, 1].map((i) => { const p = clamp01((t - ts - i * 0.12) / 0.6); return p > 0 && p < 1 ? <circle key={i} cx={765} cy={760} r={180 + p * 460} fill="none" stroke="#FFF" strokeWidth={14 * (1 - p)} opacity={1 - p} /> : null; })}
				{/* жіберілмеді */}
				<PopIn t={t} at={ts + 1.3} x={775} y={905}><g><rect x={-196} y={-46} width={392} height={92} rx={46} fill="#FFFDF6" stroke={L} strokeWidth={5} /><g transform="translate(-146 0) scale(0.72)"><Check p={ramp(t, ts + 1.45, ts + 1.8)} r={42} /></g><g transform="translate(28 0)"><Txt size={36} fill={INK}>Жіберілмеді</Txt></g></g></PopIn>
				{flash > 0 ? <rect width={W} height={H} fill="#FFF" opacity={flash * 0.8} /> : null}
			</Svg>
		</AbsoluteFill>
	);
};

// ============ 3. АЛЛАДАН ПАНА СҰРАУ ============
const Pana: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, dur, wt, mouth} = c;
	const tb = wt('ағузу'), tm = wt('минаш'), td = wt('деп');
	const cool = ramp(t, tb - 0.4, td + 0.9, easeIO);
	const card = sp(t, tb - 0.55, 14, 120);
	const s = 0.92, gy = 1345, ny = neckY(B, gy, s);
	const up = ramp(t, tb - 0.7, tb - 0.1, easeIO);
	const kz: [string, number][] = [['Ағузу', tb], ['билләһи', wt('билләһи')], ['минаш-шайтанир-ражим', tm]];
	const mean: [string, number][] = 'Қуылған шайтаннан Аллаға сыйынамын.'.split(' ').map((w, i) => [w, td + 0.15 + i * 0.16]);
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={lerp(1.0, 1.03, ramp(t, 0, dur, easeIO))} cx={540} cy={960}>
					<Living t={t} heat={0.55 * (1 - cool)} cam={-20 + t * 6} />
					<Embers t={t} o={0.7 * (1 - cool)} />
					<Glow x={540} y={ny - 60} r={560} o={0.85 * cool} c="#FFFFFF" />
					<g opacity={cool}>{Array.from({length: 14}).map((_, i) => <path key={i} transform={`translate(540 ${ny - 60}) rotate(${i * 25.7 + t * 6})`} d="M -34 -1200 L 0 0 L 34 -1200 Z" fill="#FFF" opacity={0.2} />)}</g>
					{/* ашудың қара-қызыл шимайлары ериді */}
					{[[190, 620], [900, 640], [150, 960], [930, 980]].map(([x, y], i) => { const k = 1 - ramp(t, tb + i * 0.4, tb + 0.9 + i * 0.4, easeIO); return k > 0 ? <g key={i} opacity={k} transform={`translate(${x + (x - 540) * (1 - k) * 0.5} ${y - (1 - k) * 90 + Math.sin(t * 5 + i) * 5}) scale(${lerp(1.5, 0.9, k)}) rotate(${Math.sin(t * 9 + i) * 6})`}><path d="M -54 6 C -44 -46 26 -52 34 -10 C 40 28 -34 32 -28 -6 C -22 -38 56 -40 58 8 C 58 44 -10 50 -40 34" fill="none" stroke={i % 2 ? '#8E1F1C' : RED} strokeWidth={10} strokeLinecap="round" /></g> : null; })}
					<S x={540} gy={gy} s={s} t={t} mouth={mouth} mad={0.45 * (1 - ramp(t, 0.3, tb + 0.5))} expr={t > td + 0.4 ? 'happy' : 'soft'} headTilt={lerp(-4, 0, up) + Math.sin(t * 1.4) * 1.5}
						rh={mix2({x: -100, y: 262}, {x: 12, y: 112}, up)} lh={mix2({x: 100, y: 262}, {x: 14, y: 158}, up)} />
				</Cam>
				<Calm t={t} o={cool} />
			</Svg>
			<div style={{opacity: 1 - ramp(t, tb - 0.75, tb - 0.45)}}><Num t={t} n={1} /><Lines t={t} top={300} rows={[['АЛЛАДАН', 104, wt('алладан') - 0.05], ['ПАНА СҰРАУ', 104, wt('пана') - 0.05]]} /></div>
			{card > 0.001 ? (
				<div style={{position: 'absolute', top: 172, left: 44, right: 44, height: lerp(372, 520, ramp(t, td, td + 0.4, easeIO)), transform: `translateY(${(1 - card) * -120}px) scale(${0.85 + 0.15 * card})`, opacity: Math.min(1, card * 1.3), background: 'linear-gradient(180deg,#1E3A66 0%,#2F6FA8 100%)', border: `7px solid ${GOLD}`, borderRadius: 44, boxShadow: '0 16px 50px rgba(20,40,80,.45)', overflow: 'hidden', textAlign: 'center'}}>
					<div style={{position: 'absolute', inset: 14, border: '3px dashed rgba(255,246,226,.5)', borderRadius: 30}} />
					<div dir="rtl" lang="ar" style={{position: 'absolute', top: 26, left: 10, right: 10, whiteSpace: 'nowrap', fontFamily: AR, fontWeight: 700, fontSize: 84, lineHeight: '168px', color: GOLD, textShadow: '0 0 30px rgba(255,212,92,.5)', clipPath: `inset(-20px -10px -20px ${(1 - ramp(t, tb - 0.15, td - 0.1, (v) => v)) * 100}%)`}}>أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ</div>
					<div style={{position: 'absolute', top: 206, left: 10, right: 10, display: 'flex', justifyContent: 'center', gap: 15, fontFamily: FONT, fontWeight: 900, fontSize: 37, color: '#FFF'}}>{kz.map(([w, at], i) => { const k = sp(t, at - 0.05, 12, 190); return <span key={i} style={{display: 'inline-block', whiteSpace: 'nowrap', opacity: Math.min(1, k), transform: `translateY(${(1 - k) * 26}px)`}}>{w}</span>; })}</div>
					<div style={{position: 'absolute', top: 282, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: ramp(t, tb, tb + 0.4)}}><div style={{fontFamily: FONT, fontWeight: 700, fontSize: 32, color: '#3C2A1A', background: 'rgba(255,250,240,.95)', border: `3px solid ${C.gold}`, borderRadius: 40, padding: '6px 26px'}}>📖 Бұхари, 6115</div></div>
					<div style={{position: 'absolute', top: 366, left: 30, right: 30, opacity: ramp(t, td, td + 0.3)}}><div style={{fontFamily: FONT, fontWeight: 800, fontSize: 32, color: '#BFE0F8'}}>Мағынасы:</div><div style={{display: 'flex', justifyContent: 'center', gap: '0 12px', marginTop: 6, fontFamily: FONT, fontWeight: 900, fontSize: 39, lineHeight: 1.2}}>{mean.map(([w, at], i) => <span key={i} style={{color: '#FFF6E2', opacity: ramp(t, at, at + 0.15), whiteSpace: 'nowrap'}}>{w}</span>)}</div></div>
				</div>
			) : null}
		</AbsoluteFill>
	);
};

// ============ 4. ОТЫРУ ============
const Sit: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, wt, mouth} = c;
	const ts = wt('отырыңыз');
	const k = ramp(t, ts - 0.1, ts + 0.75, easeIO);
	const cx0 = 520, s = 1.0, gy = 1335;
	const go = ramp(t, ts - 1.35, ts - 0.2, easeIO);
	const x = lerp(205, cx0, go);
	const wk = Math.sin(go * Math.PI);
	const seat = neckY(B, gy, s, 1) + s * 262;
	const lv = lerp(0.88, 0.5, ramp(t, ts + 0.4, ts + 1.7, easeIO));
	const heat = lerp(0.5, 0.18, ramp(t, ts + 0.2, ts + 1.6, easeIO));
	const squash = pulse(t, ts + 0.7, ts + 1.05, 0.14);
	const mad = lerp(0.8, 0.1, ramp(t, ts + 0.4, ts + 1.5));
	const arrow = pulse(t, wt('тұрсаңыз') - 0.1, ts + 1.7);
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={lerp(1.0, 1.07, ramp(t, ts, ts + 1.4, easeIO))} cx={540} cy={lerp(960, 985, k)}>
					<Living t={t} heat={heat} cam={Math.sin(t * 0.6) * 16} />
					<g transform={`translate(0 ${squash * 9})`}><Chair x={cx0} y={seat} /></g>
					<S x={x} gy={gy} s={s} t={t} sit={k} stride={wk > 0.05 ? Math.min(1, wk * 1.6) : 0} dist={go * 315} headTurn={wk * 0.8} mouth={mouth} mad={mad} hop={-squash * 9} expr={mad < 0.35 ? 'smile' : 'calm'} headTilt={Math.sin(k * Math.PI) * 6 + Math.sin(t * 2) * 1.5} look={t < ts ? 0.5 : 0}
						rh={go > 0 && k === 0 ? REST_RH : mix2(go > 0 ? REST_RH : {x: -88, y: 206}, {x: -128, y: 196}, k)} lh={go > 0 && k === 0 ? REST_LH : mix2(go > 0 ? REST_LH : {x: 88, y: 206}, {x: 128, y: 196}, k)} />
					<Fumes t={t} x={x} y={neckY(B, gy, s, k) - 118} k={clamp01((mad - 0.25) * 1.3)} s={0.85} />
					{/* жоғарыдан төмен бағыттауыш */}
					{[0, 1, 2].map((i) => { const p = (t * 1.3 + i / 3) % 1; return <g key={i} transform={`translate(${778} ${640 + p * 420})`} opacity={arrow * Math.sin(p * Math.PI)}><path d="M -46 -26 L 0 20 L 46 -26" fill="none" stroke={L} strokeWidth={36} strokeLinecap="round" strokeLinejoin="round" /><path d="M -46 -26 L 0 20 L 46 -26" fill="none" stroke={GOLD} strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" /></g>; })}
					<Meter t={t} x={935} y={1130} v={lv} k={sp(t, 0.35, 11, 150)} s={0.98} />
				</Cam>
				<Calm t={t} o={1 - heat * 2} />
			</Svg>
			<Num t={t} n={2} />
			<Lines t={t} top={296} rows={[['ТҮРЕГЕП ТҰРСАҢЫЗ —', 72, wt('түрегеп') - 0.05], ['ОТЫРЫҢЫЗ', 112, ts - 0.05, GOLD]]} src="Әбу Дәуіт, 4782" srcAt={ts + 0.4} />
		</AbsoluteFill>
	);
};

// ============ 5. ЖАТУ ============
const HIPL = 218, SY = 1112;
const Lie: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, dur, wt, mouth} = c;
	const tl = wt('жатыңыз');
	const k = ramp(t, tl - 0.75, tl + 0.55, easeIO);
	const calm = ramp(t, tl, tl + 1.8, easeIO);
	const hx = lerp(640, 700, k), hy = lerp(1330 - 174, SY - 84, k) - Math.sin(k * Math.PI) * 26;
	const ground = HIPL + lerp(174, 235, k);
	const br = Math.sin(t * 2.1) * calm;
	const person = (
		<g transform={`translate(${hx} ${hy}) rotate(${lerp(0, -84, k)}) translate(0 ${-HIPL})`}>
			<Person who={{...B, sock: true}} x={0} gy={ground} s={1} t={t} sit={1 - k} noShadow mouth={mouth} mad={0.4 * (1 - calm)} expr={t > tl + 1.1 ? 'sleep' : 'soft'} headTilt={lerp(0, 8, k)} rh={mix2(REST_RH, {x: -78, y: -58}, k)} rOpen lh={mix2(REST_LH, {x: 34, y: 172 + br * 3}, k)} lBend={-1} />
		</g>
	);
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={lerp(1.0, 1.1, ramp(t, tl - 0.4, dur, easeIO))} cx={lerp(560, 575, k)} cy={lerp(960, 985, k)}>
					<Living t={t} heat={0.18 * (1 - calm)} cam={Math.sin(t * 0.5) * 14} />
					<Glow x={560} y={900} r={640} o={calm * 0.7} c="#FFFFFF" />
					<SofaBack y={SY} />
					<g transform={`translate(300 ${SY - 46}) rotate(-5)`}><path d="M -104 -54 C -50 -74 50 -74 104 -54 C 120 -20 120 20 104 42 C 50 58 -50 58 -104 42 C -120 20 -120 -20 -104 -54 Z" fill="#FFF6E2" stroke={L} strokeWidth={4.5} strokeLinejoin="round" /><g transform="scale(0.7)"><Motif color="#E2B44C" sw={8} /></g></g>
					{k > 0.86 ? person : null}
					<SofaFront y={SY} />
					{k > 0.86 ? null : person}
					{/* кроссовкалар */}
					{[0, 1].map((i) => <g key={i} transform={`translate(${800 + i * 96} ${1330 + i * 8})`}><path d="M -26 -8 C -30 8 -30 20 -28 28 L 52 28 C 58 14 46 4 28 0 L 22 -10 Z" fill="#FFF" stroke={L} strokeWidth={4} strokeLinejoin="round" /><path d="M -29 18 H 54" stroke={L} strokeWidth={3} /></g>)}
					<Meter t={t} x={925} y={820} v={lerp(0.5, 0.06, ramp(t, tl + 0.3, tl + 2.0, easeIO))} k={sp(t, 0.3, 11, 150)} s={0.68} />
					<Rise t={t} at={tl + 1.3} x={330} y={860} n={7} w={300} />
				</Cam>
				<Calm t={t} o={calm} n={20} />
			</Svg>
			<Num t={t} n={3} />
			<Lines t={t} top={296} rows={[['АШУЫҢЫЗ БАСЫЛМАСА —', 59, wt('ашуыңыз') - 0.05], ['ЖАТЫҢЫЗ', 112, tl - 0.05, GOLD]]} src="Әбу Дәуіт, 4782" srcAt={tl + 0.4} />
		</AbsoluteFill>
	);
};

// ============ 6. ЖАУАП БЕРУГЕ АСЫҚПАҢЫЗ ============
const Wait: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, dur, wt, mouth} = c;
	const tw = wt('сабырға'), tu = wt('үндемей'), tz = wt('уақыт');
	const open = ramp(t, 0.1, 0.8, easeIO);
	const take = ramp(t, tu, tz - 0.05, easeIO); // оң жақ (сабыр) жайылады
	const div = lerp(lerp(1130, 540, open), -60, take);
	const cx = lerp(810, 600, take);
	const put = ramp(t, tz + 0.05, tz + 0.8, easeIO);
	const s = lerp(0.96, 0.98, take), gy = 1330;
	const bubs: [number, number, string, number][] = [[150, 660, '!!!', 1], [438, 620, '#@%', -1], [112, 850, '$!#', 1], [430, 800, '?!', -1]];
	const hand: P2 = mix2({x: 40, y: 150}, {x: 150, y: 206}, put);
	const front = put < 0.98;
	const slant = 46;
	return (
		<AbsoluteFill>
			<Svg>
				<clipPath id="wl"><path d={`M -100 -100 H ${div + slant} L ${div - slant} 2000 H -100 Z`} /></clipPath>
				<clipPath id="wr"><path d={`M ${div + slant} -100 H 1300 V 2000 H ${div - slant} Z`} /></clipPath>
				<g clipPath="url(#wl)">
					<Living t={t} heat={1} cam={60} id="wa" /><Embers t={t} o={1} />
					<S x={270} gy={gy} s={0.96} t={t} mouth={t < tw ? mouth : 0} mad={1} expr="calm" headTilt={Math.sin(t * 14) * 1.6} look={0.4} rh={{x: -34, y: 148 + Math.abs(Math.sin(t * 17)) * 8}} lh={{x: 40, y: 156 - Math.abs(Math.sin(t * 17)) * 8}} front={<g transform="translate(3 126)"><HandPhone s={0.95} /></g>} />
					<Fumes t={t} x={270} y={neckY(B, gy, 0.96) - 105} k={0.75} s={0.7} />
					{bubs.map(([x, y, tx, d], i) => { const at = wt('ауыр') - 0.35 + i * 0.22; const go = ramp(t, wt('асықпаңыз') + i * 0.22, wt('асықпаңыз') + 0.45 + i * 0.22, easeIO); const k = sp(t, at, 8, 200); return k > 0 && go < 1 ? <g key={i} transform={`translate(${x + Math.sin(t * 30 + i) * 3 * (1 - go)} ${y - go * 60}) scale(${k * (1 - go * 0.5)})`} opacity={1 - go}><Bub w={178} h={104} dir={d as 1 | -1} fill={i % 2 ? '#E8603A' : RED}><Txt size={58}>{tx}</Txt></Bub></g> : null; })}
				</g>
				<g clipPath="url(#wr)">
					<Living t={t} heat={0} cam={-60} id="wb" /><Glow x={cx} y={850} r={520} o={0.7} c="#FFFFFF" /><Calm t={t} n={18} />
					{/* үстел */}
					<g opacity={ramp(take, 0.2, 0.7)} transform={`translate(${lerp(1040, 846, take)} 0)`} strokeLinejoin="round" stroke={L} strokeWidth={4.5}><path d="M -14 1130 H 14 V 1310 H -14 Z M -70 1326 C -60 1300 60 1300 70 1326 Z" fill="#A9744A" /><ellipse cy={1128} rx={140} ry={30} fill="#C58E4E" /><ellipse cy={1120} rx={140} ry={28} fill="#E9C48A" /><g transform="translate(66 1108)"><path d="M -26 -56 H 26 L 20 0 H -20 Z" fill="#FFFDF6" /><g stroke="none" transform="translate(0 -26) scale(0.4)"><Motif color="#3E8FD0" sw={9} /></g></g></g>
					<S x={cx} gy={gy} s={s} t={t} mouth={t >= tw || t < 0.9 ? mouth : 0} expr={put > 0.9 ? 'happy' : 'smile'} headTurn={lerp(0, 0.4, put)} look={lerp(-0.1, 0.5, pulse(t, tz, tz + 1.1))} headTilt={Math.sin(t * 1.5) * 2} rh={mix2({x: -36, y: 156}, {x: -20, y: 122}, put)} lh={mix2(hand, {x: 96, y: 262}, ramp(t, tz + 0.95, tz + 1.4, easeIO))}
						front={front ? <g transform={`translate(${lerp(3, hand.x, put)} ${lerp(130, hand.y + 10, put)}) rotate(${put * 80})`}><HandPhone s={0.95} /></g> : null} />
					{front ? null : <g transform={`translate(${800} 1112) scale(1.1 0.34) rotate(84)`}><HandPhone s={0.95} /></g>}
					{/* уақыт */}
					<g transform={`translate(${take < 0.5 ? 990 : 262} ${take < 0.5 ? 700 : 760}) scale(${sp(t, 1.4, 10, 150) * (take < 0.5 ? 0.78 * clamp01(1 - take * 2.4) : 1.45 * easeIO(clamp01(take * 2 - 1)))})`}><Clock a={t * lerp(60, 200, take)} /></g>
				</g>
				<path d={`M ${div + slant} -100 L ${div - slant} 2000`} stroke="#FFF" strokeWidth={18} />
			</Svg>
			<Num t={t} n={4} />
			<Lines t={t} top={292} rows={[['ЖАУАП БЕРУГЕ', 88, wt('айтуға') - 0.1], ['АСЫҚПАҢЫЗ', 112, wt('асықпаңыз') - 0.05, GOLD]]} tip="Практикалық кеңес" srcAt={wt('асықпаңыз') + 0.5} />
			{void dur}
		</AbsoluteFill>
	);
};

// ============ 7. ШЫНАЙЫ КҮШ ============
const Strong: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, wt, mouth} = c;
	const tk = wt('шынайы'), to = wt('өзгелерді'), ta = wt('ашуланған'), tz = wt('өзін'), tn = wt('жеңген');
	const go = ramp(t, tk - 0.55, tk - 0.05, easeIO); // медальон → инфографика
	const arr = sp(t, 0.15, 13, 110);
	const wiggle = Math.sin(t * 2.6) * 2.2;
	const tilt = lerp(wiggle, 13, sp(t, tz, 7, 70));
	const A = 325, bx = 540, by = 700;
	const rad = (tilt * Math.PI) / 180;
	const P = (sd: number) => ({x: bx + sd * A * Math.cos(rad), y: by + sd * A * Math.sin(rad)});
	const l = P(-1), r = P(1);
	const dim = ramp(t, wt('емес'), wt('емес') + 0.5);
	const win = sp(t, tz, 8, 120);
	const fire = pulse(t, ta - 0.05, tz + 0.35, 0.2);
	const ti = sp(t, tk - 0.3, 11, 120);
	const Pan: React.FC<{p: P2; c: string}> = ({p, c: col}) => <g strokeLinejoin="round" stroke={L}><path d={`M ${p.x} ${p.y} L ${p.x - 100} ${p.y + 250} M ${p.x} ${p.y} L ${p.x + 100} ${p.y + 250}`} strokeWidth={5} fill="none" /><path d={`M ${p.x - 124} ${p.y + 250} H ${p.x + 124} C ${p.x + 104} ${p.y + 304} ${p.x - 104} ${p.y + 304} ${p.x - 124} ${p.y + 250} Z`} fill={col} strokeWidth={5} /><circle cx={p.x} cy={p.y} r={12} fill={GOLD} strokeWidth={4} /></g>;
	return (
		<AbsoluteFill>
			<Svg>
				<defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8CC8F0" /><stop offset="0.7" stopColor="#DDF0FB" /><stop offset="1" stopColor="#FFF3D9" /></linearGradient></defs>
				<rect width={W} height={H} fill="url(#sg)" />
				<g opacity={0.5}>{Array.from({length: 18}).map((_, i) => <path key={i} transform={`translate(540 850) rotate(${i * 20 + t * 5})`} d="M -70 -1500 L 0 0 L 70 -1500 Z" fill="#FFF" opacity={0.42} />)}</g>
				<g opacity={0.35}>{Array.from({length: 13}).map((_, i) => <g key={i} transform={`translate(${i * 100 - 60 + ((t * 10) % 100)} 96) scale(0.55)`}><Motif color="#C9962E" sw={7} /></g>)}</g>
				<Calm t={t} n={18} />
				{/* медальон: бейне жоқ, тек жазу мен ою */}
				{go < 1 ? (
					<g transform={`translate(540 ${lerp(800, 700, go)}) scale(${arr * (1 - go * 0.6)})`} opacity={1 - go}>
						<g transform={`rotate(${t * 5})`}>{Array.from({length: 16}).map((_, i) => <g key={i} transform={`rotate(${i * 22.5}) translate(0 -436)`}><g transform="scale(0.72)"><Motif color="#C9962E" sw={8} /></g></g>)}</g>
						<circle r={398} fill="#1E3A66" stroke={GOLD} strokeWidth={12} /><circle r={366} fill="none" stroke="#FFF6E2" strokeWidth={4} strokeDasharray="14 12" />
						<g transform="translate(0 -232) scale(1.5)"><Motif color={GOLD} sw={7} /></g>
						<g opacity={ramp(t, wt('пайғамбарымыз') - 0.05, wt('пайғамбарымыз') + 0.3)}><Txt size={57} y={-86} fill={GOLD}>ПАЙҒАМБАРЫМЫЗ</Txt></g>
						{([['оған', 'Алланың'], ['игілігі', 'мен сәлемі'], ['болсын', '']] as const).map(([a, b], i) => <g key={i} opacity={ramp(t, wt(a) - 0.05, wt(a) + 0.25)}><Txt size={52} y={10 + i * 70} fill="#FFF6E2">{a + (b ? ' ' + b : '')}</Txt></g>)}
						<g transform="translate(0 262) scale(1.2)"><Motif color={GOLD} sw={7} /></g>
					</g>
				) : null}
				{/* таразы: физикалық күш / сабыр */}
				{ti > 0.001 ? (
					<g transform={`translate(0 ${(1 - ti) * 200})`} opacity={Math.min(1, ti * 1.4)}>
						<ellipse cx={540} cy={1340} rx={400} ry={44} fill="#FFFFFF" opacity={0.75} />
						<Glow x={r.x} y={r.y + 150} r={330} o={clamp01(win) * 0.95} c="#FFE38C" />
						<path d={`M 540 ${by} V 1330`} stroke={L} strokeWidth={30} /><path d={`M 540 ${by} V 1330`} stroke="#D9A95C" strokeWidth={21} />
						<path d={`M ${l.x} ${l.y} L ${r.x} ${r.y}`} stroke={L} strokeWidth={28} strokeLinecap="round" /><path d={`M ${l.x} ${l.y} L ${r.x} ${r.y}`} stroke={GOLD} strokeWidth={18} strokeLinecap="round" /><circle cx={540} cy={by} r={26} fill={ORANGE} stroke={L} strokeWidth={5} />
						<g opacity={1 - dim * 0.4} style={{filter: `grayscale(${dim})`}}>
							<Pan p={l} c="#E8A06A" />
							<g transform={`translate(${l.x} ${l.y + 178}) rotate(${Math.sin(t * 6) * 5 * (1 - dim)}) scale(${sp(t, tk + 0.35, 9, 170)})`}><Dumbbell /></g>
							<g opacity={ramp(t, tk + 0.3, tk + 0.6)}><rect x={l.x - 128} y={l.y + 322} width={256} height={58} rx={29} fill="#FFFDF6" stroke={L} strokeWidth={4} /><g transform={`translate(${l.x} ${l.y + 351})`}><Txt size={31} fill={INK}>ДЕНЕ КҮШІ</Txt></g></g>
						</g>
						<PopIn t={t} at={tn + 0.1} x={l.x} y={l.y + 60}><Cross p={ramp(t, tn + 0.2, tn + 0.5)} r={48} /></PopIn>
						<Pan p={r} c="#7FC1EE" />
						<g transform={`translate(${r.x} ${r.y + 142}) scale(${sp(t, tk + 0.6, 9, 170) * (0.98 + 0.26 * win + 0.02 * Math.sin(t * 5))})`}><Shield /></g>
						<g opacity={ramp(t, tk + 0.6, tk + 0.9)}><rect x={r.x - 128} y={r.y + 322} width={256} height={58} rx={29} fill={mixc('#FFFDF6', '#FFD45C', win)} stroke={L} strokeWidth={4} /><g transform={`translate(${r.x} ${r.y + 351})`}><Txt size={31} fill={INK}>САБЫР</Txt></g></g>
						{/* ашу оты қалқанға соғылып, сөнеді */}
						{fire > 0.01 ? [0, 1, 2, 3].map((i) => { const p = ((t - ta) * 1.5 + i / 4) % 1; const a = -2.5 + i * 0.42; return <g key={i} opacity={fire * (1 - p)} transform={`translate(${r.x + Math.cos(a) * lerp(260, 128, p)} ${r.y + 140 + Math.sin(a) * lerp(260, 128, p)}) scale(${0.75 + 0.3 * Math.sin(t * 20 + i)})`}><path d="M 0 -52 C 22 -26 34 -10 26 16 C 20 38 -20 38 -26 16 C -32 -4 -12 -12 -14 -34 C -6 -30 -2 -40 0 -52 Z" fill={RED} stroke={L} strokeWidth={4} strokeLinejoin="round" /><path d="M 2 -14 C 14 0 14 22 0 26 C -14 22 -10 4 2 -14 Z" fill={GOLD} /></g>; }) : null}
						<PopIn t={t} at={tz + 0.45} x={r.x + 104} y={r.y + 46}><Check p={ramp(t, tz + 0.55, tz + 0.95)} r={48} /></PopIn>
						{/* Сафия таразының алдында */}
						<S x={540} gy={1336} s={0.8 * Math.min(1.04, ti)} t={t} mouth={mouth} expr={t > tz + 0.5 ? 'happy' : 'smile'} look={t < to + 0.2 ? 0 : t < ta ? -0.8 : 0.8} headTurn={t < to + 0.2 ? 0 : t < ta ? -0.7 : 0.7} headTilt={Math.sin(t * 1.7) * 2}
							rh={mix2(REST_RH, {x: -150, y: 92 + Math.sin(t * 5) * 6}, pulse(t, tk + 0.2, ta - 0.1, 0.35))} rOpen lh={mix2(REST_LH, {x: 150, y: 92 + Math.sin(t * 5) * 6}, ramp(t, ta, ta + 0.4, easeIO))} lOpen />
						<Rise t={t} at={tz + 0.6} x={r.x} y={r.y + 70} n={9} w={260} />
					</g>
				) : null}
			</Svg>
			<Lines t={t} top={196} rows={[['ШЫНАЙЫ КҮШ —', 98, tk - 0.05], ['ӨЗІҢДІ ҰСТАЙ БІЛУ', 82, tz - 0.05, GOLD]]} src="Бұхари, 6114" srcAt={tz + 0.6} />
		</AbsoluteFill>
	);
};

// ============ 8. ҚАРЫМ-ҚАТЫНАС ============
const Bond: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, dur, wt, mouth} = c;
	const ta = wt('сәттік'), ty = wt('жылдар'), tb = wt('бұзуы');
	const tm = dur - 0.45 - 1.95; // татуласу басы
	const hit = ta + 0.42;
	const crack = ramp(t, hit, hit + 0.35) * 0.55 + ramp(t, ty + 0.9, tb) * 0.45;
	const gone = ramp(t, tb, tb + 0.4, easeIO);
	const heal = ramp(t, tm + 0.35, tm + 1.0, easeIO);
	const split = gone * (1 - heal);
	const tense = clamp01(ramp(t, ta - 0.25, ta + 0.1) - ramp(t, tm - 0.1, tm + 0.6, easeIO));
	const hy = 740;
	const beat = 1 + 0.05 * Math.max(0, Math.sin(t * 6)) * (1 - tense) + 0.2 * pulse(t, tm + 0.95, tm + 1.3, 0.12);
	const wob = Math.sin(t * 60) * 6 * pulse(t, hit, hit + 0.35, 0.08);
	const talk = pulse(t, tm - 0.05, tm + 1.0, 0.2);
	const hold = ramp(t, tm + 0.95, tm + 1.45, easeIO);
	const ft = clamp01((t - ta) / 0.42);
	const Z = 'L 12 -34 L -14 -14 L 14 10 L -8 28';
	const link = ramp(t, 0.2, 0.9, easeIO);
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={lerp(1.0, 1.05, ramp(t, 0, dur, easeIO))} cx={540} cy={970}>
					<Living t={t} heat={tense * 0.6} cam={Math.sin(t * 0.5) * 16} />
					<Glow x={540} y={hy} r={470} o={0.55 * (1 - tense) + 0.4 * heal} c="#FFFFFF" />
					{/* жылдармен тоқылған жіп */}
					{[-1, 1].map((sd) => <g key={sd} transform={`translate(${540 + sd * split * 26} 0) scale(${sd} 1)`} opacity={link}><path d={`M ${330 * 1} 1010 C 300 860 220 ${hy + 30} 110 ${hy + split * 60}`} fill="none" stroke={L} strokeWidth={13} strokeLinecap="round" strokeDasharray={420} strokeDashoffset={420 * (1 - link)} /><path d={`M ${330 * 1} 1010 C 300 860 220 ${hy + 30} 110 ${hy + split * 60}`} fill="none" stroke={mixc('#FFD45C', '#B9A99A', split)} strokeWidth={7} strokeLinecap="round" strokeDasharray={420} strokeDashoffset={420 * (1 - link)} />
						{[[309, 905], [262, 826], [190, 776]].map(([x, y], i) => <circle key={i} cx={x} cy={y + split * i * 14} r={15 * sp(t, 0.5 + i * 0.12, 9, 180) * (1 + 0.5 * pulse(t, ty + (2 - i) * 0.12, ty + 0.5 + (2 - i) * 0.12, 0.15))} fill={mixc('#5FAFE6', '#A8A29A', split)} stroke={L} strokeWidth={4} />)}</g>)}
					{/* жүрек */}
					<g transform={`translate(${540 + wob} ${hy + Math.sin(t * 2.4) * 5}) scale(${sp(t, 0.1, 10, 150) * 2.5 * beat})`}>
						{[-1, 1].map((sd) => (
							<g key={sd} transform={`translate(${sd * 19 * split} ${split * 5}) rotate(${sd * 14 * split})`}><clipPath id={'bh' + sd}><path d={split > 0.001 ? `M 0 -80 ${Z} L 0 80 L ${sd * 120} 80 L ${sd * 120} -80 Z` : `M ${-sd * 0.6} -80 V 80 H ${sd * 120} V -80 Z`} /></clipPath><g clipPath={`url(#bh${sd})`}><HeartShape s={1} fill={mixc('#E5544C', '#9A6A6E', tense * 0.4 + split * 0.6)} /></g></g>
						))}
						{split < 0.02 && crack > 0 && heal < 1 ? <path d="M 0 -26 L 12 -17 L -14 -4 L 14 10 L -8 28 L 0 38" fill="none" stroke="#4A1512" strokeWidth={5} strokeLinejoin="round" strokeDasharray={110} strokeDashoffset={110 * (1 - crack)} /> : null}
						{heal > 0.9 ? <path d="M 0 -26 L 12 -17 L -14 -4 L 14 10 L -8 28 L 0 38" fill="none" stroke={GOLD} strokeWidth={5} strokeLinejoin="round" opacity={0.95 - 0.95 * ramp(t, tm + 1.3, tm + 1.9)} /> : null}
					</g>
					{gone > 0 && t < tb + 0.9 ? Array.from({length: 10}).map((_, i) => { const p = clamp01((t - tb) / 0.9); const a = i * 0.63; return <path key={i} transform={`translate(${540 + Math.cos(a) * (70 + p * 230)} ${hy + Math.sin(a) * (60 + p * 170) + p * p * 160}) rotate(${p * 400 + i * 40}) scale(${1.5 * Math.sin(Math.PI * Math.min(1, p * 0.8 + 0.2))})`} d="M -12 -8 L 12 -4 L 0 14 Z" fill="#C9473F" stroke={L} strokeWidth={3} />; }) : null}
					{/* бір сәттік ашу: қызыл сөз жүрекке тиеді */}
					{ft > 0 && ft < 1 ? <g transform={`translate(${lerp(320, 500, ft)} ${lerp(860, hy, ft) - Math.sin(ft * Math.PI) * 60}) scale(${0.6 + 0.4 * Math.sin(ft * Math.PI)}) rotate(${ft * 24})`}><Bub w={150} h={92} fill={RED}><Txt size={54}>!!!</Txt></Bub></g> : null}
					<S x={232} gy={1335} s={0.98} t={t} mouth={mouth} mad={pulse(t, ta - 0.3, ty + 0.5, 0.25)} expr={heal > 0.5 ? 'happy' : tense > 0.5 ? 'soft' : 'smile'} headTurn={0.7} look={0.6} headTilt={lerp(2, 6, split)}
						rh={{x: -92, y: 268}} lh={mix2(mix2(mix2(REST_LH, {x: 150, y: 70}, pulse(t, ta - 0.25, ta + 0.5, 0.2)), {x: 158, y: 104 + Math.sin(t * 6) * 10}, talk), {x: 262, y: 176}, hold)} lOpen={talk > 0.4 || hold > 0.4} />
					<Person who={LOOKS.aru} x={848} gy={1335} s={0.98} t={t} mood={lerp(lerp(0.8, -0.9, ramp(t, hit, hit + 0.4)), 1, heal)} laugh={heal > 0.95} headTurn={lerp(-0.8, 1.0, tense * ramp(t, tb - 0.3, tb + 0.2))} look={lerp(-0.7, 0.6, tense * ramp(t, tb - 0.3, tb + 0.2))} headTilt={lerp(-2, 6, split)} seed={9} lh={{x: 92, y: 268}} rh={mix2(REST_RH, {x: -262, y: 176}, hold)} rOpen={hold > 0.4} />
					{/* сабырлы сөз */}
					<g transform={`translate(330 480) scale(${sp(t, tm, 10, 170)})`}><Bub w={390} h={132} fill="#5FAFE6"><Txt size={38} y={-23}>Кешірші,</Txt><Txt size={38} y={23}>сөйлесейікші</Txt></Bub></g>
					<Rise t={t} at={tm + 1.0} x={540} y={hy + 20} n={16} w={560} />
				</Cam>
				<Calm t={t} o={1 - tense} />
			</Svg>
			<div style={{opacity: 1 - ramp(t, tm - 0.4, tm - 0.1)}}><Lines t={t} top={212} rows={[['БІР СӘТТІК АШУ', 88, wt('бір') - 0.05], ['ҚАРЫМ-ҚАТЫНАСТЫ', 76, wt('қарым') - 0.05, GOLD], ['БҰЗУЫ МҮМКІН', 76, tb - 0.05, GOLD]]} /></div>
		</AbsoluteFill>
	);
};

// ============ 9. ФИНАЛ ============
const GOODMSG = 'Бұл сөзің мені ренжітті. Тыныш сөйлесейікші';
const Final: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, dur, wt, mouth} = c;
	const ta = wt('ашуыңызды'), tz = wt('өзіңізді');
	const er = ramp(t, 0.35, 1.05, (v) => v), ty = ramp(t, 1.15, 2.05, (v) => v);
	const snd = 2.3;
	const draft = t < 1.1 ? BAD.slice(0, Math.round((1 - er) * BAD.length)) : t < snd ? GOODMSG.slice(0, Math.round(ty * GOODMSG.length)) : '';
	const away = ramp(t, ta - 0.1, ta + 0.55, easeIO);
	const x = lerp(285, 540, away), gy = lerp(1330, 1345, away), s = lerp(1.04, 1.0, away);
	const joy = ramp(t, snd, snd + 0.4);
	const zin = ramp(t, tz + 0.2, dur - 0.4, easeIO);
	const press = pulse(t, snd - 0.18, snd + 0.12, 0.12);
	const heartK = sp(t, tz + 0.5, 9, 120);
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={lerp(1.03, 1.14, zin)} cx={540} cy={lerp(960, 942, zin)}>
					<Living t={t} heat={0.12 * (1 - joy)} cam={lerp(20, -10, away)} />
					<Glow x={x} y={800} r={680} o={0.4 + 0.45 * away} c="#FFFFFF" />
					{away > 0 ? <g opacity={away * 0.9}>{Array.from({length: 16}).map((_, i) => <path key={i} transform={`translate(540 860) rotate(${i * 22.5 + t * 7})`} d="M -50 -1500 L 0 0 L 50 -1500 Z" fill="#FFF3CF" opacity={0.34} />)}</g> : null}
					<Calm t={t} n={16} />
					<S x={x} gy={gy} s={s} t={t} mouth={mouth} expr={t > tz + 1.2 ? 'happy' : joy > 0.5 ? 'smile' : 'soft'} headTurn={lerp(0.8, 0, away)} look={lerp(0.8, 0, away)} headTilt={Math.sin(t * 1.6) * 3} stride={Math.sin(away * Math.PI) * 0.5} dist={away * 255}
						rh={mix2({x: -34, y: 150 + (draft && t < snd ? Math.abs(Math.sin(t * 17)) * 7 : 0)}, {x: -8, y: 112}, away)} lh={mix2({x: 38, y: 152}, {x: 14, y: 150}, away)}
						front={away < 0.5 ? <g transform={`translate(2 128) scale(${1 - away})`}><HandPhone s={0.95} /></g> : null}
						over={heartK > 0.001 ? <g transform={`translate(4 108) scale(${heartK * (0.95 + 0.07 * Math.sin(t * 6))})`}><HeartShape s={0.9} /></g> : null} />
					<HeartFlow t={t} at={snd + 0.05} from={[330, 900]} to={[700, 620]} n={5} />
					<Rise t={t} at={tz + 0.5} x={540} y={900} n={20} w={860} />
				</Cam>
			</Svg>
			{away < 1 ? <ChatPhone t={t} x={770 + away * 700} y={880} s={0.96} rot={3 + away * 14} draft={draft} bad={t < 1.1} sent={sp(t, snd, 12, 170)} reply={GOODMSG} press={press} /> : null}
			<Lines t={t} top={205} rows={[['АШУЫҢЫЗДЫ ЕМЕС,', 80, ta + 0.1], ['ӨЗІҢІЗДІ', 116, tz - 0.05, GOLD], ['ЖЕҢІҢІЗ!', 116, wt('жеңіңіз') - 0.05, GOLD]]} />
		</AbsoluteFill>
	);
};
void rnd; void BLUE; void CREAM;

export const SCENES: Record<string, React.FC<{c: SceneCtx}>> = {intro: Intro, stop: StopS, pana: Pana, sit: Sit, lie: Lie, wait: Wait, strong: Strong, heart: Bond, final: Final};
