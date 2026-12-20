import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, Motif, Safiya, ArmPose} from './Safiya';
import {
	Apple, BeigeBg, BigText, Bread, Cam, Check, Chip, Cross, Cup, Dastarkhan, FONT, Grapes, H, Heart, lerp, OrnamentBand, Plate, PopIn, ramp, SceneCtx, sp, Spoon, W, easeIO,
} from './lib';

const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
	<svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute', inset: 0}}>
		{children}
	</svg>
);

const mixPose = (a: ArmPose, b: ArmPose, k: number): ArmPose => ({
	sh: lerp(a.sh, b.sh, k),
	el: lerp(a.el, b.el, k),
	wr: lerp(a.wr ?? 0, b.wr ?? 0, k),
	open: k > 0.5 ? b.open : a.open,
	hold: k > 0.5 ? b.hold : a.hold,
});
// Кейіпкер: кішкентай қыз нұсқасы, сахнада сәл үлкейтілген
const Hero: React.FC<React.ComponentProps<typeof Safiya>> = (p) => (
	<g transform="scale(1.15)">
		<Safiya {...p} kid />
	</g>
);

const REST_R: ArmPose = {sh: 8, el: -4};
const REST_L: ArmPose = {sh: -8, el: 4};

// Әдеп нөмірі + атауы (жоғарыда)
const Badge: React.FC<{t: number; n: number; label: string}> = ({t, n, label}) => {
	const k = sp(t, 0.05, 10, 170);
	const k2 = sp(t, 0.18, 12, 160);
	return (
		<div style={{position: 'absolute', top: 175, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18}}>
			<div
				style={{
					width: 104, height: 104, borderRadius: 60, background: `radial-gradient(circle at 35% 30%, #FFE29A, ${C.gold} 60%, ${C.goldDeep})`,
					border: '5px solid #FFF8E8', boxShadow: '0 8px 20px rgba(120,80,20,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center',
					fontFamily: FONT, fontWeight: 900, fontSize: 64, color: '#3A2A12', transform: `scale(${k}) rotate(${(1 - k) * -90}deg)`,
				}}
			>
				{n}
			</div>
			<div
				style={{
					fontFamily: FONT, fontWeight: 900, fontSize: 46, color: '#FFFFFF', background: C.dressDeep, padding: '12px 30px', borderRadius: 18,
					border: `3px solid ${C.gold}`, transform: `translateX(${(1 - k2) * -60}px)`, opacity: Math.min(1, k2 * 1.5), letterSpacing: 1,
				}}
			>
				{label}
			</div>
		</div>
	);
};

// ============ INTRO ============
export const Intro: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, wt, mouth} = c;
	const enter = sp(t, 0, 14, 90);
	const x = lerp(1250, 540, Math.min(1, enter));
	const bob = t < 1 ? Math.abs(Math.sin(t * 9)) * -14 * (1 - enter) : 0;
	const q = wt('білесіз');
	const g = ramp(t, q - 0.6, q - 0.1, easeIO);
	const z = lerp(1, 1.09, ramp(t, 0, c.dur, easeIO));
	const itemsAt = [0.7, 0.95, 1.2, 1.45, 1.7, 1.95];
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={z} cx={540} cy={980}>
					<BeigeBg t={t} />
					<g transform={`translate(${x} ${700 + bob}) scale(1)`}>
						<Hero t={t} mouth={mouth} headTilt={g * -6} right={mixPose(REST_R, {sh: 32, el: -125, wr: 10, open: true}, g)} left={REST_L} expr="smile" />
					</g>
					<g transform="translate(540 1110)">
						<Dastarkhan w={860} />
					</g>
					<PopIn t={t} at={itemsAt[0]} x={540} y={1175}><Plate food="plov" r={125} /></PopIn>
					<PopIn t={t} at={itemsAt[1]} x={290} y={1170}><Bread /></PopIn>
					<PopIn t={t} at={itemsAt[2]} x={390} y={1205}><g transform="rotate(-20) scale(0.8)"><Spoon /></g></PopIn>
					<PopIn t={t} at={itemsAt[3]} x={780} y={1150}><Cup /></PopIn>
					<PopIn t={t} at={itemsAt[4]} x={890} y={1195}><Apple /></PopIn>
					<PopIn t={t} at={itemsAt[5]} x={170} y={1200}><Grapes /></PopIn>
					<PopIn t={t} at={q} x={790} y={420}>
						<g>
							<ellipse cx={0} cy={0} rx={74} ry={70} fill="#FFF" stroke={C.line} strokeWidth={5} />
							<path d="M -20 50 L -36 92 L 6 64 Z" fill="#FFF" stroke={C.line} strokeWidth={5} strokeLinejoin="round" />
							<rect x={-30} y={46} width={40} height={20} fill="#FFF" />
							<text x={0} y={34} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={100} fill={C.goldDeep}>?</text>
						</g>
					</PopIn>
				</Cam>
			</Svg>
		</AbsoluteFill>
	);
};

