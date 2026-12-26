import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Motif} from '../Safiya';
import {BigText, Cam, Check, Chip, Cross, FONT, H, SceneCtx, W, clamp01, easeIO, lerp, ramp, sp} from '../lib';
import {LOOKS, P2, Person, PersonProps, REST_LH, REST_RH, mix2, neckY} from '../sadaqa/rig';
import {Glow, HeartFlow, HeartShape, Park, Petals, Rise, Street} from '../sadaqa/world';
import {Bub, Txt, mixc, pulse} from '../ashu/world';
import {Avatar, BigLock, BigShield, Badge, CAST, CREAM, Cafe, GOLD, GREEN, HandPhone, INK, Icon, IconId, L, Magnifier, Msg, P, PH, PW, Phone, RED, ROSE, Room, SKY, Sofa, Soft, T1, TONE, Tea, Tear, Voice, rnd} from './world';

const SF = LOOKS.pink;
type C1 = {c: SceneCtx};
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute', inset: 0}}>{children}</svg>;
const S: React.FC<Omit<PersonProps, 'who'>> = (p) => <Person who={SF} {...p} />;
const PINK_BG = ['#F0B4B3', '#FFF0E4'] as const;
const HOLD_R: P2 = {x: -34, y: 150};
const HOLD_L: P2 = {x: 38, y: 150};

// Кадр ауысуы: келесі кадр маска арқылы ашылады
const Shot: React.FC<{t: number; at: number; mode?: 'circle' | 'wipe' | 'up'; cx?: number; cy?: number; children: React.ReactNode}> = ({t, at, mode = 'circle', cx = 540, cy = 900, children}) => {
	if (t < at) return null;
	const k = ramp(t, at, at + 0.4, easeIO);
	const x = 130 - k * 165;
	const clip = k >= 1 ? undefined : mode === 'circle' ? `circle(${k * 1350}px at ${cx}px ${cy}px)` : mode === 'wipe' ? `polygon(105% 0, ${x}% 0, ${x + 30}% 100%, 105% 100%)` : `inset(${(1 - k) * 100}% 0 0 0 round 60px)`;
	return <AbsoluteFill style={{clipPath: clip}}><Svg>{children}</Svg></AbsoluteFill>;
};
const Num: React.FC<{t: number; n: number; out?: number}> = ({t, n, out}) => {
	const k = sp(t, 0.12, 10, 170);
	return <div style={{position: 'absolute', top: 186, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: out === undefined ? 1 : 1 - ramp(t, out, out + 0.25), transform: `scale(${k}) rotate(${(1 - k) * -90}deg)`}}><div style={{width: 98, height: 98, borderRadius: 60, background: GOLD, border: '6px solid #FFF7E0', boxShadow: '0 0 36px rgba(255,212,92,.6)', fontFamily: FONT, fontWeight: 900, fontSize: 60, lineHeight: '95px', textAlign: 'center', color: INK}}>{n}</div></div>;
};
const Lines: React.FC<{t: number; rows: [string, number, number, string?][]; top: number; src?: string; srcAt?: number; out?: number}> = ({t, rows, top, src, srcAt = 0, out}) => {
	let y = top;
	const els = rows.map(([tx, sz, at, col], i) => { const e = <BigText key={i} t={t} at={at} text={tx} top={y} size={sz} stroke={GREEN} color={col ?? '#FFF'} />; y += sz * 1.13; return e; });
	return <div style={{opacity: out === undefined ? 1 : 1 - ramp(t, out, out + 0.25)}}>{els}{src ? <Chip t={t} at={srcAt} text={src} top={y + 16} /> : null}</div>;
};
const Pop: React.FC<{t: number; at: number; x: number; y: number; s?: number; out?: number; children: React.ReactNode}> = ({t, at, x, y, s = 1, out, children}) => {
	const k = sp(t, at, 10, 180) * (out === undefined ? 1 : 1 - ramp(t, out, out + 0.25));
	return k <= 0.001 ? null : <g transform={`translate(${x} ${y}) scale(${k * s})`}>{children}</g>;
};
const Cloud: React.FC<{w: number; h: number; children?: React.ReactNode; flip?: boolean}> = ({w, h, children, flip}) => (
	<g><g fill="#FFF" stroke={L} strokeWidth={9} strokeLinejoin="round">{[0, 1].map((k) => <g key={k} stroke={k ? 'none' : L}>{Array.from({length: 12}).map((_, i) => { const a = (i / 12) * Math.PI * 2; return <circle key={i} cx={Math.cos(a) * w * 0.42} cy={Math.sin(a) * h * 0.34} r={h * 0.27} />; })}<ellipse rx={w * 0.44} ry={h * 0.42} stroke="none" /></g>)}</g>
		<circle cx={(flip ? 1 : -1) * w * 0.2} cy={h * 0.78} r={15} fill="#FFF" stroke={L} strokeWidth={4.5} /><circle cx={(flip ? 1 : -1) * w * 0.12} cy={h * 1.02} r={9} fill="#FFF" stroke={L} strokeWidth={4.5} />{children}</g>
);

// ---------- Телефон ішіндегі экрандар ----------
const Bar: React.FC<{t: string; c?: string; sub?: string; av?: React.ReactNode}> = ({t, c = '#FFF', sub, av}) => <g><rect width={PW} height={136} fill={c} /><path d={`M 0 136 H ${PW}`} stroke="#E8D9C6" strokeWidth={3} />{av ? <g transform="translate(64 88)">{av}</g> : null}<T1 x={av ? 118 : PW / 2} y={sub ? 76 : 90} size={34} a={av ? 'start' : 'middle'}>{t}</T1>{sub ? <T1 x={av ? 118 : PW / 2} y={110} size={22} w={700} a={av ? 'start' : 'middle'} fill="#8A7A6C">{sub}</T1> : null}</g>;
// Жаңа көйлек киген қыздың видеосы: 480×520
const PostVideo: React.FC<{t: number; h?: number; sad?: number}> = ({t, h = 470, sad = 0}) => {
	const tw = Math.sin(t * 2.2);
	return <g><clipPath id="pv"><rect width={PW} height={h} /></clipPath><g clipPath="url(#pv)"><rect width={PW} height={h} fill="#FCE3B8" /><g opacity={0.55}>{Array.from({length: 12}).map((_, i) => <path key={i} transform={`translate(240 260) rotate(${i * 30 + t * 14})`} d="M -26 -600 L 0 0 L 26 -600 Z" fill="#FFF6DE" />)}</g>
		<ellipse cx={240} cy={h - 26} rx={210} ry={30} fill={ROSE} opacity={0.6} />
		<P who={CAST.nazym} x={240 + tw * 14} gy={h - 24} s={0.56} t={t} mood={1 - sad} laugh={sad < 0.4} headTilt={tw * 6} headTurn={tw * 0.6} dist={t * 30} stride={0.18} rh={{x: -120, y: 215 + tw * 16}} lh={{x: 120, y: 215 - tw * 16}} rOpen lOpen />
		{[[60, 110], [408, 86], [76, 300], [420, 280]].map(([x, y], i) => <path key={i} transform={`translate(${x} ${y}) scale(${1.1 + 0.4 * Math.sin(t * 5 + i * 2)})`} d="M 0 -22 L 6 -6 L 22 0 L 6 6 L 0 22 L -6 6 L -22 0 L -6 -6 Z" fill={GOLD} stroke="#FFF" strokeWidth={3} />)}</g></g>;
};
const Actions: React.FC<{t: number; y: number; n?: string}> = ({t, y, n = '128'}) => <g transform={`translate(0 ${y})`}><g transform={`translate(50 0) scale(${0.72 + 0.08 * Math.max(0, Math.sin(t * 6))})`}><Icon id="heart" c={ROSE} /></g><T1 x={84} size={26} a="start" w={800}>{n}</T1><g transform="translate(190 0) scale(0.62)"><Icon id="comment" c={GREEN} /></g><g transform="translate(258 0) scale(0.62)"><Icon id="share" c={GREEN} /></g><g transform="translate(430 0) scale(0.7)"><path d="M -20 -30 H 20 V 30 L 0 12 L -20 30 Z" fill={GOLD} stroke={L} strokeWidth={4} strokeLinejoin="round" /></g></g>;
const Feed: React.FC<{t: number; scroll: number}> = ({t, scroll}) => (
	<g><g transform={`translate(0 ${-scroll})`}>
		{[0, 1, 2].map((i) => <g key={i} transform={`translate(0 ${290 + i * 660})`}><g transform="translate(52 40)"><Avatar id={'f' + i} who={[CAST.nazym, CAST.bala, CAST.apa][i]} r={30} t={t} /></g><rect x={96} y={26} width={150 + i * 30} height={18} rx={9} fill="#D9CBBB" /><rect x={96} y={54} width={90} height={12} rx={6} fill="#EADFD2" />
			<g transform="translate(0 84)">{i === 0 ? <PostVideo t={t} h={460} /> : <g><clipPath id={'fi' + i}><rect width={PW} height={460} /></clipPath><g clipPath={`url(#fi${i})`}><rect width={PW} height={460} fill={i === 1 ? '#BFE1F2' : '#F5D9C9'} /><P who={i === 1 ? CAST.bala : CAST.apa} x={240} gy={560} s={0.72} t={t} mood={1} laugh /></g></g>}</g><Actions t={t} y={584} n={['128', '64', '203'][i]} /></g>)}
	</g>
	<rect width={PW} height={136} fill="#FFF" /><g transform="translate(40 92) scale(0.42)"><Motif color={ROSE} sw={10} /></g><T1 x={74} y={92} size={33} a="start">Менің желім</T1><g transform="translate(430 92) scale(0.6)"><Icon id="bell" c={GREEN} /></g>
	<g transform={`translate(0 ${-Math.min(150, scroll * 0.6)})`} opacity={1 - clamp01(scroll / 160)}>{[CAST.ayla, CAST.dana, CAST.ata, CAST.mira].map((w, i) => <g key={i} transform={`translate(${66 + i * 116} 206)`}><circle r={50} fill="none" stroke={[ROSE, GOLD, GREEN, SKY][i]} strokeWidth={6} strokeDasharray="60 10" transform={`rotate(${t * 30})`} /><Avatar id={'st' + i} who={w} r={40} t={t} laugh={i === 1} /></g>)}</g></g>
);

