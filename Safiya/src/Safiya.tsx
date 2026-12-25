import React from 'react';

// Сафия — векторлық кейіпкер. Бөліктері: бас, көз, қабақ, қас, ауыз, хиджаб,
// дене, иық, шынтақ, білек, алақан, аяқ. Координат басы (0,0) — мойын түбі.
// Кейіпкердің ОҢ қолы — көрерменнің СОЛ жағында (x < 0).

export const C = {
	skin: '#F2C7A0',
	skinShade: '#E3AE86',
	line: '#4A3222',
	hijab: '#F3E6C8',
	hijabShade: '#E1CDA2',
	hijabDeep: '#CDB383',
	dress: '#5B8A6F',
	dressShade: '#4A765D',
	dressDeep: '#3E654F',
	gold: '#E2B44C',
	goldDeep: '#B9892A',
	iris: '#7A4A28',
	lip: '#C9776A',
	mouth: '#7A2E2A',
	shoe: '#F1E2C2',
};

export type ArmPose = {
	sh: number; // иық бұрышы (градус). Оң қол: + = сыртқа. Сол қол: - = сыртқа
	el: number; // шынтақ бұрышы
	wr?: number; // білезік бұрышы
	hold?: 'spoon' | 'spoonFood' | null;
	open?: boolean; // алақан ашық (ишара)
};

export type Expr = 'smile' | 'calm' | 'happy' | 'soft' | 'surprised' | 'sleep';

export type SafiyaProps = {
	t: number; // секунд (жыпылықтау, тыныс үшін)
	mouth?: number; // 0..1 ауыз ашылуы
	headTilt?: number; // градус
	headTurn?: number; // -1..1 басты бұру (көз бен беттің ығысуы)
	look?: number; // -1..1 көз қарашығы
	expr?: Expr;
	right?: ArmPose; // кейіпкердің оң қолы (экранның сол жағы)
	left?: ArmPose; // кейіпкердің сол қолы (экранның оң жағы)
	showLegs?: boolean;
	blinkSeed?: number;
	part?: 'all' | 'noArms' | 'armsOnly';
	kid?: boolean; // кішкентай қыз нұсқасы (орамалсыз, өрілген шаш)
};

const UA = 165; // иық→шынтақ
const FA = 150; // шынтақ→білезік

export const Hand: React.FC<{side: 1 | -1; open?: boolean; hold?: ArmPose['hold']}> = ({side, open, hold}) => {
	// side: 1 = кейіпкердің оң қолы (экранда сол жақта). Бас бармақ дененің ортасына қарайды.
	const s = side === 1 ? 1 : -1; // бас бармақ бағыты: оң қолда +x
	return (
		<g>
			{hold ? (
				<g transform={`rotate(${s * -8})`}>
					{/* қасық: сабы алақан арқылы өтеді */}
					<rect x={-5} y={-28} width={10} height={88} rx={5} fill="#C9CED6" stroke={C.line} strokeWidth={3} />
					<ellipse cx={0} cy={72} rx={17} ry={24} fill="#DCE1E8" stroke={C.line} strokeWidth={3} />
					<ellipse cx={-4} cy={66} rx={5} ry={9} fill="#FFFFFF" opacity={0.8} />
					{hold === 'spoonFood' ? <ellipse cx={0} cy={74} rx={12} ry={12} fill="#F2D08A" stroke={C.goldDeep} strokeWidth={2} /> : null}
				</g>
			) : null}
			<path
				d={
					open
						? `M ${-17} -4 C -24 14 -22 36 -12 50 C -4 60 8 60 15 50 C 22 38 22 16 17 -4 Z`
						: `M ${-18} -4 C -24 12 -22 30 -12 40 C -4 48 8 48 15 40 C 22 30 22 12 17 -4 Z`
				}
				fill={C.skin}
				stroke={C.line}
				strokeWidth={3}
			/>
			{/* саусақ сызықтары */}
			{open ? (
				<g stroke={C.skinShade} strokeWidth={2.5} strokeLinecap="round">
					<line x1={-8} y1={36} x2={-8} y2={52} />
					<line x1={0} y1={38} x2={0} y2={55} />
					<line x1={8} y1={36} x2={8} y2={51} />
				</g>
			) : (
				<g stroke={C.skinShade} strokeWidth={2.5} strokeLinecap="round">
					<line x1={-9} y1={30} x2={9} y2={30} />
				</g>
			)}
			{/* бас бармақ */}
			<path
				d={`M ${s * 12} 6 C ${s * 26} 10 ${s * 30} 22 ${s * 24} 30 C ${s * 20} 34 ${s * 14} 28 ${s * 12} 22`}
				fill={C.skin}
				stroke={C.line}
				strokeWidth={3}
				strokeLinejoin="round"
			/>
		</g>
	);
};