// ============ TITLE ============
export const Title: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, mouth} = c;
	const k7 = sp(t, 0.35, 8, 150);
	const wave = Math.sin(t * 7) * 10;
	const z = lerp(1.06, 1, ramp(t, 0, 1.2));
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={z} cx={540} cy={960}>
					<BeigeBg t={t} warm={1} />
					{/* 7 алтын шеңбер */}
					<g transform={`translate(540 620) scale(${k7}) rotate(${(1 - k7) * 120})`}>
						<circle r={150} fill={C.dressDeep} stroke={C.gold} strokeWidth={12} />
						<circle r={124} fill="none" stroke={C.gold} strokeWidth={3} strokeDasharray="8 10" />
						{Array.from({length: 7}).map((_, i) => {
							const a = (i / 7) * Math.PI * 2 - Math.PI / 2 + t * 0.6;
							const kk = sp(t, 0.6 + i * 0.08);
							return <circle key={i} cx={Math.cos(a) * 190} cy={Math.sin(a) * 190} r={16 * kk} fill={C.gold} stroke="#FFF" strokeWidth={4} />;
						})}
					</g>
					<g transform="translate(540 1180) scale(0.82)">
						<Hero t={t} mouth={mouth} right={{sh: 30, el: -60 + wave * 0.4, open: true}} left={{sh: -30, el: 60 - wave * 0.4, open: true}} expr="smile" />
					</g>
				</Cam>
			</Svg>
			<div style={{position: 'absolute', top: 486, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 230, color: '#FFE7A3', transform: `scale(${k7})`, textShadow: '0 0 30px rgba(255,210,110,0.8)'}}>7</div>
			<BigText t={t} at={0.15} text="ТАМАҚТАНУДЫҢ" top={240} size={92} />
			<BigText t={t} at={0.9} text="ӘДЕБІ" top={850} size={110} color="#FFE7A3" />
		</AbsoluteFill>
	);
};

// ============ 1: ТАЗАЛЫҚ ============
export const S1: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, wt, mouth} = c;
	const tOpen = 0.35;
	const water = ramp(t, tOpen + 0.15, tOpen + 0.4);
	const wash = ramp(t, 0.5, 1.0);
	const rub = t > 1 ? Math.sin(t * 13) : 0;
	const zK = ramp(t, 1.4, 2.4, easeIO);
	const z = lerp(1, 1.6, zK);
	const cy = lerp(960, 1045, zK);
	const R = mixPose(REST_R, {sh: 10, el: -45, wr: -10}, wash);
	const L = mixPose(REST_L, {sh: -10, el: 45, wr: 10}, wash);
	R.el += rub * 6 * wash;
	L.el += rub * 6 * wash;
	R.wr = (R.wr ?? 0) + rub * 10 * wash;
	L.wr = (L.wr ?? 0) - rub * 10 * wash;
	const tw = wt('қолыңызды');
	const S = 650;
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={z} cx={540} cy={cy}>
					{/* асүй интерьері */}
					<rect x={-200} y={-200} width={1500} height={2400} fill="#EAF2EC" />
					{Array.from({length: 22}).map((_, i) => (
						<line key={'h' + i} x1={-200} x2={1300} y1={i * 90} y2={i * 90} stroke="#D3E2D8" strokeWidth={3} />
					))}
					{Array.from({length: 16}).map((_, i) => (
						<line key={'v' + i} y1={0} y2={2000} x1={i * 90 + (i % 2) * 0} x2={i * 90} stroke="#D3E2D8" strokeWidth={3} />
					))}
					<OrnamentBand y={560} opacity={0.35} scale={0.5} color={C.dress} />
					{/* терезе */}
					<g transform="translate(860 330)">
						<rect x={-130} y={-150} width={260} height={300} rx={16} fill="#BFE3F2" stroke={C.line} strokeWidth={6} />
						<rect x={-130} y={-150} width={260} height={300} rx={16} fill="url(#sky)" opacity={0.5} />
						<line x1={0} y1={-150} x2={0} y2={150} stroke={C.line} strokeWidth={6} />
						<line x1={-130} y1={0} x2={130} y2={0} stroke={C.line} strokeWidth={6} />
						<circle cx={-60} cy={-80} r={26} fill="#FFE08A" />
					</g>
					{/* сөре */}
					<rect x={80} y={380} width={260} height={16} fill="#A86F45" stroke={C.line} strokeWidth={4} />
					<g transform="translate(140 345) scale(0.6)"><Cup /></g>
					<rect x={220} y={318} width={50} height={62} rx={10} fill="#F4C96B" stroke={C.line} strokeWidth={4} />
					<g transform={`translate(540 ${S})`}>
						<Hero t={t} mouth={mouth} part="noArms" look={wash * 0.2} headTilt={wash * 4} expr="smile" />
					</g>
					{/* кран */}
					<g transform="translate(540 1040)">
						<rect x={-16} y={-120} width={32} height={120} rx={8} fill="#C9CED6" stroke={C.line} strokeWidth={4} />
						<path d="M -16 -118 C -16 -150 40 -150 40 -118 L 40 -96 L 24 -96 L 24 -112 C 24 -128 0 -128 0 -112 Z" fill="#C9CED6" stroke={C.line} strokeWidth={4} />
						<g transform={`translate(-16 -60) rotate(${-70 * ramp(t, 0.1, tOpen)})`}>
							<rect x={-44} y={-8} width={44} height={16} rx={8} fill="#E07B39" stroke={C.line} strokeWidth={3.5} />
						</g>
					</g>
					{/* раковина */}
					<rect x={90} y={1040} width={900} height={60} fill="#EFE9DD" stroke={C.line} strokeWidth={5} />
					<ellipse cx={540} cy={1062} rx={220} ry={22} fill="#AFC0CA" stroke={C.line} strokeWidth={4} />
					<rect x={110} y={1100} width={860} height={820} fill="#A86F45" stroke={C.line} strokeWidth={5} />
					<rect x={160} y={1160} width={360} height={700} rx={14} fill="#B98055" stroke={C.line} strokeWidth={4} />
					<rect x={560} y={1160} width={360} height={700} rx={14} fill="#B98055" stroke={C.line} strokeWidth={4} />
					<g transform="translate(340 1260) scale(0.8)"><Motif color={C.gold} sw={8} /></g>
					<g transform="translate(740 1260) scale(0.8)"><Motif color={C.gold} sw={8} /></g>
					{/* сабын */}
					<PopIn t={t} at={0.6} x={820} y={1022}>
						<g><rect x={-46} y={-22} width={92} height={44} rx={20} fill="#F7B6C8" stroke={C.line} strokeWidth={4} /><ellipse cx={-14} cy={-8} rx={18} ry={6} fill="#FFF" opacity={0.6} /></g>
					</PopIn>
					<g transform={`translate(540 ${S})`}>
						<Hero t={t} part="armsOnly" right={R} left={L} />
					</g>
					{/* су ағыны */}
					{water > 0 ? (
						<g opacity={water}>
							<rect x={528} y={944} width={24} height={110 * water} rx={10} fill="#8FD3F4" opacity={0.85} />
							{Array.from({length: 6}).map((_, i) => {
								const yy = 944 + (((t * 420 + i * 30) % 110));
								return <rect key={i} x={532} y={yy} width={6} height={18} rx={3} fill="#FFF" opacity={0.8} />;
							})}
						</g>
					) : null}
					{/* жеке тамшылар */}
					{t > 1
						? Array.from({length: 12}).map((_, i) => {
								const per = 0.9;
								const ph = ((t + i * 0.37) % per) / per;
								const ang = (i * 137) % 360;
								const dx = Math.cos((ang * Math.PI) / 180) * (40 + ph * 120);
								const dy = -30 + ph * 140 + ph * ph * 60;
								return <path key={i} transform={`translate(${540 + dx} ${1010 + dy}) scale(${1 - ph * 0.5})`} d="M 0 -12 C 6 -2 9 4 0 10 C -9 4 -6 -2 0 -12 Z" fill="#7CC8EE" stroke="#3E8FB8" strokeWidth={2} opacity={1 - ph} />;
							})
						: null}
					{/* сабын көпіршіктері */}
					{t > 1.1
						? Array.from({length: 14}).map((_, i) => {
								const per = 1.6;
								const ph = ((t - 1.1 + i * 0.23) % per) / per;
								const x0 = 540 + ((i * 53) % 220) - 110 + Math.sin(t * 3 + i) * 12;
								return <circle key={i} cx={x0} cy={1030 - ph * 260} r={8 + (i % 4) * 5} fill="rgba(255,255,255,0.45)" stroke="#9FD6F0" strokeWidth={3} opacity={1 - ph} />;
							})
						: null}
				</Cam>
				<defs>
					<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF" /><stop offset="1" stopColor="#BFE3F2" /></linearGradient>
				</defs>
			</Svg>
			<div style={{position: 'absolute', inset: 0, opacity: 1 - zK}}>
				<Badge t={t} n={1} label="ТАЗАЛЫҚ" />
				<Chip t={t} at={0.5} text="Гигиеналық әдеп" top={300} />
			</div>
			<BigText t={t} at={tw} text="ҚОЛЫҢЫЗДЫ ЖУЫҢЫЗ" top={1160} size={72} />
		</AbsoluteFill>
	);
};