// ============ 1. HOOK ============
const Hook: React.FC<C1> = ({c}) => {
	const {t, wt, mouth} = c;
	const a = wt('күнә') - 0.1, r = wt('мүмкін') - 0.05, b = wt('бе') + 0.2;
	const s = 1.02, gy = 1335, ny = neckY(SF, gy, s, 1);
	const zin = ramp(t, 0.35, a + 0.4, easeIO);
	const red = ramp(t, r, r + 0.5, easeIO);
	const scr = ramp(t, a + 0.1, a + 0.8, easeIO) * 560 + ramp(t, r - 0.2, r + 0.6, easeIO) * 660;
	const icons: IconId[] = ['heart', 'comment', 'story', 'bell', 'share', 'heart', 'comment', 'share', 'story', 'bell'];
	const pos = [[118, 560], [956, 600], [92, 820], [985, 860], [116, 1090], [962, 1120], [250, 330], [822, 330], [540, 270], [90, 1300]];
	const wow = sp(t, b + 0.1, 9, 170);
	const five = wt('бес') - 0.05;
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={lerp(1, 2.7, zin * zin)} cx={540} cy={lerp(960, ny + 125, zin)}>
					<Room t={t} id="h1" cam={t * 8} /><Sofa y={ny + s * 262} />
					<S x={540} gy={gy} s={s} t={t} sit={1} mouth={mouth * 0.6} expr="soft" headTilt={5} look={0.1} rh={{x: HOLD_R.x, y: 150 + Math.sin(t * 9) * 3}} lh={HOLD_L} front={<g transform="translate(2 126)"><HandPhone s={0.95} /></g>} />
					{Array.from({length: 9}).map((_, i) => { const p = clamp01((t - 0.15 - i * 0.12) / 1.1); const an = -2.6 + (i / 8) * 2.1; return p > 0 && p < 1 ? <g key={i} opacity={Math.sin(p * Math.PI)} transform={`translate(${540 + Math.cos(an) * p * 380} ${ny + 100 + Math.sin(an) * p * 420}) scale(${0.35 + p * 0.5})`}><Badge id={icons[i]} c={[ROSE, SKY, GOLD, GREEN][i % 4]} /></g> : null; })}
				</Cam>
			</Svg>
			<Shot t={t} at={a} cx={540} cy={900}>
				<Soft t={t} id="hs" a={mixc('#E9A9AE', '#B8332A', red)} b={mixc('#FFF1E4', '#F2A08C', red)} />
				<Phone id="feed" x={540 + Math.sin(t * 60) * 5 * pulse(t, r, r + 0.6, 0.1)} y={850} s={1} rot={-2 + Math.sin(t * 1.5)} glow={red > 0.02 ? RED : undefined}><Feed t={t} scroll={scr} /><rect width={PW} height={PH} fill={RED} opacity={red * 0.2} />
					<Msg k={sp(t, r + 0.05, 10, 190)} x={26} y={300} w={330} lines={['😂😂😂']} fill={RED} c="#FFF" size={42} /><Msg k={sp(t, r + 0.25, 10, 190)} x={130} y={430} w={325} lines={['Мына киімі не?']} fill={RED} c="#FFF" size={34} me /><Msg k={sp(t, r + 0.45, 10, 190)} x={26} y={550} w={390} lines={['Көрдіңдер ме оны?']} fill={RED} c="#FFF" size={33} /></Phone>
				{icons.map((id, i) => <Pop key={i} t={t} at={a + 0.15 + i * 0.07} x={pos[i][0]} y={pos[i][1] + Math.sin(t * 2 + i) * 10}><Badge id={id} r={50 + (i % 3) * 8} c={mixc([ROSE, '#5FA9D8', '#E8B23A', GREEN][i % 4], RED, i % 2 ? red : 0)} /></Pop>)}
			</Shot>
			<Shot t={t} at={b} mode="wipe">
				<Cam z={lerp(1.12, 1.0, ramp(t, b, b + 0.7)) + 0.03 * ramp(t, five, five + 1.4)} cx={540} cy={960}>
					<Room t={t} id="h2" cam={t * 8} /><Sofa y={ny + 36 + s * 262} />
					<S x={540} gy={gy + 36} s={s} t={t} sit={1} mouth={mouth} expr={t < five ? 'surprised' : 'soft'} headTilt={Math.sin(t * 2.2) * 3} rh={mix2({x: -36, y: 160}, {x: -44, y: 160}, wow)} lh={mix2(HOLD_L, {x: 152, y: 66 + Math.sin(t * 5) * 8}, wow)} lOpen front={<g transform="translate(-14 140) rotate(-6)"><HandPhone s={0.95} /></g>} />
					{(['laugh', 'whisper', 'q', 'thought', 'eye'] as IconId[]).map((id, i) => { const [x, y] = [[120, 1080], [150, 860], [250, 660], [830, 660], [946, 1070]][i]; return <Pop key={id} t={t} at={five + i * 0.13} x={x} y={y + Math.sin(t * 2.4 + i) * 7}><Badge id={id} r={64} c={RED} /></Pop>; })}
				</Cam>
			</Shot>
			<Lines t={t} top={200} rows={[['ӘЛЕУМЕТТІК', 98, wt('әлеуметтік') - 0.1], ['ЖЕЛІДЕГІ', 98, wt('желіде') - 0.1], ['5 КҮНӘЛІ ӘРЕКЕТ', 98, five, GOLD]]} />
		</AbsoluteFill>
	);
};