const Arm: React.FC<{side: 1 | -1; pose: ArmPose; kid?: boolean}> = ({side, pose, kid}) => {
	const x = side === 1 ? -70 : 70;
	return (
		<g transform={`translate(${x} 30) rotate(${pose.sh})`}>
			<g transform={`translate(0 ${UA}) rotate(${pose.el})`}>
				{kid ? (
					<g>
						{/* жемпір жеңі + тоқыма манжет */}
						<path d={`M -26 -20 L -27 ${FA - 6} L 27 ${FA - 6} L 26 -20 Z`} fill={C.dress} stroke={C.line} strokeWidth={3.5} strokeLinejoin="round" />
						<rect x={-27} y={FA - 30} width={54} height={26} rx={6} fill={C.dressShade} stroke={C.line} strokeWidth={3} />
						{[-16, -8, 0, 8, 16].map((x) => <line key={x} x1={x} x2={x} y1={FA - 26} y2={FA - 8} stroke={C.dressDeep} strokeWidth={2.5} />)}
					</g>
				) : (
					<g>
				{/* білек: кеңейетін жең */}
				<path d={`M -26 -20 L -44 ${FA - 6} L 44 ${FA - 6} L 26 -20 Z`} fill={C.dress} stroke={C.line} strokeWidth={3.5} strokeLinejoin="round" />
				<path d={`M -42 ${FA - 44} L 42 ${FA - 44} L 44 ${FA - 6} L -44 ${FA - 6} Z`} fill={C.dressShade} stroke={C.line} strokeWidth={3} />
				<line x1={-43} y1={FA - 14} x2={43} y2={FA - 14} stroke={C.gold} strokeWidth={6} />
				<g transform={`translate(0 ${FA - 32}) scale(0.42)`}>
					<Motif color={C.gold} />
				</g>
					</g>
				)}
				<g transform={`translate(0 ${FA - 8}) rotate(${pose.wr ?? 0})`}>
					<Hand side={side} open={pose.open} hold={pose.hold} />
				</g>
			</g>
			{/* иық + жоғарғы жең (шынтақты жабады) */}
			<path d={`M -28 -16 C -30 40 -30 110 -27 ${UA + 4} A 27 27 0 0 0 27 ${UA + 4} C 29 110 29 40 26 -16 Z`} fill={C.dress} />
			<path d={`M -28 -16 C -30 40 -30 110 -27 ${UA + 4}`} fill="none" stroke={C.line} strokeWidth={3.5} />
			<path d={`M 26 -16 C 29 40 29 110 27 ${UA + 4}`} fill="none" stroke={C.line} strokeWidth={3.5} />
			<path d={`M ${side === 1 ? -18 : 16} 0 C ${side === 1 ? -20 : 18} 60 ${side === 1 ? -18 : 18} 120 ${side === 1 ? -16 : 16} ${UA}`} stroke={C.dressShade} strokeWidth={9} fill="none" opacity={0.6} />
		</g>
	);
};

// Қазақы ою: қошқар мүйіз мотиві (ортасы 0,0)
export const Motif: React.FC<{color: string; sw?: number}> = ({color, sw = 7}) => (
	<g fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
		<path d="M0 22 L0 -20" />
		<path d="M0 6 C -8 -14 -36 -18 -42 0 C -46 14 -30 22 -22 12 C -17 6 -22 0 -27 3" />
		<path d="M0 6 C 8 -14 36 -18 42 0 C 46 14 30 22 22 12 C 17 6 22 0 27 3" />
		<path d="M0 -20 L -8 -30 L 0 -40 L 8 -30 Z" />
		<path d="M-14 26 C -6 20 6 20 14 26" />
	</g>
);