// Отырған Сафия + дастарқан (2,3,5,7 сахналарға ортақ)
const SeatedSet: React.FC<{t: number; children?: React.ReactNode; char: React.ReactNode; tableY?: number}> = ({t, children, char, tableY = 1120}) => (
	<g>
		{char}
		<g transform={`translate(540 ${tableY})`}>
			<Dastarkhan w={880} />
		</g>
		{children}
	</g>
);

// ============ 2: БИСМИЛЛӘҺ ============
export const S2: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, wt, mouth} = c;
	const sit = sp(t, 0, 14, 120);
	const tb = wt('Бисмилләһ');
	const ta = wt('Алланың');
	const pray = ramp(t, tb - 0.5, tb);
	const glow = ramp(t, tb, tb + 0.6);
	const z = lerp(1, 1.1, ramp(t, 0, c.dur, easeIO));
	const R = mixPose(REST_R, {sh: 14, el: -112, wr: 10, open: true}, pray);
	const L = mixPose(REST_L, {sh: -14, el: 112, wr: -10, open: true}, pray);
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={z} cx={540} cy={1000}>
					<BeigeBg t={t} warm={1} />
					<g opacity={glow * 0.9}>
						<circle cx={540} cy={560} r={300 + Math.sin(t * 3) * 10} fill="url(#glowG)" />
					</g>
					<SeatedSet
						t={t}
						char={
							<g transform={`translate(540 ${lerp(720, 810, Math.min(1, sit))})`}>
								<Hero t={t} mouth={mouth} right={R} left={L} expr={pray > 0.5 ? 'soft' : 'smile'} headTilt={pray * -3} />
							</g>
						}
					>
						<PopIn t={t} at={0.4} x={540} y={1190}><Plate food="plov" r={130} /></PopIn>
						<PopIn t={t} at={0.6} x={270} y={1185}><Bread /></PopIn>
						<PopIn t={t} at={0.8} x={800} y={1170}><Cup /></PopIn>
						<PopIn t={t} at={1.0} x={900} y={1215}><Apple c="#E9A23B" /></PopIn>
					</SeatedSet>
				</Cam>
				<defs>
					<radialGradient id="glowG"><stop offset="0" stopColor="#FFE6A0" stopOpacity="1" /><stop offset="1" stopColor="#FFE6A0" stopOpacity="0" /></radialGradient>
				</defs>
			</Svg>
			<Badge t={t} n={2} label="БИСМИЛЛӘҺ" />
			<Chip t={t} at={0.6} text="Сахих әл-Бұхари, 5376" top={300} />
			<BigText t={t} at={tb} text="БИСМИЛЛӘҺ" top={410} size={118} color="#FFE7A3" glow out={ta - 0.2} />
			<BigText t={t} at={ta} text="АЛЛАНЫҢ АТЫМЕН" top={420} size={84} color="#FFFFFF" />
		</AbsoluteFill>
	);
};