// ============ 2. МАЗАҚТАУ ============
const Mock: React.FC<C1> = ({c}) => {
	const {t, wt, mouth} = c;
	const c1 = wt('сырт') - 0.05, c2 = wt('киімін'), c3 = wt('өмірін');
	const b = wt('келемеждеп') + 0.35, crk = wt('пікір');
	const red = ramp(t, c1, c3 + 0.3, easeIO);
	const cr = ramp(t, crk, crk + 0.6);
	const s2 = 1.04, gy2 = 1350, ny2 = neckY(CAST.nazym, gy2, s2, 1);
	return (
		<AbsoluteFill>
			<Svg>
				<Soft t={t} id="m1" a={mixc(PINK_BG[0], '#D65A4E', red)} b={mixc(PINK_BG[1], '#FBD0C0', red)} />
				<ellipse cx={540} cy={1350} rx={640} ry={80} fill="#FFF" opacity={0.35} />
				<S x={205} gy={1342} s={0.92} t={t} mouth={mouth} expr={red > 0.4 ? 'calm' : 'smile'} mad={0.25 * red} headTurn={0.6 - 0.6 * pulse(t, 0.3, 1.9)} look={0.7 - 0.7 * pulse(t, 0.3, 1.9)} headTilt={-3 * red + Math.sin(t * 2) * 2} rh={{x: -96, y: 262}} lh={mix2(REST_LH, {x: 148, y: 92 + Math.sin(t * 4) * 9}, ramp(t, 0.3, 0.8, easeIO))} lOpen />
				<Phone id="post" x={704} y={920} s={0.89 * sp(t, 0.1, 13, 130)} rot={2} glow={red > 0.3 ? RED : undefined}><Bar t="Назым" sub="жаңа көйлегім ✨" av={<Avatar id="nz" who={CAST.nazym} r={36} t={t} laugh />} /><g transform="translate(0 138)"><PostVideo t={t} h={440} /></g><Actions t={t} y={626} />
					<g transform="translate(0 674)"><rect x={24} width={432} height={64} rx={32} fill="#F5EADD" /><T1 x={52} y={32} size={26} w={700} a="start" fill="#A08F80">Пікір жазу…</T1></g></Phone>
				<HeartFlow t={t} at={0.6} from={[890, 1110]} to={[975, 640]} n={6} />
				{[[c1, 770, 1090, 'Мына киімі не?', 430], [c2, 690, 1212, 'Өзіне жараспайды ғой.', 580]].map(([at, x, y, tx, w], i) => <Pop key={i} t={t} at={at as number} x={x as number} y={(y as number) + Math.sin(t * 3 + i) * 4}><g transform={`rotate(${i ? 1.5 : -2})`}><Bub w={w as number} h={98} fill={RED}><Txt size={41}>{tx as string}</Txt></Bub></g></Pop>)}
				{[0, 1, 2, 3].map((i) => <Pop key={i} t={t} at={c3 + i * 0.13} x={[470, 960, 500, 980][i]} y={[640, 700, 930, 960][i] + Math.sin(t * 5 + i) * 8}><Badge id="laugh" r={46} c={RED} /></Pop>)}
			</Svg>
			<Shot t={t} at={b} cx={704} cy={850}>
				<Cam z={lerp(1.1, 1.0, ramp(t, b, b + 0.8))} cx={540} cy={960}>
					<Room t={t} id="m2" tone={TONE.sky} cam={t * 6} red={0.12} /><Sofa y={ny2 + s2 * 262} c={['#C9788A', '#E2A5AF', '#B36275']} />
					<rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#2A3049" opacity={0.2 * ramp(t, b + 0.3, crk)} />
					{[['Мына киімі не?', 190, 640, -7], ['Өзіне жараспайды ғой.', 860, 610, 6]].map(([tx, x, y, r], i) => <g key={i} opacity={0.92 * ramp(t, b + 0.2 + i * 0.15, b + 0.5 + i * 0.15)} transform={`translate(${x} ${(y as number) + Math.sin(t * 1.6 + i) * 10}) rotate(${r}) scale(0.72)`}><Bub w={i ? 570 : 440} h={96} fill={RED} dir={i ? -1 : 1}><Txt size={40}>{tx as string}</Txt></Bub></g>)}
					<P who={CAST.nazym} x={540} gy={gy2} s={s2} t={t} sit={1} mood={lerp(0.3, -1, ramp(t, b + 0.2, crk))} headTilt={lerp(0, 9, ramp(t, b + 0.3, crk + 0.3, easeIO))} look={0.1} rh={HOLD_R} lh={HOLD_L} seed={8} front={<g transform="translate(2 126)"><HandPhone s={0.95} /></g>} />
					<Pop t={t} at={crk + 0.35} x={584} y={ny2 - 96 + 26 * (((t - crk) * 0.9) % 1)} s={0.55}><Tear /></Pop>
					<Pop t={t} at={b + 0.25} x={852} y={870}><g transform={`rotate(${Math.sin(t * 40) * 4 * pulse(t, crk, crk + 0.5, 0.1)})`}><circle r={112} fill="#FFF" opacity={0.75} /><g transform="translate(0 4) scale(1.75)">{[-1, 1].map((sd) => <g key={sd} transform={`translate(${sd * 7 * cr} ${cr * 2}) rotate(${sd * 7 * cr})`}><clipPath id={'mh' + sd}><path d={`M 0 -80 L 0 -26 L 12 -14 L -13 0 L 12 14 L -4 30 L 0 80 H ${sd * 90} V -80 Z`} /></clipPath><g clipPath={`url(#mh${sd})`}><HeartShape s={1} stroke={L} sw={4} fill={mixc('#E5544C', '#A56A70', cr)} /></g></g>)}<path d="M 0 -26 L 12 -14 L -13 0 L 12 14 L -4 30" fill="none" stroke="#4A1512" strokeWidth={5} strokeLinejoin="round" strokeDasharray={110} strokeDashoffset={110 * (1 - cr)} /></g></g></Pop>
				</Cam>
			</Shot>
			<Num t={t} n={1} /><Lines t={t} top={292} rows={[['МАЗАҚТАУ', 116, wt('мазақтау') - 0.1, GOLD]]} src="Хужурат сүресі, 11-аят" srcAt={wt('біреудің') - 0.1} />
		</AbsoluteFill>
	);
};