export const blinkAmount = (t: number, seed: number) => {
	// табиғи жыпылықтау: 2.6–4 с сайын, 0.14 с
	const period = 3.1 + (seed % 7) * 0.13;
	const ph = (t + seed * 0.71) % period;
	if (ph < 0.14) return Math.sin((ph / 0.14) * Math.PI);
	return 0;
};

export const Eye: React.FC<{x: number; blink: number; look: number; expr: Expr; side: 1 | -1}> = ({x, blink, look, expr, side}) => {
	if (expr === 'happy') {
		return (
			<g transform={`translate(${x} -112)`}>
				<path d="M -15 4 C -8 -8 8 -8 15 4" fill="none" stroke={C.line} strokeWidth={4.5} strokeLinecap="round" />
				<path d={`M ${side === 1 ? -15 : 15} 2 L ${side === 1 ? -22 : 22} -2`} stroke={C.line} strokeWidth={3.5} strokeLinecap="round" />
			</g>
		);
	}
	if (expr === 'sleep') {
		return (
			<g transform={`translate(${x} -108)`} fill="none" stroke={C.line} strokeLinecap="round">
				<path d="M -20 -2 C -10 11 10 11 20 -2" strokeWidth={5} />
				<path d={`M ${side === 1 ? -20 : 20} -2 L ${side === 1 ? -28 : 28} 3 M ${side === 1 ? -14 : 14} 4 L ${side === 1 ? -20 : 20} 11`} strokeWidth={3.5} />
			</g>
		);
	}
	const open = Math.max(0.06, 1 - blink);
	const big = expr === 'surprised' ? 1.45 : 1.32;
	return (
		<g transform={`translate(${x} -110)`}>
			<g transform={`scale(${big} ${open * big})`}>
				<path d="M -17 0 C -12 -13 12 -13 17 0 C 12 11 -12 11 -17 0 Z" fill="#FFFFFF" stroke={C.line} strokeWidth={2.5} />
				<circle cx={look * 5} cy={0} r={9} fill={C.iris} />
				<circle cx={look * 5} cy={0} r={4.5} fill="#24140B" />
				<circle cx={look * 5 + 3.5} cy={-4} r={3} fill="#FFFFFF" />
			</g>
			{/* жоғарғы қабақ сызығы мен кірпік */}
			<path
				d={`M -18 ${-1 + blink * 2} C -12 ${-14 + blink * 14} 12 ${-14 + blink * 14} 18 ${-1 + blink * 2}`}
				fill="none"
				stroke={C.line}
				strokeWidth={4.5}
				strokeLinecap="round"
			/>
			<path d={`M ${side === 1 ? -17 : 17} -2 L ${side === 1 ? -25 : 25} -7`} stroke={C.line} strokeWidth={4} strokeLinecap="round" />
		</g>
	);
};

export const Mouth: React.FC<{open: number; expr: Expr}> = ({open, expr}) => {
	const o = Math.min(1, Math.max(0, open));
	if (o < 0.08) {
		if (expr === 'calm') return <path d="M -12 -66 C -5 -63 5 -63 12 -66" fill="none" stroke={C.lip} strokeWidth={4} strokeLinecap="round" />;
		if (expr === 'surprised') return <ellipse cx={0} cy={-64} rx={7} ry={8} fill={C.mouth} stroke={C.line} strokeWidth={2.5} />;
		return (
			<g>
				<path d={`M -17 -68 C -8 ${expr === 'happy' ? -54 : -58} 8 ${expr === 'happy' ? -54 : -58} 17 -68`} fill={expr === 'happy' ? C.mouth : 'none'} stroke={C.lip} strokeWidth={4} strokeLinecap="round" />
			</g>
		);
	}
	const h = 4 + o * 15;
	const w = 13 - o * 2;
	return (
		<g transform="translate(0 -64)">
			<path d={`M ${-w} -2 C ${-w} ${h} ${w} ${h} ${w} -2 C ${w * 0.5} -5 ${-w * 0.5} -5 ${-w} -2 Z`} fill={C.mouth} stroke={C.line} strokeWidth={2.5} strokeLinejoin="round" />
			<path d={`M ${-w * 0.55} ${h * 0.65} C 0 ${h * 0.35} 0 ${h * 0.35} ${w * 0.55} ${h * 0.65}`} fill="#D9817B" opacity={o > 0.3 ? 1 : 0} />
			<path d={`M ${-w + 2} -2.5 L ${w - 2} -2.5`} stroke="#FFFFFF" strokeWidth={3} opacity={o > 0.4 ? 0.9 : 0} />
		</g>
	);
};