// ============ 3: ОҢ ҚОЛ ============
export const S3: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, wt, mouth} = c;
	const take = ramp(t, 0.25, 0.85, easeIO);
	const R = mixPose({sh: 18, el: -40}, {sh: 40, el: -150, wr: -10, hold: 'spoon'}, take);
	R.hold = take > 0.45 ? 'spoon' : null;
	const zK = ramp(t, 0.7, 1.5, easeIO);
	// оң қолдың экрандағы орны: мойын (540,810) + (-35, 150)
	const z = lerp(1, 1.55, zK);
	const cx = lerp(540, 470, zK);
	const cy = lerp(1000, 940, zK);
	const arrow = ramp(t, 1.2, 1.7);
	const ck = sp(t, 1.6, 9, 170);
	const to = wt('оң');
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={z} cx={cx} cy={cy}>
					<BeigeBg t={t} warm={1} />
					<SeatedSet
						t={t}
						char={
							<g transform="translate(540 810)">
								<Hero t={t} mouth={mouth} right={R} left={REST_L} look={-0.5 * take} headTilt={-4 * take} headTurn={-0.3 * take} />
							</g>
						}
					>
						<g transform="translate(540 1190)"><Plate food="plov" r={130} /></g>
						<g transform="translate(270 1185)"><Bread /></g>
						<g transform="translate(800 1170)"><Cup /></g>
						{take < 0.45 ? <g transform="translate(380 1225) rotate(-15) scale(0.85)"><Spoon /></g> : null}
					</SeatedSet>
					{/* бағыттауыш */}
					<g opacity={arrow}>
						<path d="M 150 760 C 220 700 330 760 420 880" fill="none" stroke={C.dressDeep} strokeWidth={14} strokeLinecap="round" strokeDasharray={600} strokeDashoffset={600 * (1 - arrow)} />
						<path transform="translate(420 880) rotate(55)" d="M -22 -10 L 0 22 L 22 -10 Z" fill={C.dressDeep} opacity={arrow > 0.9 ? 1 : 0} />
					</g>
					<g transform="translate(300 950)">{ck > 0.01 ? <g transform={`scale(${ck})`}><Check p={ramp(t, 1.7, 2.1)} r={50} /></g> : null}</g>
				</Cam>
			</Svg>
			<Badge t={t} n={3} label="ОҢ ҚОЛ" />
			<Chip t={t} at={0.4} text="Сахих әл-Бұхари, 5376" top={300} />
			<BigText t={t} at={Math.max(to, 1.2)} text="ОҢ ҚОЛМЕН" top={1125} size={96} color="#FFFFFF" />
		</AbsoluteFill>
	);
};