// ============ 3. ҒАЙБАТ ============
const Ghibat: React.FC<C1> = ({c}) => {
	const {t, wt, mouth} = c;
	const ph = wt('құрбыларыңызбен') - 0.35, m1 = wt('жеке') - 0.1, m2 = wt('басқа') - 0.05, vo = wt('адамның') + 0.1;
	const b = wt('кемшіліктерін') + 0.15, d = wt('айтқаныңыз') - 0.12, gh = wt('ғайбат', 1);
	const flip = ramp(t, gh - 0.1, gh + 0.3, easeIO);
	const friends = [CAST.aru, CAST.dana, CAST.ayla];
	return (
		<AbsoluteFill>
			<Svg>
				<Soft t={t} id="g1" a="#9FC7B5" b="#FFF6E6" />
				{friends.map((w, i) => <Pop key={i} t={t} at={0.35 + i * 0.14} x={[132, 948, 128][i]} y={[690, 830, 1060][i] + Math.sin(t * 1.8 + i) * 8}><Avatar id={'g' + i} who={w} r={92} t={t} bg={['#F5CBC9', '#CBE4F3', '#FCE3B8'][i]} laugh={t > m1 && (Math.floor(t * 1.4) + i) % 3 === 0} mood={0.7} mouth={t > m1 ? Math.max(0, Math.sin(t * 11 + i * 2)) * 0.5 : 0} /></Pop>)}
				<Phone id="chat" x={540} y={922} s={0.89 * sp(t, 0.1, 13, 130)} bg="#F6EBDD"><g transform={`translate(0 ${-150 * ramp(t, vo - 0.15, vo + 0.2, easeIO)})`}>
					<g transform={`translate(24 ${168}) scale(${sp(t, ph, 11, 170)})`}><rect width={286} height={292} rx={28} fill="#FFF" stroke={L} strokeWidth={3.5} /><clipPath id="gp"><rect x={14} y={14} width={258} height={264} rx={18} /></clipPath><g clipPath="url(#gp)"><rect x={14} y={14} width={258} height={264} fill="#BFE1F2" /><circle cx={224} cy={64} r={26} fill={GOLD} /><path d="M 0 236 C 80 190 180 200 290 230 V 290 H 0 Z" fill="#9CC98C" /><P who={CAST.mira} x={143} gy={396} s={0.52} t={t} mood={1} laugh /></g></g>
					<Msg k={sp(t, m1, 11, 180)} x={24} y={484} w={400} lines={['Оны кеше', 'көрдіңдер ме?']} size={35} /><Msg k={sp(t, m2, 11, 180)} x={56} y={630} w={400} lines={['Өзінше болып', 'жүр ғой.']} size={35} me fill="#F5C6C6" /><Voice k={sp(t, vo, 11, 180)} x={24} y={774} t={t} p={clamp01((t - vo) / 1.3)} />
					</g><Bar t="Құрбылар" sub="3 қатысушы" av={<g>{friends.map((w, i) => <g key={i} transform={`translate(${-20 + i * 20} 0)`}><Avatar id={'gb' + i} who={w} r={25} t={t} /></g>)}</g>} />
				</Phone>
			</Svg>
			<Shot t={t} at={b} mode="wipe">
				<clipPath id="sl"><path d="M -10 -10 H 580 L 500 1930 H -10 Z" /></clipPath><clipPath id="sr"><path d="M 580 -10 H 1090 V 1930 H 500 Z" /></clipPath>
				<g clipPath="url(#sl)"><Room t={t} id="g2" red={0.55} win={120} pic={430} />{[[112, CAST.dana, 1300], [430, CAST.ayla, 1300], [270, CAST.aru, 1350]].map(([x, w, gy], i) => <P key={i} who={w as typeof SF} x={x as number} gy={gy as number} s={0.74} t={t} mood={0.9} laugh={(Math.floor(t * 2) + i) % 3 === 0} mouth={Math.max(0, Math.sin(t * 12 + i * 2)) * 0.6} headTurn={[0.7, -0.7, 0][i]} headTilt={Math.sin(t * 4 + i) * 5} rh={HOLD_R} lh={HOLD_L} seed={i + 4} front={<g transform="translate(2 126)"><HandPhone s={0.95} /></g>} />)}
					{[0, 1, 2].map((i) => <Pop key={i} t={t} at={b + 0.25 + i * 0.16} x={[110, 270, 425][i]} y={[690, 580, 700][i] + Math.sin(t * 4 + i) * 7}><Bub w={i === 1 ? 170 : 130} h={84} fill={RED} dir={i === 2 ? -1 : 1}><g>{i === 1 ? <T1 size={44} fill="#FFF">😂😂</T1> : [0, 1, 2].map((k) => <circle key={k} cx={(k - 1) * 28} cy={-6 * Math.max(0, Math.sin(t * 9 - k))} r={9} fill="#FFF" />)}</g></Bub></Pop>)}</g>
				<g clipPath="url(#sr)"><Street t={t} cam={t * 110} /><P who={CAST.mira} x={808} gy={1345} s={0.98} t={t} dist={t * 110} stride={0.75} dir={1} mood={1} headTilt={Math.sin(t * 2.6) * 4} headTurn={0.4} /><Petals t={t} n={12} /></g>
				<path d="M 580 -10 L 500 1930" stroke="#FFF" strokeWidth={16} />
				<Pop t={t} at={b + 0.4} x={800} y={565}><g><rect x={-168} y={-40} width={336} height={80} rx={40} fill="#FFFDF6" stroke={L} strokeWidth={4.5} /><Txt size={37} fill={INK}>Ол бейхабар</Txt></g></Pop>
			</Shot>
			<Shot t={t} at={d}>
				<Room t={t} id="g3" cam={t * 6} />
				{[[120, 700, 'Оны кеше көрдіңдер ме?'], [925, 610, 'Өзінше болып жүр ғой.']].map(([x, y, tx], i) => <g key={i} opacity={0.4 * ramp(t, d + 0.2, d + 0.6)} transform={`translate(${x} ${(y as number) + Math.sin(t * 1.4 + i) * 10}) rotate(${i ? 5 : -5}) scale(0.62)`}><Bub w={600} h={96} fill="#B99" dir={i ? -1 : 1}><Txt size={38}>{tx as string}</Txt></Bub></g>)}
				<S x={330} gy={1342} s={0.98} t={t} mouth={mouth} expr="soft" headTilt={-3 + Math.sin(t * 2) * 3} headTurn={0.25} rh={{x: -110, y: 235}} lh={{x: 156, y: 84 + Math.sin(t * 4.5) * 12}} lOpen />
				<Pop t={t} at={wt('рас') - 0.1} x={790} y={965}><g transform={`scale(${Math.max(0.03, Math.abs(Math.cos(flip * Math.PI)))} 1)`}><rect x={-178} y={-196} width={356} height={392} rx={44} fill={flip > 0.5 ? RED : '#FFFDF6'} stroke={flip > 0.5 ? '#FFF' : L} strokeWidth={7} />{flip > 0.5 ? <g><g transform="translate(0 -52) scale(2.1)"><Icon id="whisper" /></g><Txt size={62} y={100}>ҒАЙБАТ</Txt></g> : <g><g transform="translate(0 -46) scale(1.7)"><Check p={ramp(t, wt('рас'), wt('рас') + 0.3)} /></g><Txt size={74} y={106} fill={INK}>РАС</Txt></g>}</g></Pop>
			</Shot>
			<Num t={t} n={2} out={d} /><Lines t={t} top={292} out={d} rows={[['ҒАЙБАТ', 124, wt('ғайбат') - 0.1, GOLD]]} src="Хужурат сүресі, 12-аят" srcAt={ph} />
			<Lines t={t} top={214} rows={[['РАС БОЛСА ДА,', 92, wt('рас') - 0.1], ['ҒАЙБАТ БОЛУЫ', 92, gh - 0.1, GOLD], ['МҮМКІН', 92, wt('мүмкін') - 0.1, GOLD]]} src="Сахих Мүслім, 2589" srcAt={wt('рас') + 0.1} />
		</AbsoluteFill>
	);
};