export const HAIR = '#4A2C1C';
const HAIR_HI = '#7A4A2E';

export const Head: React.FC<{t: number; mouth: number; tilt: number; turn: number; look: number; expr: Expr; seed: number; kid?: boolean; mad?: number}> = ({t, mouth, tilt, turn, look, expr, seed, kid, mad = 0}) => {
	const blink = Math.max(blinkAmount(t, seed), mad * 0.2);
	const fx = turn * 8; // беттің ығысуы
	const browLift = expr === 'surprised' ? -6 : expr === 'calm' ? 1 : 0;
	return (
		<g transform={`rotate(${tilt} 0 -40) translate(0 ${kid ? 18 : 2}) scale(${kid ? 1.3 : 1.06})`}>
			{kid ? (
				<g>
					{/* қысқа шаш: құлақ тұсында бітеді, мойынды жаппайды */}
					<path d="M 0 -224 C 72 -224 102 -176 100 -128 C 99 -104 92 -90 80 -84 C 60 -78 -60 -78 -80 -84 C -92 -90 -99 -104 -100 -128 C -102 -176 -72 -224 0 -224 Z" fill={HAIR} stroke={C.line} strokeWidth={3.5} />
				</g>
			) : null}
			{!kid ? <g>
			{/* хиджаб: басты жұқа әрі дөңгелек орап тұрады */}
			<path d="M 0 -214 C 56 -214 90 -178 90 -124 C 90 -84 84 -54 72 -30 C 64 -14 50 -4 40 2 L -40 2 C -56 -2 -70 -12 -76 -26 C -86 -50 -90 -84 -90 -124 C -90 -178 -56 -214 0 -214 Z" fill={C.hijab} stroke={C.line} strokeWidth={3.5} />
			<path d="M -80 -150 C -86 -110 -84 -70 -70 -40" fill="none" stroke={C.hijabShade} strokeWidth={4} strokeLinecap="round" />
			<path d="M 80 -150 C 86 -110 84 -70 70 -40" fill="none" stroke={C.hijabShade} strokeWidth={4} strokeLinecap="round" />
			</g> : null}
			{/* бет */}
			<g transform={`translate(${fx} 0)`}>
				<path d={kid ? 'M -70 -128 C -72 -192 72 -192 70 -128 C 70 -82 46 -46 0 -42 C -46 -46 -70 -82 -70 -128 Z' : 'M -66 -128 C -68 -188 68 -188 66 -128 C 66 -86 44 -46 0 -40 C -44 -46 -66 -86 -66 -128 Z'} fill={C.skin} stroke={C.line} strokeWidth={3.5} />
				{kid ? <g><ellipse cx={-72} cy={-112} rx={10} ry={16} fill={C.skin} stroke={C.line} strokeWidth={3} /><ellipse cx={72} cy={-112} rx={10} ry={16} fill={C.skin} stroke={C.line} strokeWidth={3} /></g> : null}
				{/* бет ұшы, ұяң қызару */}
				<ellipse cx={-42} cy={-84} rx={kid ? 16 : 13} ry={kid ? 9 : 7} fill="#EFA48B" opacity={kid ? 0.6 : 0.45} />
				<ellipse cx={42} cy={-84} rx={kid ? 16 : 13} ry={kid ? 9 : 7} fill="#EFA48B" opacity={kid ? 0.6 : 0.45} />
				{mad > 0 ? <path d="M -70 -128 C -70 -82 -46 -46 0 -42 C 46 -46 70 -82 70 -128 C 40 -100 -40 -100 -70 -128 Z" fill="#E2483A" opacity={mad * 0.34} /> : null}
				{/* қас */}
				<path d={`M -46 ${-140 + browLift - mad * 5} C -36 ${-148 + browLift - mad * 1} -22 ${-148 + browLift + mad * 8} -12 ${-142 + browLift + mad * 15}`} fill="none" stroke="#5B3A24" strokeWidth={5} strokeLinecap="round" />
				<path d={`M 46 ${-140 + browLift - mad * 5} C 36 ${-148 + browLift - mad * 1} 22 ${-148 + browLift + mad * 8} 12 ${-142 + browLift + mad * 15}`} fill="none" stroke="#5B3A24" strokeWidth={5} strokeLinecap="round" />
				<Eye x={-29} blink={blink} look={look} expr={expr} side={1} />
				<Eye x={29} blink={blink} look={look} expr={expr} side={-1} />
				{/* мұрын */}
				<path d="M -3 -96 C -6 -88 -2 -84 5 -86" fill="none" stroke={C.skinShade} strokeWidth={3.5} strokeLinecap="round" />
				{mad > 0.5 && mouth < 0.08 ? <path d="M -15 -58 C -7 -68 7 -68 15 -58" fill="none" stroke={C.lip} strokeWidth={4.5} strokeLinecap="round" /> : <Mouth open={mouth} expr={expr} />}
			</g>
			{kid ? (
				<g>
					{/* кекіл (маңдайдағы шаш) */}
					<path d="M -74 -118 C -84 -204 84 -204 74 -118 C 66 -146 50 -160 34 -150 C 24 -170 -4 -174 -16 -156 C -34 -170 -62 -158 -74 -118 Z" fill={HAIR} stroke={C.line} strokeWidth={3.5} strokeLinejoin="round" />
					<path d="M -40 -196 C -10 -206 24 -204 50 -192" fill="none" stroke={HAIR_HI} strokeWidth={6} strokeLinecap="round" />
				</g>
			) : (
				<g>
			{/* маңдай: орамал шашты жабады (тек төменгі жиегі сызылады) */}
				<path d="M -68 -126 C -70 -200 70 -200 68 -126 C 58 -158 30 -174 0 -174 C -30 -174 -58 -158 -68 -126 Z" fill={C.hijab} />
				<path d="M -68 -126 C -58 -158 -30 -174 0 -174 C 30 -174 58 -158 68 -126" fill="none" stroke={C.line} strokeWidth={3.5} strokeLinecap="round" />
				<path d="M -46 -186 C -20 -196 20 -196 46 -186" fill="none" stroke={C.hijabShade} strokeWidth={4} strokeLinecap="round" />
				{/* иек астындағы жұмсақ қатпар */}
				<path d="M -50 -30 C -24 -16 24 -16 50 -30" fill="none" stroke={C.hijabShade} strokeWidth={4} strokeLinecap="round" />
				</g>
			)}
		</g>
	);
};