// ============ 4: ЖАҚЫН ЖЕРДЕН ============
export const S4: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, wt} = c;
	const z = lerp(1.18, 1, ramp(t, 0, 1.0, easeIO));
	const tj = wt('жақын');
	const hl = ramp(t, tj - 0.3, tj + 0.2);
	// қол: төменнен (кейіпкердің оң қолы — экранның оң жағы, себебі ол бізге арқасымен отыр)
	const reach = ramp(t, tj, tj + 0.6, easeIO) - ramp(t, tj + 1.2, tj + 1.8, easeIO);
	const grabbed = t > tj + 0.9;
	const hx = 600;
	const hy = lerp(1900, 1170, reach);
	const pieces: [number, number, string][] = [
		[0, -230, '#E2A24E'], [-120, -170, '#9B5A3A'], [120, -170, '#E2A24E'], [-200, -40, '#E2A24E'], [200, -40, '#9B5A3A'],
		[-60, -80, '#9B5A3A'], [60, -90, '#E2A24E'], [0, 10, '#F0C46A'], [-150, 90, '#9B5A3A'], [150, 90, '#E2A24E'],
		[-40, 170, '#E2A24E'], [80, 200, '#9B5A3A'],
	];
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={z} cx={540} cy={960}>
					{/* дастарқан, жоғарыдан */}
					<rect x={-300} y={-300} width={1700} height={2500} fill="#8E4A36" />
					<rect x={60} y={220} width={960} height={1500} rx={30} fill="#FFF7E8" stroke={C.line} strokeWidth={5} />
					<rect x={90} y={250} width={900} height={1440} rx={22} fill="none" stroke={C.gold} strokeWidth={5} strokeDasharray="18 12" />
					{/* басқа адамдардың тәрелкелері */}
					{[[540, 380], [200, 900], [880, 900]].map(([x, y], i) => (
						<g key={i} transform={`translate(${x} ${y}) scale(0.7 1.7)`}><Plate r={80} /></g>
					))}
					<g transform="translate(540 900)">
						<circle r={350} fill="#000" opacity={0.12} transform="translate(0 14)" />
						<circle r={350} fill="#FFFFFF" stroke={C.line} strokeWidth={6} />
						<circle r={300} fill="#F7EBD3" stroke={C.gold} strokeWidth={6} />
						{/* жақын бөлік */}
						<path d="M -290 90 A 300 300 0 0 0 290 90 Z" fill="#6FBF73" opacity={0.18 * hl} />
						<path d="M -290 90 A 300 300 0 0 0 290 90 Z" fill="none" stroke="#3E9B5F" strokeWidth={10} strokeDasharray="26 16" strokeDashoffset={-t * 60} opacity={hl} />
						{pieces.map(([x, y, col], i) => (
							<g key={i} opacity={grabbed && i === 11 ? 0 : 1}>
								<ellipse cx={x} cy={y} rx={42} ry={32} fill={col} stroke={C.line} strokeWidth={4} />
								<ellipse cx={x - 10} cy={y - 10} rx={12} ry={6} fill="#FFF" opacity={0.3} />
							</g>
						))}
					</g>
					{/* Сафияның қолы */}
					<g transform={`translate(${hx} ${hy})`}>
						<path d="M -56 40 L -52 760 L 52 760 L 56 40 Z" fill={C.dress} stroke={C.line} strokeWidth={5} />
						<rect x={-62} y={30} width={124} height={50} rx={10} fill={C.dressShade} stroke={C.line} strokeWidth={4} />
						{[-44, -28, -12, 4, 20, 36].map((x) => <line key={x} x1={x + 4} x2={x + 4} y1={36} y2={74} stroke={C.dressDeep} strokeWidth={4} />)}
						<path d="M -34 34 C -44 -10 -30 -58 0 -64 C 30 -58 44 -10 34 34 Z" fill={C.skin} stroke={C.line} strokeWidth={4.5} />
						<path d="M -34 0 C -54 -6 -58 -26 -46 -34" fill={C.skin} stroke={C.line} strokeWidth={4.5} />
						{grabbed ? <ellipse cx={0} cy={-56} rx={40} ry={30} fill="#9B5A3A" stroke={C.line} strokeWidth={4} /> : null}
					</g>
				</Cam>
			</Svg>
			<Badge t={t} n={4} label="ЖАҚЫН ЖЕРДЕН" />
			<Chip t={t} at={0.4} text="Сахих әл-Бұхари, 5376" top={300} />
			<BigText t={t} at={tj} text="ӨЗІҢІЗГЕ ЖАҚЫН ЖЕРДЕН" top={390} size={70} />
		</AbsoluteFill>
	);
};