// ============ 4. ТЕКСЕРІЛМЕГЕН АҚПАРАТ ============
const MiniPhone: React.FC<{hot: number; t: number}> = ({hot, t}) => <g strokeLinejoin="round"><rect x={-44} y={-78} width={88} height={156} rx={18} fill={GREEN} stroke={L} strokeWidth={5} /><rect x={-34} y={-64} width={68} height={126} rx={8} fill={mixc('#FFFDF6', '#F9B9AC', hot)} />{hot > 0.05 ? <g transform={`scale(${hot * (1 + 0.06 * Math.sin(t * 8))})`}><rect x={-28} y={-34} width={56} height={44} rx={11} fill={RED} /><T1 y={-12} size={36} fill="#FFF">!</T1></g> : null}</g>;
const Alert: React.FC<{stamp?: number}> = ({stamp = 0}) => <g><rect x={22} y={168} width={436} height={320} rx={30} fill="#FFF" stroke={L} strokeWidth={4} /><rect x={22} y={168} width={436} height={84} rx={30} fill={RED} /><rect x={22} y={220} width={436} height={32} fill={RED} /><T1 x={240} y={210} size={42} fill="#FFF">ШҰҒЫЛ!!!</T1><T1 x={240} y={300} size={33} w={800}>Мұны бәріне</T1><T1 x={240} y={342} size={33} w={800}>жіберіңіз!</T1>{[384, 412, 440].map((y, i) => <rect key={y} x={60} y={y} width={360 - i * 80} height={14} rx={7} fill="#E4D8CA" />)}{stamp > 0.001 ? <g transform={`translate(240 340) rotate(-13) scale(${lerp(2.2, 1, Math.min(1, stamp))})`} opacity={Math.min(1, stamp * 2)}><rect x={-214} y={-44} width={428} height={88} rx={14} fill="#FFFDF6" fillOpacity={0.92} stroke={RED} strokeWidth={8} /><T1 size={41} fill={RED}>ТЕКСЕРІЛМЕГЕН</T1></g> : null}</g>;
const Fake: React.FC<C1> = ({c}) => {
	const {t, wt, mouth} = c;
	const q = wt('тексерілмеген'), pr = wt('тарату') - 0.25, b = wt('тарату') + 0.12;
	const w1 = b + 0.5, w2 = wt('жібермес') - 0.35, d = wt('оның') - 0.1;
	const st = sp(t, wt('рас'), 12, 200), no = wt('жеткізіңіз') + 0.35;
	const src = wt('екеніне') + 0.05;
	const A: [number, number] = [540, 610];
	const Bp = [250, 540, 830].map((x) => [x, 870] as [number, number]);
	const Cp = Array.from({length: 10}).map((_, i) => [90 + i * 100, 1150 + (i % 2) * 96] as [number, number]);
	const link = (p: [number, number], n: [number, number], k: number, key: string) => k <= 0 ? null : <g key={key}><path d={`M ${p[0]} ${p[1] + 70} C ${p[0]} ${p[1] + 150} ${n[0]} ${n[1] - 170} ${n[0]} ${n[1] - 66}`} pathLength={1} fill="none" stroke={RED} strokeWidth={7} strokeDasharray={1} strokeDashoffset={1 - k} strokeLinecap="round" />{k < 1 ? <g transform={`translate(${lerp(p[0], n[0], k * k * (3 - 2 * k))} ${lerp(p[1] + 70, n[1] - 66, k)}) scale(0.5)`}><Badge id="share" c={RED} r={40} /></g> : null}</g>;
	const cnt = t < w1 ? 1 : t < w2 + 0.3 ? 3 : 10;
	return (
		<AbsoluteFill>
			<Svg>
				<Room t={t} id="f1" tone={TONE.cream} cam={t * 6} win={180} />
				<S x={225} gy={1342} s={0.94} t={t} mouth={mouth} expr={t < 0.9 ? 'surprised' : 'soft'} headTurn={0.7} look={0.8} headTilt={3 + Math.sin(t * 2) * 2} rh={HOLD_R} lh={{x: HOLD_L.x, y: 150 - 8 * pulse(t, pr - 0.1, pr + 0.25, 0.1)}} front={<g transform="translate(2 126)"><HandPhone s={0.95} /></g>} />
				<Phone id="al" x={730 + Math.sin(t * 90) * 7 * pulse(t, 0.15, 0.7, 0.1)} y={952} s={0.82 * sp(t, 0.05, 13, 140)} rot={2} bg="#F6EBDD"><Alert /><Bar t="Белгісіз нөмір" sub="белгісіз дереккөз" av={<g><circle r={36} fill="#B9AD9F" /><T1 size={44} fill="#FFF">?</T1></g>} /><g transform={`translate(240 640) scale(${sp(t, 0.9, 10, 170) * (1 - 0.12 * pulse(t, pr, pr + 0.25, 0.1))})`}><rect x={-190} y={-52} width={380} height={104} rx={52} fill={ROSE} stroke={L} strokeWidth={4.5} /><g transform="translate(-116 0)"><Icon id="share" /></g><T1 x={26} size={44} fill="#FFF">Бөлісу</T1></g></Phone>
				{[[475, 700, 0], [985, 640, 0.15], [492, 1010, 0.3]].map(([x, y, o], i) => <Pop key={i} t={t} at={q + o} x={x} y={y + Math.sin(t * 3 + i) * 9}><g transform={`rotate(${Math.sin(t * 2.5 + i) * 10})`}><Badge id="q" c={GOLD} ic={INK} r={[66, 48, 44][i]} /></g></Pop>)}
			</Svg>
			<Shot t={t} at={b} cx={700} cy={1220}>
				<Soft t={t} id="f2" a={mixc('#2F6B55', '#8E2A25', ramp(t, w1, w2 + 0.8))} b={mixc('#5C9A82', '#D0604F', ramp(t, w1, w2 + 0.8))} m="#FFE9C9" />
				{Bp.map((p, i) => link(A, p, ramp(t, b + 0.35 + i * 0.07, w1 + 0.15 + i * 0.07, easeIO), 'a' + i))}
				{Cp.map((p, i) => link(Bp[Math.min(2, Math.floor(i / 3.4))], p, ramp(t, w2 - 0.1 + i * 0.04, w2 + 0.4 + i * 0.04, easeIO), 'b' + i))}
				<Pop t={t} at={b + 0.1} x={A[0]} y={A[1]} s={1}><MiniPhone hot={1} t={t} /></Pop>
				{Bp.map((p, i) => <Pop key={i} t={t} at={b + 0.25 + i * 0.07} x={p[0]} y={p[1]} s={0.92}><MiniPhone t={t} hot={sp(t, w1 + 0.12 + i * 0.07, 9, 200)} /></Pop>)}
				{Cp.map((p, i) => <Pop key={i} t={t} at={w2 - 0.1 + i * 0.04} x={p[0]} y={p[1]} s={0.66}><MiniPhone t={t} hot={sp(t, w2 + 0.38 + i * 0.04, 9, 200)} /></Pop>)}
				<g transform={`translate(880 612) scale(${1 + 0.25 * (pulse(t, w1, w1 + 0.3, 0.1) + pulse(t, w2 + 0.3, w2 + 0.6, 0.1))})`}><circle r={86} fill={GOLD} stroke="#FFF" strokeWidth={9} /><Txt size={86} fill={INK}>{cnt}</Txt></g>
			</Shot>
			<Shot t={t} at={d} mode="wipe">
				<Room t={t} id="f3" tone={TONE.cream} cam={t * 6} win={180} />
				<S x={225} gy={1342} s={0.94} t={t} mouth={mouth} expr={t > no ? 'happy' : 'soft'} headTurn={0.6} look={0.8} headTilt={-4 + Math.sin(t * 2) * 2} rh={{x: -96, y: 240}} lh={{x: 166 + Math.sin(t * 3) * 10, y: 96 + Math.cos(t * 3) * 8}} />
				<Phone id="ck" x={730} y={952} s={0.82} rot={2} bg="#F6EBDD"><Alert stamp={st} /><Bar t="Белгісіз нөмір" sub="белгісіз дереккөз" av={<g><circle r={36} fill="#B9AD9F" /><T1 size={44} fill="#FFF">?</T1></g>} />
					<g transform={`translate(240 590) scale(${sp(t, src, 12, 180)})`}><rect x={-216} y={-66} width={432} height={132} rx={30} fill="#FFF" stroke={L} strokeWidth={4} /><T1 x={-184} y={-26} size={30} w={800} a="start" fill="#8A7A6C">Дереккөзі:</T1><T1 x={-184} y={22} size={37} a="start" fill={RED}>табылмады</T1><g transform="translate(158 0) scale(0.86)"><Cross p={ramp(t, src + 0.1, src + 0.4)} /></g></g>
					<g transform={`translate(240 760) scale(${sp(t, no, 10, 180)})`}><rect x={-206} y={-50} width={412} height={100} rx={50} fill="#3E8E6E" stroke={L} strokeWidth={4.5} /><g transform="translate(-150 0) scale(0.76)"><Check p={ramp(t, no + 0.1, no + 0.4)} r={42} /></g><T1 x={30} size={39} fill="#FFF">Жіберілмеді</T1></g></Phone>
				<g transform={`translate(${lerp(420, 560, ramp(t, d + 0.2, src, easeIO)) + Math.sin(t * 2.6) * 34} ${lerp(980, 1010, ramp(t, d + 0.2, src, easeIO)) + Math.cos(t * 2.6) * 20}) scale(1.05)`} opacity={1 - ramp(t, no - 0.2, no)}><Magnifier /></g>
			</Shot>
			<Num t={t} n={3} /><Lines t={t} top={290} rows={[['ТЕКСЕРІЛМЕГЕН', 88, q - 0.1], ['АҚПАРАТ', 88, wt('ақпаратты') - 0.1, GOLD]]} src={t < b || t > d ? 'Хужурат сүресі, 6-аят' : undefined} srcAt={wt('ақпаратты') + 0.3} />
		</AbsoluteFill>
	);
};