export const Safiya: React.FC<SafiyaProps> = ({
	t,
	mouth = 0,
	headTilt = 0,
	headTurn = 0,
	look = 0,
	expr = 'smile',
	right = {sh: 8, el: -4},
	left = {sh: -8, el: 4},
	showLegs = true,
	blinkSeed = 3,
	part = 'all',
	kid = false,
}) => {
	const breath = Math.sin(t * 2.1) * 0.008; // тыныс алу
	return (
		<g>
			{kid && part !== 'armsOnly' ? <rect x={-22} y={-70} width={44} height={90} rx={12} fill={C.skin} stroke={C.line} strokeWidth={3.5} /> : null}
			{/* дене (көйлек) */}
			{kid && part !== 'armsOnly' ? (
				<g transform={`translate(0 ${-breath * 200}) scale(${1 + breath * 0.6} ${1 + breath})`}>
					{/* шалбар */}
					{[-1, 1].map((sd) => (
						<g key={sd}>
							<path d={`M ${sd * 70} 214 L ${sd * 64} 430 L ${sd * 8} 430 L ${sd * 4} 226 Z`} fill="#3F5873" stroke={C.line} strokeWidth={3.5} strokeLinejoin="round" />
							<path d={`M ${sd * 52} 250 L ${sd * 48} 422`} stroke="#33475E" strokeWidth={6} />
							<rect x={sd > 0 ? 6 : -66} y={410} width={60} height={20} rx={4} fill="#33475E" stroke={C.line} strokeWidth={3} />
							{/* ақ кроссовка */}
							<path d={`M ${sd * 2} 432 C ${sd * 2} 454 ${sd * 30} 462 ${sd * 74} 456 C ${sd * 80} 448 ${sd * 72} 432 ${sd * 60} 430 Z`} fill="#FFFFFF" stroke={C.line} strokeWidth={3.5} strokeLinejoin="round" />
							<path d={`M ${sd * 4} 450 L ${sd * 74} 450`} stroke={C.gold} strokeWidth={4} />
						</g>
					))}
					{/* жемпір */}
					<path d="M -64 8 C -72 80 -78 160 -80 236 L 80 236 C 78 160 72 80 64 8 C 30 -2 -30 -2 -64 8 Z" fill={C.dress} stroke={C.line} strokeWidth={4} strokeLinejoin="round" />
					<path d="M -50 40 C -60 110 -64 170 -64 214 L -40 214 C -40 160 -36 100 -30 50 Z" fill={C.dressShade} opacity={0.5} />
					{/* кеудедегі алтын ою жолағы */}
					<rect x={-70} y={86} width={140} height={44} fill={C.dressDeep} />
					<line x1={-70} x2={70} y1={86} y2={86} stroke={C.gold} strokeWidth={5} />
					<line x1={-71} x2={71} y1={130} y2={130} stroke={C.gold} strokeWidth={5} />
					{[-44, 0, 44].map((x) => (
						<g key={x} transform={`translate(${x} 110) scale(0.4)`}><Motif color={C.gold} sw={9} /></g>
					))}
					{/* етек манжеті */}
					<rect x={-81} y={212} width={162} height={28} rx={8} fill={C.dressShade} stroke={C.line} strokeWidth={3.5} />
					{Array.from({length: 13}).map((_, i) => <line key={i} x1={-66 + i * 11} x2={-66 + i * 11} y1={217} y2={235} stroke={C.dressDeep} strokeWidth={2.5} />)}
					{/* жаға */}
					<path d="M -34 4 C -26 26 26 26 34 4" fill="none" stroke={C.dressShade} strokeWidth={12} strokeLinecap="round" />
				</g>
			) : null}
			{!kid && part !== 'armsOnly' ? <g transform={`translate(0 ${-breath * 300}) scale(${1 + breath * 0.6} ${1 + breath})`}>
				{showLegs ? (
					<g>
						<ellipse cx={-48} cy={790} rx={38} ry={18} fill={C.shoe} stroke={C.line} strokeWidth={3.5} />
						<ellipse cx={48} cy={790} rx={38} ry={18} fill={C.shoe} stroke={C.line} strokeWidth={3.5} />
					</g>
				) : null}
				<path d="M -78 18 C -110 200 -175 520 -200 780 L 200 780 C 175 520 110 200 78 18 C 40 4 -40 4 -78 18 Z" fill={C.dress} stroke={C.line} strokeWidth={4} strokeLinejoin="round" />
				<path d="M -60 120 C -100 330 -150 560 -160 778 L -100 778 C -90 560 -70 330 -50 150 Z" fill={C.dressShade} opacity={0.55} />
				<path d="M 40 260 C 60 450 90 620 110 778 L 150 778 C 130 600 90 420 50 250 Z" fill={C.dressShade} opacity={0.45} />
				{/* етек: алтын ою жолағы */}
				<path d="M -193 735 L 193 735" stroke={C.gold} strokeWidth={5} />
				<path d="M -199 765 L 199 765" stroke={C.gold} strokeWidth={6} />
				{[-130, -45, 45, 130].map((x) => (
					<g key={x} transform={`translate(${x} 700) scale(0.62)`}>
						<Motif color={C.gold} sw={8} />
					</g>
				))}
			</g> : null}
			{/* қолдар */}
			{kid && part !== 'armsOnly' ? (
				<g>
					{/* екі өрім: құлақтың артынан шығып, мойынды жаппай иықтың сыртымен түседі */}
					{[-1, 1].map((sd) => (
						<g key={sd} transform={`rotate(${Math.sin(t * 1.6 + sd) * 2} ${sd * 92} -80)`}>
							{[0, 1, 2, 3, 4, 5].map((i) => (
								<ellipse key={i} cx={sd * (94 + i * 1.5)} cy={-74 + i * 28} rx={17 - i} ry={17} fill={HAIR} stroke={C.line} strokeWidth={3} />
							))}
							<rect x={sd * 102 - 12} y={80} width={24} height={11} rx={5} fill={C.gold} stroke={C.line} strokeWidth={2.5} />
							<path d={`M ${sd * 102 - 10} 91 L ${sd * 102} 114 L ${sd * 102 + 10} 91 Z`} fill={HAIR} stroke={C.line} strokeWidth={3} strokeLinejoin="round" />
						</g>
					))}
				</g>
			) : null}
			<g transform={kid ? 'scale(0.8)' : undefined}>
				{part !== 'noArms' ? <Arm side={1} pose={right} kid={kid} /> : null}
				{part !== 'noArms' ? <Arm side={-1} pose={left} kid={kid} /> : null}
			</g>
			{!kid ? (
				<g>
					{/* хиджабтың сол жақ иыққа түсетін қысқа бөлігі (экранда сол жақ) */}
					<path d="M -96 -36 C -116 0 -116 40 -98 64 C -74 72 -44 56 -14 30 L -20 -10 Z" fill={C.hijab} stroke={C.line} strokeWidth={3.5} strokeLinejoin="round" />
					<path d="M -100 0 C -98 26 -90 44 -76 54" fill="none" stroke={C.hijabShade} strokeWidth={4} strokeLinecap="round" />
				</g>
			) : null}
			{part !== 'armsOnly' ? <Head t={t} mouth={mouth} tilt={headTilt} turn={headTurn} look={look} expr={expr} seed={blinkSeed} kid={kid} /> : null}
			{/* иек астынан орап, оң иықтан белге дейін түсетін ұзын ұшы (бастың алдында) */}
			{part !== 'armsOnly' && !kid ? (
				<g transform="translate(0 -6) scale(0.88)">
					<path d="M -104 -72 C -70 -40 -30 -30 0 -34 C 40 -38 80 -62 102 -62 C 150 -44 172 30 166 110 C 162 165 138 196 108 208 C 94 214 86 204 84 196 C 78 155 58 118 28 86 C 0 62 -50 36 -96 20 C -112 0 -116 -40 -104 -72 Z" fill={C.hijab} stroke={C.line} strokeWidth={3.5} strokeLinejoin="round" />
					<path d="M -80 -30 C -40 -10 20 -10 80 -36" fill="none" stroke={C.hijabShade} strokeWidth={5} strokeLinecap="round" />
					<path d="M -60 8 C -10 26 50 10 110 -20" fill="none" stroke={C.hijabShade} strokeWidth={4} strokeLinecap="round" />
					<path d="M 60 20 C 104 56 124 110 120 172" fill="none" stroke={C.hijabShade} strokeWidth={5} strokeLinecap="round" />
					<path d="M 122 -20 C 148 16 156 70 152 130" fill="none" stroke={C.hijabShade} strokeWidth={4} strokeLinecap="round" />
					<path d="M -30 44 C 10 62 40 86 58 126" fill="none" stroke={C.hijabDeep} strokeWidth={3} strokeLinecap="round" opacity={0.6} />
				</g>
			) : null}
		</g>
	);
};