// ============ 5: ЖАМАНДАМАУ ============
export const S5: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, wt, mouth} = c;
	const tp = wt('Пайғамбарымыз');
	const look = ramp(t, 0.6, 1.0);
	const push = ramp(t, 1.6, 2.3, easeIO);
	const heart = sp(t, 2.2, 9, 160);
	const card = ramp(t, tp - 0.2, tp + 0.4, easeIO);
	const L = mixPose(REST_L, {sh: -20, el: 70, wr: -20, open: true}, push - ramp(t, 2.6, 3.0));
	const charY = lerp(810, 1080, card);
	const charS = lerp(1, 0.82, card);
	const tY = lerp(1120, 1300, card);
	const t1 = wt('ұнаса');
	const t2 = wt('ұнамаса');
	const t3 = wt('жамандамаған');
	const lines: [number, string, 'check' | 'dot' | 'heart'][] = [
		[t1, 'Ұнаса — жеген', 'check'],
		[t2, 'Ұнамаса — жемеген', 'dot'],
		[t3, 'Бірақ жамандамаған', 'heart'],
	];
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={1} cx={540} cy={960}>
					<BeigeBg t={t} />
					<g transform={`translate(540 ${charY}) scale(${charS})`}>
						<Hero t={t} mouth={mouth} expr={t < 1.4 ? 'calm' : 'smile'} look={look * 0.3} headTilt={look * 5} right={REST_R} left={L} />
					</g>
					<g transform={`translate(540 ${tY})`}>
						<Dastarkhan w={880} />
					</g>
					<g transform={`translate(${lerp(560, 760, push)} ${tY + 70}) rotate(${push * 6})`} opacity={1 - card}>
						<Plate food="salad" r={120} />
					</g>
					{heart > 0.01 && card < 1 ? (
						<g transform={`translate(800 560) scale(${heart * (1 + Math.sin(t * 6) * 0.04)})`} opacity={1 - card}>
							<Heart s={1.6} />
						</g>
					) : null}
					{/* хадис картасы: Пайғамбарымыз бейнеленбейді */}
					{card > 0 ? (
						<g opacity={card} transform={`translate(0 ${(1 - card) * 40})`}>
							<rect x={90} y={360} width={900} height={480} rx={36} fill={C.dressDeep} stroke={C.gold} strokeWidth={8} />
							<rect x={112} y={382} width={856} height={436} rx={26} fill="none" stroke={C.gold} strokeWidth={2.5} strokeDasharray="10 8" />
							<g transform="translate(540 820)" opacity={0.25}>
								<path d="M -120 0 L -120 -60 C -120 -130 120 -130 120 -60 L 120 0 Z" fill={C.gold} />
								<rect x={-170} y={-150} width={22} height={150} fill={C.gold} />
								<rect x={148} y={-150} width={22} height={150} fill={C.gold} />
							</g>
							<g transform="translate(940 410) scale(0.9)">
								<path d="M 0 -28 A 28 28 0 1 0 22 18 A 22 22 0 1 1 0 -28 Z" fill={C.gold} />
							</g>
						</g>
					) : null}
				</Cam>
			</Svg>
			<Badge t={t} n={5} label="ЖАМАНДАМАУ" />
			<Chip t={t} at={0.5} text="Сахих Мүслім, 2064" top={300} />
			{card < 0.5 ? <BigText t={t} at={2.3} text="НЫҒМЕТТІ ҚАДІРЛЕ" top={420} size={84} out={tp - 0.4} /> : null}
			{card > 0 ? (
				<div style={{position: 'absolute', top: 395, left: 110, right: 110, opacity: card, fontFamily: FONT, color: '#FFF'}}>
					<div style={{textAlign: 'center', fontWeight: 900, fontSize: 52, color: '#FFE7A3'}}>Пайғамбарымыз</div>
					<div style={{textAlign: 'center', fontWeight: 700, fontSize: 30, color: '#F3E6C8', marginTop: 4}}>оған Алланың игілігі мен сәлемі болсын</div>
					<div style={{marginTop: 26, display: 'flex', flexDirection: 'column', gap: 18, paddingLeft: 60}}>
						{lines.map(([at, txt, icon], i) => {
							const k = sp(t, at, 11, 170);
							return (
								<div key={i} style={{display: 'flex', alignItems: 'center', gap: 22, opacity: Math.min(1, k * 1.5), transform: `translateX(${(1 - k) * 80}px)`}}>
									<div style={{width: 58, height: 58, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, fontWeight: 900, background: icon === 'check' ? '#3E9B5F' : icon === 'heart' ? '#E0605A' : '#8C7A5B', border: '4px solid #FFF'}}>
										{icon === 'check' ? '✓' : icon === 'heart' ? '♥' : '–'}
									</div>
									<div style={{fontWeight: 900, fontSize: 48}}>{txt}</div>
								</div>
							);
						})}
					</div>
				</div>
			) : null}
		</AbsoluteFill>
	);
};

// ============ 6: ЫСЫРАП ============
export const S6: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, wt, mouth} = c;
	const split = ramp(t, 0.05, 0.6, easeIO);
	const tm = wt('мөлшерде');
	const choose = ramp(t, tm - 0.3, tm + 0.3, easeIO);
	const point = ramp(t, tm - 0.6, tm - 0.1);
	const L = mixPose(REST_L, {sh: -55, el: 40, open: true}, point);
	const crumbs = Array.from({length: 8});
	return (
		<AbsoluteFill>
			<Svg>
				<rect x={0} y={0} width={W} height={H} fill="#F4E8D3" />
				{/* сол жақ: шамадан тыс */}
				<g transform={`translate(${-540 * (1 - split)} 0)`}>
					<rect x={0} y={560} width={540} height={520} fill="#F6D6CB" opacity={1 - choose * 0.4} />
					<g transform="translate(270 840)" opacity={1 - choose * 0.5}>
						<Plate food="pile" r={150} />
						{crumbs.map((_, i) => {
							const ph = ((t * 0.9 + i * 0.21) % 1);
							return <ellipse key={i} cx={-130 + ((i * 47) % 260)} cy={20 + ph * 180} rx={9} ry={6} fill="#E2A24E" opacity={1 - ph} />;
						})}
					</g>
					<g transform="translate(270 650)">{t > 0.9 ? <g transform={`scale(${sp(t, 0.9)})`}><Cross p={ramp(t, 1.0, 1.4)} /></g> : null}</g>
				</g>
				{/* оң жақ: жеткілікті */}
				<g transform={`translate(${540 * (1 - split)} 0)`}>
					<rect x={540} y={560} width={540} height={520} fill="#D7EBD9" />
					<g transform={`translate(810 840) scale(${1 + choose * 0.12})`}>
						{choose > 0 ? <circle r={190} fill="#FFF3C4" opacity={choose * 0.6} /> : null}
						<Plate food="small" r={130} />
					</g>
					<g transform="translate(810 650)">{t > 1.2 ? <g transform={`scale(${sp(t, 1.2)})`}><Check p={ramp(t, 1.3, 1.7)} /></g> : null}</g>
				</g>
				<line x1={540} x2={540} y1={560} y2={1080} stroke={C.gold} strokeWidth={8} opacity={split} />
				<rect x={0} y={1080} width={W} height={840} fill="#F4E8D3" />
				<OrnamentBand y={1110} opacity={0.4} scale={0.5} />
				<g transform="translate(540 1290) scale(0.72)">
					<Hero t={t} mouth={mouth} right={REST_R} left={L} look={point * 0.6} headTurn={point * 0.5} />
				</g>
			</Svg>
			<Badge t={t} n={6} label="ЫСЫРАП ЕТПЕУ" />
			<Chip t={t} at={0.5} text="Ағраф сүресі, 31-аят" top={300} />
			<BigText t={t} at={0.7} text="ЫСЫРАП ЕТПЕҢІЗ" top={395} size={88} />
			<div style={{position: 'absolute', top: 505, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontStyle: 'italic', fontSize: 34, color: '#3C2A1A', opacity: ramp(t, 1.6, 2.1)}}>
				«Жеңдер, ішіңдер, бірақ ысырап етпеңдер»
			</div>
		</AbsoluteFill>
	);
};