// ============ 5. ЖАМАН КҮДІК ============
const CafeScene: React.FC<{t: number; id: string; full: number; join: number}> = ({t, id, full, join}) => (
	<g><Cafe t={t} cam={0} id={id} />
		{[[330, 1], [770, -1]].map(([x, d]) => <g key={x} transform={`translate(${x} 1160) scale(${d} 1)`} stroke={L} strokeWidth={4.5} strokeLinejoin="round"><path d="M -112 40 V -196 C -112 -230 -60 -230 -46 -196 L -40 10 H 100 V 46 H -112 Z" fill="#8F5E38" /><path d="M -100 46 V 190 M 90 46 V 190" strokeWidth={16} /><path d="M -100 46 V 188 M 90 46 V 188" stroke="#8F5E38" strokeWidth={8} /></g>)}
		<P who={CAST.asel} x={330} gy={1345} s={0.98} t={t} sit={1} mood={1} laugh={join > 0.6} headTurn={lerp(0.1, 0.8, full)} look={lerp(0, 0.7, full)} headTilt={Math.sin(t * 2) * 4} rh={mix2({x: -60, y: 200}, {x: -40, y: 190}, join)} lh={mix2({x: 72, y: 150 + Math.sin(t * 3) * 4}, {x: 208, y: 150}, join)} lOpen={join > 0.4} seed={6} />
		<P who={CAST.mother} x={770} gy={1345} s={1} t={t} sit={0.9} mood={1} laugh={join > 0.4} headTurn={-0.8} look={-0.7} headTilt={Math.sin(t * 1.8 + 1) * 4} lh={{x: 60, y: 195}} rh={mix2({x: -72, y: 160}, {x: -208, y: 150}, join)} rOpen={join > 0.4} seed={9} />
		<g transform="translate(550 1072)" strokeLinejoin="round" stroke={L} strokeWidth={4.5}><path d="M -14 20 H 14 V 250 H -14 Z" fill="#8F5E38" /><ellipse cy={256} rx={96} ry={18} fill="#8F5E38" /><ellipse cy={16} rx={236} ry={44} fill="#8F5E38" /><ellipse rx={236} ry={44} fill="#C58E4E" /><g stroke="none" transform="scale(1.1 .3)"><Motif color="#A9744A" sw={8} /></g></g>
		<g transform="translate(440 1066)"><Tea t={t} /></g><g transform="translate(664 1066)"><Tea t={t + 1} /></g>
		{join > 0.02 ? <g opacity={join}><Glow x={550} y={960} r={300} o={0.7} /><Rise t={t} at={0} x={550} y={960} n={12} w={360} /></g> : null}</g>
);
const Suspect: React.FC<C1> = ({c}) => {
	const {t, wt, mouth} = c;
	const st = wt('біреудің') - 0.15, q1 = wt('оның') - 0.35, q2 = wt('дәлелсіз') - 0.15;
	const b = wt('жасау') + 0.12;
	const full = ramp(t, b + 0.45, b + 1.25, easeIO), join = ramp(t, b + 1.1, b + 1.7, easeIO);
	const cl = b + 1.35;
	const z = lerp(1.9, 1, full);
	const bubbles = (a1: number, a2: number, o1?: number, o2?: number) => <g><Pop t={t} at={a1} out={o1} x={225} y={570 + Math.sin(t * 2) * 5} s={0.86}><Cloud w={400} h={124}><Txt size={37} y={-20} fill={INK}>Мақтанып</Txt><Txt size={37} y={22} fill={INK}>отыр ма?</Txt></Cloud></Pop><Pop t={t} at={a2} out={o2} x={290} y={716 + Math.sin(t * 2 + 1) * 5} s={0.86}><Cloud w={440} h={128}><Txt size={35} y={-20} fill={RED}>Өзін көрсеткісі</Txt><Txt size={35} y={22} fill={RED}>келеді ғой.</Txt></Cloud></Pop></g>;
	return (
		<AbsoluteFill>
			<Svg>
				<Room t={t} id="s1" cam={t * 6} win={170} red={0.25 * ramp(t, q1, q2 + 0.4)} />
				<S x={225} gy={1345} s={0.74} t={t} mouth={mouth} expr={t > q1 ? 'calm' : 'soft'} mad={0.4 * ramp(t, q1, q2)} headTurn={0.7} look={0.8} headTilt={-4} rh={HOLD_R} lh={HOLD_L} front={<g transform="translate(2 126)"><HandPhone s={0.95} /></g>} />
				<Phone id="story" x={774} y={920} s={0.89 * sp(t, 0.05, 13, 140)} rot={1.5}><g transform={`translate(${lerp(PW, 0, ramp(t, st, st + 0.35, easeIO))} 0)`}><g transform="translate(240 480) scale(1.36) translate(-330 -910)"><CafeScene t={t} id="cs" full={0} join={0} /></g></g>
					<g transform={`translate(${lerp(0, -PW, ramp(t, st, st + 0.35, easeIO))} 0)`}><rect width={PW} height={PH} fill="#F0B4B3" /><g transform="translate(240 460)"><Avatar id="sa" who={CAST.asel} r={120} t={t} laugh ring={GOLD} /><T1 y={186} size={44} fill="#FFF">Жаңа сторис</T1></g></g>
					<defs><linearGradient id="stg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2A1A10" stopOpacity="0.75" /><stop offset="1" stopColor="#2A1A10" stopOpacity="0" /></linearGradient></defs><rect width={PW} height={230} fill="url(#stg)" />
					{[0, 1, 2].map((i) => <g key={i}><rect x={24 + i * 146} y={54} width={138} height={9} rx={5} fill="#FFF" opacity={0.5} /><rect x={24 + i * 146} y={54} width={138 * (i === 0 ? ramp(t, 0.2, st, (v) => v) : i === 1 ? clamp01((t - st) / 3.4) : 0)} height={9} rx={5} fill="#FFF" /></g>)}
					<g transform="translate(58 108)"><Avatar id="sb" who={CAST.asel} r={30} t={t} /></g><T1 x={100} y={108} size={30} a="start" fill="#FFF">Әсел</T1></Phone>
				{bubbles(q1, q2)}
			</Svg>
			<Shot t={t} at={b} cx={764} cy={940}>
				<Cam z={z} cx={lerp(330, 540, full)} cy={lerp(905, 960, full)}><CafeScene t={t} id="cf" full={full} join={join} />
					<g opacity={1 - ramp(t, b + 1.3, b + 1.8)}><path d="M -900 -900 H 2000 V 2900 H -900 Z M 140 600 H 520 Q 540 600 540 620 V 1190 Q 540 1210 520 1210 H 140 Q 120 1210 120 1190 V 620 Q 120 600 140 600 Z" fillRule="evenodd" fill="#2A1A10" opacity={0.42 * (1 - full)} /><rect x={120} y={600} width={420} height={610} rx={26} fill="none" stroke="#FFF" strokeWidth={9} strokeDasharray={full > 0.4 ? '26 16' : undefined} /></g>
				</Cam>
				<Pop t={t} at={b + 1.15} x={550} y={590}><g><rect x={-290} y={-66} width={580} height={132} rx={44} fill={GREEN} stroke="#FFF" strokeWidth={5} /><Txt size={36} y={-26}>Анасымен көптен</Txt><Txt size={36} y={24}>күткен кездесу</Txt></g></Pop>
				<Pop t={t} at={b + 0.75} x={150} y={1290}><g><circle r={124} fill="#FFF" /><clipPath id="sfc"><circle r={114} /></clipPath><g clipPath="url(#sfc)"><circle r={114} fill="#F9DAD3" /><S x={0} gy={(0.95 * 114) - neckY(SF, 0, 0.64)} s={0.64} t={t} expr={t > cl + 0.4 ? 'smile' : 'surprised'} headTilt={lerp(0, 7, ramp(t, cl, cl + 0.5))} look={0.5} noShadow /></g><circle r={118} fill="none" stroke={GOLD} strokeWidth={9} /></g></Pop>
				{[0, 1].map((i) => <g key={i} opacity={(0.95 - 0.95 * ramp(t, cl + i * 0.3, cl + 0.6 + i * 0.3)) * ramp(t, b + 0.85, b + 1.05)} transform={`translate(${[150, 230][i]} ${[1100, 1010][i] - 60 * ramp(t, cl + i * 0.3, cl + 0.6 + i * 0.3)}) scale(${0.42 * (1 - 0.4 * ramp(t, cl + i * 0.3, cl + 0.6 + i * 0.3))})`}><Cloud w={400} h={120}><Txt size={48} fill={RED}>{i ? '???' : '…'}</Txt></Cloud></g>)}
			</Shot>
			<Num t={t} n={4} out={b + 0.1} /><Lines t={t} top={292} out={b + 0.1} rows={[['ЖАМАН КҮДІК', 106, wt('жаман') - 0.1, GOLD]]} src="Хужурат сүресі, 12-аят" srcAt={st} />
			<Lines t={t} top={214} rows={[['СТОРИС — АДАМНЫҢ', 78, b + 1.2], ['БҮКІЛ ӨМІРІ ЕМЕС', 86, b + 1.45, GOLD]]} src="Хужурат сүресі, 12-аят" srcAt={b + 1.6} />
		</AbsoluteFill>
	);
};