// ============ 7: ШҮКІР ============
export const S7: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, wt, mouth} = c;
	const ta = wt('Әлхамдулилләһ');
	const put = ramp(t, 0.3, 1.0, easeIO);
	const R = mixPose({sh: 40, el: -150, wr: -10, hold: 'spoon'}, {sh: 14, el: -40, wr: 0}, put);
	R.hold = put < 0.85 ? 'spoon' : null;
	const thank = ramp(t, ta - 0.4, ta + 0.1);
	const R2 = mixPose(R, {sh: 12, el: -118, open: true}, thank);
	const L2 = mixPose(REST_L, {sh: -12, el: 118, open: true}, thank);
	const glow = ramp(t, ta, ta + 0.8);
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={lerp(1, 1.12, ramp(t, 0, c.dur, easeIO))} cx={540} cy={980}>
					<BeigeBg t={t} warm={1} />
					<g opacity={glow}>
						{Array.from({length: 14}).map((_, i) => (
							<path key={i} transform={`translate(540 560) rotate(${i * (360 / 14) + t * 8})`} d="M -20 0 L 0 -520 L 20 0 Z" fill="#FFE6A0" opacity={0.35} />
						))}
						<circle cx={540} cy={560} r={260} fill="url(#glow7)" />
					</g>
					<SeatedSet
						t={t}
						char={
							<g transform="translate(540 810)">
								<Hero t={t} mouth={mouth} right={R2} left={L2} expr={thank > 0.5 ? 'happy' : 'smile'} headTilt={thank * 5} />
							</g>
						}
					>
						<g transform="translate(540 1190)"><Plate food="empty" r={130} /></g>
						{put >= 0.85 ? <g transform="translate(560 1180) rotate(-10) scale(0.9)"><Spoon /></g> : null}
						<g transform="translate(800 1170)"><Cup /></g>
					</SeatedSet>
					{/* алтын ұшқындар */}
					{glow > 0
						? Array.from({length: 16}).map((_, i) => {
								const ph = ((t * 0.35 + i * 0.13) % 1);
								return <circle key={i} cx={160 + ((i * 97) % 760)} cy={1050 - ph * 700} r={4 + (i % 3) * 3} fill="#FFD772" opacity={glow * Math.sin(ph * Math.PI)} />;
							})
						: null}
				</Cam>
				<defs>
					<radialGradient id="glow7"><stop offset="0" stopColor="#FFF1C2" stopOpacity="1" /><stop offset="1" stopColor="#FFE6A0" stopOpacity="0" /></radialGradient>
				</defs>
			</Svg>
			<Badge t={t} n={7} label="ШҮКІР АЙТУ" />
			<Chip t={t} at={0.5} text="Сахих Мүслім, 2734" top={300} />
			<BigText t={t} at={ta} text="ӘЛХАМДУЛИЛЛӘҺ" top={400} size={82} color="#FFE7A3" glow />
		</AbsoluteFill>
	);
};

// ============ OUTRO ============
export const Outro: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, wt, mouth} = c;
	const hand = ramp(t, 0.3, 0.9, easeIO);
	const R = mixPose(REST_R, {sh: 6, el: -128, wr: 20, open: true}, hand);
	const tu = wt('ұмытпайық');
	return (
		<AbsoluteFill>
			<Svg>
				<Cam z={lerp(1.12, 1, ramp(t, 0, c.dur, easeIO))} cx={lerp(500, 560, ramp(t, 0, c.dur))} cy={960}>
					<BeigeBg t={t} />
					<OrnamentBand y={1500} opacity={0.35} scale={0.8} shift={-t * 20} />
					<g transform="translate(540 760)">
						<Hero t={t} mouth={mouth} right={R} left={REST_L} expr="smile" headTilt={-3 * hand} />
					</g>
				</Cam>
			</Svg>
			<BigText t={t} at={0.3} text="ҚАРАПАЙЫМ ӘДЕПТЕР" top={250} size={66} />
			<BigText t={t} at={tu} text="ҰМЫТПАЙЫҚ!" top={345} size={96} color="#FFE7A3" />
		</AbsoluteFill>
	);
};

// ============ FINAL ============
const ICONS: [string, React.ReactNode][] = [
	['Тазалық', <path d="M 0 -34 C 18 -8 26 6 0 30 C -26 6 -18 -8 0 -34 Z" fill="#7CC8EE" stroke="#FFF" strokeWidth={5} />],
	['Бисмилләһ', <path d="M 6 -32 A 32 32 0 1 0 26 22 A 26 26 0 1 1 6 -32 Z" fill="#FFE7A3" stroke="#FFF" strokeWidth={4} />],
	['Оң қол', <g><path d="M -18 30 L -18 -10 C -18 -24 -6 -24 -6 -10 L -6 -30 C -6 -40 6 -40 6 -30 L 6 -8 C 6 -18 18 -18 18 -8 L 18 30 Z" fill={C.skin} stroke="#FFF" strokeWidth={4} /></g>],
	['Жақын жерден', <g><circle r={30} fill="#FFF" /><path d="M -26 10 A 28 28 0 0 0 26 10 Z" fill="#6FBF73" /></g>],
	['Жамандамау', <Heart s={0.75} />],
	['Ысырап етпеу', <g><ellipse rx={32} ry={14} fill="#FFF" /><ellipse cy={-6} rx={14} ry={9} fill="#E2A24E" /></g>],
	['Шүкір', <path d="M 0 -34 L 9 -9 L 34 0 L 9 9 L 0 34 L -9 9 L -34 0 L -9 -9 Z" fill="#FFE7A3" stroke="#FFF" strokeWidth={4} />],
];

export const Final: React.FC<{c: SceneCtx}> = ({c}) => {
	const {t, wt, mouth} = c;
	const tq = wt('нешеуін');
	const tc = wt('Пікірге');
	const ts = wt('бөлісіңіз');
	const pos = (i: number) => {
		const row = i < 4 ? 0 : 1;
		const col = i < 4 ? i : i - 4;
		const n = row === 0 ? 4 : 3;
		return [540 + (col - (n - 1) / 2) * 235, 330 + row * 230];
	};
	const sc = [[-200, 300], [1300, 200], [-300, 900], [1300, 1000], [540, -300], [-200, 1500], [1300, 1500]];
	const comment = sp(t, tc, 9, 170);
	const share = sp(t, ts, 9, 170);
	return (
		<AbsoluteFill>
			<Svg>
				<BeigeBg t={t} warm={1} />
				{ICONS.map(([, icon], i) => {
					const k = ramp(t, 0.1 + i * 0.16, 0.6 + i * 0.16, easeIO);
					const [x, y] = pos(i);
					const px = lerp(sc[i][0], x, k);
					const py = lerp(sc[i][1], y, k);
					return (
						<g key={i} transform={`translate(${px} ${py}) rotate(${(1 - k) * 200}) scale(${0.5 + 0.5 * k})`} opacity={Math.min(1, k * 3)}>
							<circle r={72} fill={C.dressDeep} stroke={C.gold} strokeWidth={7} />
							<g transform="scale(1.25)">{icon}</g>
							<circle cx={52} cy={-52} r={24} fill={C.gold} stroke="#FFF" strokeWidth={4} />
							<text x={52} y={-42} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={28} fill="#3A2A12">{i + 1}</text>
						</g>
					);
				})}
				<g transform="translate(540 1160) scale(0.74)">
					<Hero t={t} mouth={mouth} expr="smile" right={mixPose(REST_R, {sh: 40, el: -70, open: true}, ramp(t, tq - 0.4, tq))} left={mixPose(REST_L, {sh: -40, el: 70, open: true}, ramp(t, tq - 0.4, tq))} />
				</g>
				{comment > 0.01 ? (
					<g transform={`translate(190 1080) scale(${comment})`}>
						<circle r={86} fill="#FFF" stroke={C.dressDeep} strokeWidth={7} />
						<path d="M -44 -30 L 44 -30 C 52 -30 56 -26 56 -18 L 56 18 C 56 26 52 30 44 30 L -8 30 L -30 52 L -28 30 L -44 30 C -52 30 -56 26 -56 18 L -56 -18 C -56 -26 -52 -30 -44 -30 Z" fill={C.dress} />
						<circle cx={-24} r={7} fill="#FFF" /><circle cx={0} r={7} fill="#FFF" /><circle cx={24} r={7} fill="#FFF" />
					</g>
				) : null}
				{share > 0.01 ? (
					<g transform={`translate(890 1080) scale(${share})`}>
						<circle r={86} fill="#FFF" stroke={C.dressDeep} strokeWidth={7} />
						<path d="M -48 4 L 50 -42 L 22 48 L 4 16 Z" fill={C.dress} stroke={C.dressDeep} strokeWidth={5} strokeLinejoin="round" />
						<path d="M 4 16 L 50 -42" stroke="#FFF" strokeWidth={5} />
					</g>
				) : null}
			</Svg>
			{ICONS.map(([label], i) => {
				const k = ramp(t, 0.45 + i * 0.16, 0.8 + i * 0.16);
				const [x, y] = pos(i);
				return (
					<div key={i} style={{position: 'absolute', left: x - 110, width: 220, top: y + 80, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 27, color: '#3C2A1A', opacity: k}}>
						{label}
					</div>
				);
			})}
			<BigText t={t} at={tq} text="СІЗ НЕШЕУІН ОРЫНДАЙСЫЗ?" top={680} size={74} color="#FFE7A3" />
			{comment > 0.01 ? <div style={{position: 'absolute', left: 90, width: 200, top: 1176, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 32, color: C.dressDeep, opacity: Math.min(1, comment)}}>Пікір жаз</div> : null}
			{share > 0.01 ? <div style={{position: 'absolute', left: 790, width: 200, top: 1176, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 32, color: C.dressDeep, opacity: Math.min(1, share)}}>Бөліс</div> : null}
		</AbsoluteFill>
	);
};

export const SCENES: Record<string, React.FC<{c: SceneCtx}>> = {
	intro: Intro, title: Title, s1: S1, s2: S2, s3: S3, s4: S4, s5: S5, s6: S6, s7: S7, outro: Outro, final: Final,
};