// ============ 6. ЖЕКЕ ӨМІРДІ АҢДУ ============
const Spy: React.FC<C1> = ({c}) => {
	const {t, wt, mouth} = c;
	const nt = wt('өзгенің') - 0.2, go = wt('басқа') + 0.1, stp = wt('рұқсатсыз'), bk = wt('іздеу') + 0.1;
	const reach = ramp(t, go, stp - 0.1, easeIO), back = ramp(t, bk, bk + 0.5, easeIO);
	const sh = pulse(t, stp - 0.1, bk, 0.12);
	const s = 0.98, gy = 1340, ny = neckY(SF, gy, s);
	const zin = ramp(t, go - 0.1, stp + 0.2, easeIO) * (1 - 0.7 * ramp(t, bk + 0.1, bk + 0.8, easeIO));
	const lk = sp(t, stp, 9, 170);
	const X = 770, Y = 1172;
	const buzz = pulse(t, nt, nt + 0.8, 0.08);
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={1 + 0.08 * zin} cx={540 + 60 * zin} cy={960 + 30 * zin}>
					<Room t={t} id="p1" tone={TONE.sky} cam={t * 6} win={860} pic={150} />
					{back > 0.3 ? <Rise t={t} at={bk + 0.4} x={360} y={900} n={10} w={420} /> : null}
					<S x={lerp(330, 372, reach * (1 - back))} gy={gy} s={s} t={t} mouth={mouth} lean={7 * reach * (1 - back)} expr={back > 0.5 ? 'happy' : t > stp ? 'surprised' : t > nt ? 'soft' : 'smile'} headTurn={lerp(0.7 * ramp(t, nt, nt + 0.3), 0, back)} look={lerp(0.9 * ramp(t, nt, nt + 0.3), 0, back)} headTilt={lerp(4, -4, back)} rh={{x: -92, y: 240}}
						lh={mix2(mix2({x: 104, y: 244}, {x: 244 + Math.sin(t * 50) * 3 * sh, y: 190}, reach), {x: 6, y: 128}, back)} lOpen />
					<g strokeLinejoin="round" stroke={L} strokeWidth={5}><path d="M -300 1236 H 1380 V 2300 H -300 Z" fill="#A9744A" /><path d="M -300 1112 H 1380 V 1250 H -300 Z" fill="#D9A95C" /><path d="M -300 1250 H 1380 V 1282 H -300 Z" fill="#C58E4E" /></g><g opacity={0.6}>{Array.from({length: 13}).map((_, i) => <g key={i} transform={`translate(${-60 + i * 104} 1332) scale(0.5)`}><Motif color={GOLD} sw={7} /></g>)}</g>
					<g transform="translate(1000 1112) scale(1.1)"><Tea t={t} /></g>
					{/* үстелде жатқан телефон */}
					<g transform={`translate(${X + Math.sin(t * 90) * 5 * buzz} ${Y}) scale(1 0.5) rotate(-14) scale(1.55)`}><rect x={-60} y={-104} width={120} height={222} rx={24} fill="#3A2412" opacity={0.25} /><rect x={-62} y={-112} width={124} height={224} rx={24} fill={GREEN} stroke={L} strokeWidth={5} /><rect x={-50} y={-98} width={100} height={196} rx={14} fill={mixc('#33413C', '#EAF6FF', ramp(t, nt, nt + 0.2))} />{[-60, -20, 20].map((y, i) => <rect key={y} x={-36} y={y} width={72 - i * 14} height={16} rx={8} fill={ROSE} opacity={ramp(t, nt, nt + 0.2)} />)}</g>
					{lk > 0 ? <Glow x={X} y={900} r={330} o={0.8 * Math.min(1, lk)} c="#D9F5E6" /> : null}
					{/* хабарлама */}
					<Pop t={t} at={nt} out={stp - 0.12} x={X + 8} y={968 + Math.sin(t * 3) * 6}><Bub w={440} h={128} fill="#FFFDF6"><g transform="translate(-164 0)"><Avatar id="sp" who={CAST.asel} r={38} t={t} /></g><g transform="translate(48 0)"><Txt size={35} y={-22} fill={INK}>Жеке хабарлама</Txt><Txt size={29} y={24} fill="#8A7A6C">тек иесіне арналған</Txt></g></Bub></Pop>
					<g transform={`translate(${X} ${900 + Math.sin(t * 2) * 6}) scale(${lk * 0.98})`}><BigShield /><g transform="translate(0 14) scale(1.02)"><BigLock k={ramp(t, stp + 0.25, stp + 0.45)} /></g></g>
					{[0, 1].map((i) => { const p = clamp01((t - stp - 0.3 - i * 0.14) / 0.7); return p > 0 && p < 1 ? <circle key={i} cx={X} cy={900} r={160 + p * 240} fill="none" stroke="#FFF" strokeWidth={12 * (1 - p)} /> : null; })}
				</Cam>
			</Svg>
			<Num t={t} n={5} /><Lines t={t} top={290} rows={[['ӨЗГЕНІҢ ЖЕКЕ', 88, wt('өзгенің') - 0.1], ['ӨМІРІН АҢДУ', 88, wt('өмірін') - 0.1, GOLD]]} src="Хужурат сүресі, 12-аят" srcAt={wt('аңду')} />
		</AbsoluteFill>
	);
};

// ============ 7. ЭКРАННЫҢ АР ЖАҒЫ ============
const Human: React.FC<C1> = ({c}) => {
	const {t, wt} = c;
	const h = wt('жүрегі') - 0.15;
	const cells: [keyof typeof CAST, string, number, 'heart' | 'tear' | 'spark' | 'home'][] = [['nazym', '#F5CBC9', -0.7, 'tear'], ['bala', '#CBE4F3', 0.9, 'spark'], ['apa', '#FCE3B8', 0.6, 'heart'], ['asel', '#CDE7DD', 0.9, 'home'], ['ata', '#EFD9C4', 0.3, 'heart'], ['woman', '#E2D3EE', -0.5, 'tear']];
	const beat = 1 + 0.07 * Math.max(0, Math.sin(t * 6.5));
	const open = sp(t, h + 0.2, 12, 110);
	return (
		<AbsoluteFill>
			<Svg>
				<Soft t={t} id="u1" a="#E9A9AE" b="#FFF1E0" />
				{cells.map(([who, bg, mood, ic], i) => { const x = 195 + (i % 3) * 345, y = 730 + Math.floor(i / 3) * 420; return (
					<Pop key={i} t={t} at={0.05 + i * 0.12} x={x} y={y}><clipPath id={'uc' + i}><rect x={-158} y={-196} width={316} height={392} rx={40} /></clipPath><g clipPath={`url(#uc${i})`}><rect x={-158} y={-196} width={316} height={392} fill={bg} /><g opacity={0.5} transform="translate(0 -60) scale(2)"><Motif color="#FFF" sw={5} /></g><P who={CAST[who]} x={0} gy={42 - neckY(CAST[who], 0, 0.82)} s={0.82} t={t} mood={mood} laugh={mood > 0.8 && Math.sin(t * 2 + i) > 0} headTilt={mood < 0 ? 8 : Math.sin(t * 2 + i) * 4} rh={HOLD_R} lh={HOLD_L} seed={i + 2} noShadow front={<g transform="translate(2 126)"><HandPhone s={0.95} /></g>} /></g><rect x={-158} y={-196} width={316} height={392} rx={40} fill="none" stroke="#FFF" strokeWidth={9} />
						<Pop t={t} at={0.5 + i * 0.14} x={104} y={-150 + Math.sin(t * 3 + i) * 5}><circle r={42} fill="#FFF" stroke={L} strokeWidth={4} />{ic === 'heart' ? <HeartShape s={0.52} /> : ic === 'tear' ? <g transform="scale(0.9)"><Tear /></g> : ic === 'spark' ? <path d="M 0 -26 L 7 -7 L 26 0 L 7 7 L 0 26 L -7 7 L -26 0 L -7 -7 Z" fill={GOLD} stroke={L} strokeWidth={3} /> : <path d="M -22 2 L 0 -20 L 22 2 M -15 -2 V 20 H 15 V -2" fill={ROSE} stroke={L} strokeWidth={4} strokeLinejoin="round" />}</Pop></Pop>); })}
			</Svg>
			<Shot t={t} at={h}>
				<Soft t={t} id="u2" a="#EFAF8F" b="#FFF3D8" rays={1} cy={930} />
				{cells.map(([who], i) => { const a = (i / 6) * Math.PI * 2 + t * 0.22; const x = 540 + Math.cos(a) * 420, y = 930 + Math.sin(a) * 350; return <g key={i}><path d={`M 540 930 L ${x} ${y}`} stroke="#FFF" strokeWidth={6} strokeDasharray="4 18" strokeLinecap="round" strokeDashoffset={-t * 50} opacity={open} /><Pop t={t} at={h + 0.35 + i * 0.07} x={x} y={y}><Avatar id={'uo' + i} who={CAST[who]} r={72} t={t} mood={1} laugh={i % 2 === 0} bg={cells[i][1]} /></Pop></g>; })}
				<Glow x={540} y={930} r={520} o={0.9} c="#FFE9A8" />
				<Phone id="hu" x={540} y={934} s={0.8 * open} bg="#FCE3D2"><g opacity={0.6}>{Array.from({length: 12}).map((_, i) => <path key={i} transform={`translate(240 420) rotate(${i * 30 + t * 12})`} d="M -30 -700 L 0 0 L 30 -700 Z" fill="#FFF6DE" />)}</g><P who={CAST.nazym} x={240} gy={860} s={1.0} t={t} mood={lerp(-0.4, 1, ramp(t, h + 0.5, h + 1.3))} headTilt={Math.sin(t * 1.6) * 4} rh={{x: -10, y: 124}} lh={{x: 16, y: 166}} noShadow over={<g transform={`translate(6 100) scale(${sp(t, wt('бар'), 9, 140) * 1.5 * beat})`}><HeartShape s={1} /></g>} /></Phone>
				<HeartFlow t={t} at={h + 0.7} from={[700, 930]} to={[950, 640]} n={6} /><HeartFlow t={t} at={h + 0.8} from={[380, 930]} to={[130, 640]} n={6} />
			</Shot>
			<Lines t={t} top={206} rows={[['ЭКРАННЫҢ', 88, 0.12], ['АР ЖАҒЫНДА ДА', 88, wt('ар') - 0.05], ['АДАМ БАР', 104, wt('адамның') - 0.05, GOLD]]} />
		</AbsoluteFill>
	);
};

// ============ 8. ФИНАЛ ============
const BAD = 'Мына киімі не?', GOOD = 'Керемет! Сәттілік тілеймін!';
const Final: React.FC<C1> = ({c}) => {
	const {t, dur, wt, mouth} = c;
	const er = ramp(t, 0.55, 1.2, (v) => v), ty = ramp(t, 1.3, 2.35, (v) => v), snd = 2.65;
	const draft = t < 1.25 ? BAD.slice(0, Math.round((1 - er) * BAD.length)) : t < snd ? GOOD.slice(0, Math.round(ty * GOOD.length)) : '';
	const bad = t < 1.25;
	const joy = ramp(t, snd, snd + 0.4);
	const t2 = wt('бөліспес') - 0.1, b = wt('әлеуметтік') - 0.2, t3 = wt('мұсылмандық') - 0.1;
	const hug = ramp(t, b + 0.2, b + 1.0, easeIO);
	const cut = !bad && draft.length > 9 ? 8 : -1;
	const rows = cut > 0 ? [draft.slice(0, cut), draft.slice(cut + 1)] : [draft];
	const wk = (1 - ramp(t, b + 0.9, b + 1.2)) * 0.9;
	return (
		<AbsoluteFill>
			<Svg>
				<Room t={t} id="z1" cam={t * 5} win={170} red={0.22 * (1 - ramp(t, 0.9, 1.6))} />
				<S x={222} gy={1342} s={0.94} t={t} mouth={t > 2.8 ? mouth : 0} expr={joy > 0.5 ? (t < t2 ? 'happy' : 'smile') : bad ? 'calm' : 'soft'} mad={0.3 * (1 - ramp(t, 0.6, 1.3))} headTurn={0.6} look={0.7} headTilt={Math.sin(t * 2) * 3} rh={{x: HOLD_R.x, y: 150 + (draft && t > 0.5 ? Math.abs(Math.sin(t * 17)) * 7 : 0)}} lh={mix2(HOLD_L, {x: 150, y: 80 + Math.sin(t * 5) * 8}, ramp(t, t2 - 0.2, t2 + 0.2, easeIO))} lOpen={t > t2} front={<g transform="translate(-6 128)"><HandPhone s={0.95} /></g>} />
				<Phone id="fin" x={740} y={920} s={0.89} rot={2} glow={joy > 0.1 ? GOLD : undefined}><Bar t="Назым" sub="жаңа көйлегім ✨" av={<Avatar id="nf" who={CAST.nazym} r={36} t={t} laugh />} /><g transform="translate(0 138)"><PostVideo t={t} h={400} /></g><Actions t={t} y={580} n={joy > 0.3 ? '129' : '128'} />
					<Msg k={sp(t, snd, 11, 180)} x={40} y={622} w={410} lines={['Керемет!', 'Сәттілік тілеймін!']} fill="#BFE5D2" size={36} me />
					{t < snd + 0.15 ? <g transform="translate(20 628)"><rect width={350} height={118} rx={34} fill="#FFF" stroke={bad ? RED : GREEN} strokeWidth={5} />{rows.map((r, i) => <T1 key={i} x={24} y={rows.length > 1 ? 38 + i * 44 : 58} size={bad ? 34 : 28} w={800} a="start" fill={bad ? RED : INK}>{r + (i === rows.length - 1 && Math.sin(t * 9) > 0 ? '|' : '')}</T1>)}<g transform={`translate(398 58) scale(${0.95 - 0.15 * pulse(t, snd - 0.2, snd + 0.1, 0.1)})`}><circle r={44} fill={bad ? '#C9BBAE' : '#3E8E6E'} stroke={L} strokeWidth={4} /><g transform="scale(0.72)"><Icon id="share" /></g></g></g> : null}
				</Phone>
				<HeartFlow t={t} at={snd + 0.1} from={[400, 1000]} to={[480, 640]} n={7} />
				{/* тексеру белгісі */}
				<Pop t={t} at={t2 + 0.35} x={500} y={800} s={1.05}><Magnifier /></Pop><Pop t={t} at={wt('тексеріңіз')} x={500} y={800} s={0.72}><Check p={ramp(t, wt('тексеріңіз') + 0.05, wt('тексеріңіз') + 0.35)} /></Pop>
			</Svg>
			<Shot t={t} at={b}>
				<Cam z={lerp(1.0, 1.06, ramp(t, b, dur, easeIO))} cx={540} cy={980}>
					<Park t={t} cam={0} blossom tone="spring" /><Glow x={540} y={920} r={560} o={0.55} c="#FFF3C0" /><Rise t={t} at={t3 + 0.3} x={540} y={960} n={16} w={860} />
					<P who={CAST.nazym} x={lerp(1010, 716, hug)} gy={1345} s={0.92} t={t} dist={-hug * 290} stride={wk} dir={-1} mood={1} laugh headTurn={-0.4} headTilt={-5 + Math.sin(t * 2.2) * 3} rh={mix2(REST_RH, {x: -196, y: 170}, hug)} lh={mix2(REST_LH, {x: 150, y: 62 + Math.sin(t * 7) * 14}, ramp(t, t3, t3 + 0.4))} lOpen />
					<S x={lerp(70, 372, hug)} gy={1345} s={0.92} t={t} dist={hug * 300} stride={wk} dir={1} mouth={mouth} expr={t > wt('сақтайық') + 0.4 ? 'happy' : 'smile'} headTilt={4 + Math.sin(t * 2) * 3} headTurn={0.2} lh={mix2(REST_LH, {x: 184, y: 172}, hug)} rh={mix2(REST_RH, {x: -14, y: 118}, ramp(t, t3, t3 + 0.5, easeIO))} over={<g transform={`translate(-4 104) scale(${sp(t, t3 + 0.4, 9, 130) * (0.95 + 0.06 * Math.sin(t * 6))})`}><HeartShape s={0.8} /></g>} />
					<Petals t={t} n={18} />
				</Cam>
			</Shot>
			<Lines t={t} top={196} rows={[['ЖАЗБАС БҰРЫН ОЙЛАН', 67, wt('жазбас') - 0.05], ['БӨЛІСПЕС БҰРЫН ТЕКСЕР', 60, t2 + 0.05], ['МҰСЫЛМАНДЫҚ', 92, t3 + 0.05, GOLD], ['ӘДЕБІҢДІ САҚТА', 92, wt('әдебімізді') - 0.05, GOLD]]} />
		</AbsoluteFill>
	);
};
void CREAM; void rnd;
export const SCENES: Record<string, React.FC<C1>> = {hook: Hook, mock: Mock, ghibat: Ghibat, fake: Fake, suspect: Suspect, spy: Spy, human: Human, final: Final};
