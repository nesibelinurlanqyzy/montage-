import React from 'react';
import {C, Eye, HAIR, Hand, Head, Motif, Mouth, blinkAmount, Expr} from '../Safiya';
import {clamp01, easeIO, lerp} from '../lib';

// Әмбебап кейіпкер ригі: қол мен аяқ инверсті кинематикамен (IK) қозғалады.
// Координат басы — мойын түбі, орналасуы — табан тиетін жер (gy) бойынша.
export type P2 = {x: number; y: number};
const LINE = C.line;
const HIP = 225;
const SOLE = 30;
const UA = 128;
const FA = 118;

export type Look = {
	id: string;
	safiya?: boolean;
	skin: string;
	hair: string;
	style: 'braids' | 'bob' | 'pony' | 'pigtails' | 'long' | 'scarf' | 'kimeshek' | 'taqiya';
	scarf?: string;
	scarfShade?: string;
	top: string;
	topShade: string;
	topDeep: string;
	pants: string;
	pantsShade: string;
	dress?: boolean;
	ornament?: boolean;
	shoe: string;
	leg: number;
	head: number;
	old?: boolean;
	pin?: string;
	pajama?: boolean; // ұйқы киімі: крем ою, манжетінде ою, етегі тегіс
	sock?: boolean;
	plain?: boolean; // тегіс жемпір: қабырғасыз етек пен манжет
	orn?: string; // ою түсі
	vest?: string; // жилет (әкесі)
};

const base = {skin: C.skin, shoe: '#FBF1D8'};
export const LOOKS: Record<string, Look> = {
	// Сафияның жаңа киімі: пайдаланушы суреті бойынша
	safiya: {...base, id: 'safiya', safiya: true, hair: HAIR, style: 'braids', top: '#7B2C35', topShade: '#64222B', topDeep: '#4C151D', pants: '#2A3049', pantsShade: '#1F2438', ornament: true, leg: 104, head: 1.3},
	// Сафияның ұйқы киімі (пайдаланушы суреті): ашық күлгін пижама, крем түсті ою
	pajama: {...base, id: 'pajama', safiya: true, hair: HAIR, style: 'braids', top: '#C5A0D6', topShade: '#B48DC7', topDeep: '#C5A0D6', pants: '#C5A0D6', pantsShade: '#B48DC7', ornament: true, pajama: true, leg: 104, head: 1.3},
	// Сафияның көгілдір киімі (safiya_reference_blue.png)
	blue: {...base, id: 'blue', safiya: true, hair: HAIR, style: 'braids', top: '#9FCDF3', topShade: '#86B9E4', topDeep: '#9FCDF3', pants: '#FFF4DC', pantsShade: '#E8D9B6', shoe: '#FFFFFF', ornament: true, plain: true, orn: '#FFD43F', leg: 104, head: 1.3},
	// Сафияның ата-анасы
	ana: {...base, id: 'ana', hair: '#33221A', style: 'scarf', scarf: '#FFF1D6', scarfShade: '#DDBE8C', top: '#4F8F87', topShade: '#417A73', topDeep: '#2C5C57', pants: '#4F8F87', pantsShade: '#417A73', dress: true, ornament: true, shoe: '#7A4A33', leg: 128, head: 1.12},
	ake: {...base, id: 'ake', skin: '#EDBE98', hair: '#2B211C', style: 'taqiya', scarf: '#2F4A6B', top: '#FFF6E4', topShade: '#E8DABD', topDeep: '#CDBB97', pants: '#4A4038', pantsShade: '#3A322B', plain: true, vest: '#8A6238', shoe: '#5B3B2A', leg: 122, head: 1.12},
	aru: {...base, id: 'aru', hair: '#2E1E17', style: 'bob', top: '#7FB7D6', topShade: '#659FC0', topDeep: '#4C84A5', pants: '#5E6B8C', pantsShade: '#4B5674', leg: 100, head: 1.26, pin: '#F2A1B3'},
	dana: {...base, id: 'dana', hair: '#5A3420', style: 'pony', top: '#F0B95A', topShade: '#DBA142', topDeep: '#B97F27', pants: '#4F7D78', pantsShade: '#3F6661', leg: 102, head: 1.26, pin: '#E0605A'},
	apa: {...base, id: 'apa', skin: '#EBBE98', hair: '#D9D5CF', style: 'kimeshek', scarf: '#FFFDF6', scarfShade: '#DDD6C6', top: '#2F6F73', topShade: '#265B5F', topDeep: '#1B474A', pants: '#2F6F73', pantsShade: '#265B5F', dress: true, ornament: true, shoe: '#5B3B2A', leg: 108, head: 1.12, old: true},
	woman: {...base, id: 'woman', hair: '#33221A', style: 'scarf', scarf: '#D9A7B0', scarfShade: '#BD8791', top: '#CDB28C', topShade: '#B89B73', topDeep: '#94784F', pants: '#CDB28C', pantsShade: '#B89B73', dress: true, shoe: '#6B4A38', leg: 134, head: 1.1},
	mother: {...base, id: 'mother', hair: '#33221A', style: 'scarf', scarf: '#8FB9A3', scarfShade: '#739C87', top: '#6D7FB3', topShade: '#596A9B', topDeep: '#46557F', pants: '#6D7FB3', pantsShade: '#596A9B', dress: true, shoe: '#F1E2C2', leg: 134, head: 1.1},
	ayla: {...base, id: 'ayla', hair: '#3A251B', style: 'pigtails', top: '#5F9C8A', topShade: '#4C8473', topDeep: '#396A5B', pants: '#4A5570', pantsShade: '#3B445B', leg: 102, head: 1.26, pin: '#F0B95A'},
	mira: {...base, id: 'mira', hair: '#6B3F26', style: 'long', top: '#B58AC6', topShade: '#9C71AE', topDeep: '#7E5591', pants: '#5B6785', pantsShade: '#4A5570', leg: 102, head: 1.26, pin: '#FFFFFF'},
};

const ik = (a: P2, target: P2, l1: number, l2: number, bend: number): {k: P2; e: P2} => {
	let dx = target.x - a.x;
	let dy = target.y - a.y;
	let d = Math.hypot(dx, dy) || 0.001;
	const max = (l1 + l2) * 0.998;
	if (d > max) {
		dx *= max / d;
		dy *= max / d;
		d = max;
	}
	const m = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
	const h = Math.sqrt(Math.max(0, l1 * l1 - m * m));
	return {
		k: {x: a.x + (dx * m) / d + (bend * -dy * h) / d, y: a.y + (dy * m) / d + (bend * dx * h) / d},
		e: {x: a.x + dx, y: a.y + dy},
	};
};
const angDown = (a: P2, b: P2) => (Math.atan2(-(b.x - a.x), b.y - a.y) * 180) / Math.PI;

const Limb: React.FC<{a: P2; k: P2; e: P2; w: number; fill: string; shade: string; cap?: 'butt' | 'round'}> = ({a, k, e, w, fill, shade, cap = 'round'}) => {
	const d = `M ${a.x} ${a.y} L ${k.x} ${k.y} L ${e.x} ${e.y}`;
	return (
		<g fill="none" strokeLinejoin="round">
			<path d={d} stroke={LINE} strokeWidth={w + 7} />
			<path d={d} stroke={fill} strokeWidth={w} strokeLinecap={cap} />
			<path d={d} stroke={shade} strokeWidth={w * 0.16} opacity={0.55} transform={`translate(${-w * 0.3} 0)`} />
		</g>
	);
};

const Ribs: React.FC<{w: number; h: number; fill: string; line: string; n: number}> = ({w, h, fill, line, n}) => (
	<g>
		<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={5} fill={fill} stroke={LINE} strokeWidth={3.5} />
		{Array.from({length: n}).map((_, i) => {
			const x = -w / 2 + ((i + 1) * w) / (n + 1);
			return <line key={i} x1={x} x2={x} y1={-h / 2 + 4} y2={h / 2 - 4} stroke={line} strokeWidth={2.4} />;
		})}
	</g>
);

const CREAM = '#FFF3CF';
const Curl: React.FC<{c: string; w: number}> = ({c, w}) => <path d="M 14 -4 C 10 -12 -2 -10 0 0 C 2 10 -10 12 -14 4 M 14 -4 C 16 4 8 8 5 2 M -14 4 C -16 -4 -8 -8 -5 -2" fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" />;
// Пижама манжеті: екі крем жолақ арасында ою
const PjCuff: React.FC<{who: Look; w?: number}> = ({who, w = 58}) => (
	<g>
		<rect x={-w / 2} y={-32} width={w} height={48} rx={7} fill={who.top} stroke={LINE} strokeWidth={3.5} />
		<path d={`M ${-w / 2 + 3} -25 H ${w / 2 - 3} M ${-w / 2 + 3} 4 H ${w / 2 - 3}`} stroke={CREAM} strokeWidth={3} />
		{[-13, 13].map((x) => <g key={x} transform={`translate(${x} -10.5) scale(0.74)`}><Curl c={CREAM} w={4.6} /></g>)}
	</g>
);

const Shoe: React.FC<{dir: number; rot: number; fill: string; sock?: boolean}> = ({dir, rot, fill, sock}) => sock ? (
	<g transform={`rotate(${rot}) scale(${Math.abs(dir) < 0.25 ? 0.25 * (dir < 0 ? -1 : 1) : dir} 1)`}><path d="M -24 -12 C -30 8 -30 26 -14 28 L 40 28 C 56 22 46 6 24 2 L 20 -14 Z" fill={fill} stroke={LINE} strokeWidth={3.5} strokeLinejoin="round" /><path d="M -24 -2 L 20 -4" stroke="#D9C9A6" strokeWidth={3} /></g>
) : (
	<g transform={`rotate(${rot}) scale(${Math.abs(dir) < 0.25 ? 0.25 * (dir < 0 ? -1 : 1) : dir} 1)`}>
		<path d="M -26 -8 C -30 8 -30 20 -28 28 L 52 28 C 58 14 46 4 28 0 L 22 -10 Z" fill={fill} stroke={LINE} strokeWidth={3.5} strokeLinejoin="round" />
		<path d="M -29 18 L 54 18" stroke={LINE} strokeWidth={2.5} />
		<path d="M 10 2 L 20 -6 M 18 6 L 29 0" stroke={LINE} strokeWidth={2.5} strokeLinecap="round" />
	</g>
);

export type PersonProps = {
	who: Look;
	x: number;
	gy: number;
	s?: number;
	t: number;
	dist?: number; // жүрген жолы (px, экран) — табан сырғымауы үшін қадам осыдан есептеледі
	stride?: number; // 0 тұр, 1 жүріп келеді
	dir?: 1 | -1;
	sit?: number;
	crouch?: number;
	lean?: number;
	hop?: number;
	rh?: P2; // экрандағы сол жақ қол (кейіпкердің оң қолы)
	lh?: P2;
	rBend?: number;
	lBend?: number;
	rOpen?: boolean;
	lOpen?: boolean;
	rHold?: React.ReactNode;
	lHold?: React.ReactNode;
	mouth?: number;
	mood?: number; // -1 мұңды … 1 қуанышты
	laugh?: boolean;
	headTilt?: number;
	headTurn?: number;
	look?: number;
	expr?: Expr;
	seed?: number;
	mad?: number; // ашу 0..1 (Сафия)
	armsFront?: boolean; // қолдар бастың алдында (бетті сипау)
	rolled?: number; // жең түрулі: білек ашық
	noShadow?: boolean;
	over?: React.ReactNode; // қолдың үстінен
	front?: React.ReactNode; // дене мен қолдың арасындағы зат
};

const STEP = 50;
const ankleDist = (who: Look, sit: number, crouch: number) => lerp(who.leg * 2 * 0.985 - crouch * who.leg * 0.85, 40 + who.leg, sit);
export const neckY = (who: Look, gy: number, s = 1, sit = 0, crouch = 0) => gy - s * (HIP + ankleDist(who, sit, crouch) + SOLE);
export const REST_RH: P2 = {x: -92, y: 275};
export const REST_LH: P2 = {x: 92, y: 275};
export const mix2 = (a: P2, b: P2, k: number): P2 => ({x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k)});

const foot = (phase: number, stride: number) => {
	const p = ((phase % 1) + 1) % 1;
	if (p < 0.5) return {x: STEP * (1 - 4 * p) * stride, lift: 0, rot: 0};
	const q = (p - 0.5) * 2;
	return {x: (-STEP + 2 * STEP * easeIO(q)) * stride, lift: Math.sin(Math.PI * q) * 30 * stride, rot: Math.sin(Math.PI * 2 * q) * 16 * stride};
};

export const Braids: React.FC<{t: number; swing: number}> = ({t, swing}) => (
	<g>
		{[-1, 1].map((sd) => (
			<g key={sd} transform={`rotate(${Math.sin(t * 1.6 + sd) * 2 + swing} ${sd * 92} -80)`}>
				{[0, 1, 2, 3, 4, 5].map((i) => (
					<ellipse key={i} cx={sd * (94 + i * 1.5)} cy={-74 + i * 28} rx={17 - i} ry={17} fill={HAIR} stroke={LINE} strokeWidth={3} />
				))}
				<rect x={sd * 102 - 12} y={80} width={24} height={11} rx={5} fill="#F0B93A" stroke={LINE} strokeWidth={2.5} />
				<path d={`M ${sd * 102 - 10} 91 L ${sd * 102} 114 L ${sd * 102 + 10} 91 Z`} fill={HAIR} stroke={LINE} strokeWidth={3} strokeLinejoin="round" />
			</g>
		))}
	</g>
);

// Қосымша кейіпкерлердің басы (Сафияның беті — өзгермеген түпнұсқа Head)
const NpcHead: React.FC<{who: Look; t: number; mouth: number; mood: number; laugh: boolean; tilt: number; turn: number; look: number; seed: number; swing: number}> = ({who, t, mouth, mood, laugh, tilt, turn, look, seed, swing}) => {
	const blink = blinkAmount(t, seed);
	const sad = clamp01(-mood);
	const fx = turn * 8;
	const H = who.hair;
	const scarfed = who.style === 'scarf' || who.style === 'kimeshek';
	const depth = lerp(-9, 11, (mood + 1) / 2);
	const browC = who.old ? '#A39A90' : '#4A3020';
	return (
		<g transform={`rotate(${tilt} 0 -40) translate(0 ${who.head > 1.2 ? 18 : 6}) scale(${who.head})`}>
			{who.style === 'bob' ? <path d="M 0 -218 C 74 -218 100 -170 98 -120 C 97 -80 96 -50 84 -28 C 60 -18 40 -30 0 -30 C -40 -30 -60 -18 -84 -28 C -96 -50 -97 -80 -98 -120 C -100 -170 -74 -218 0 -218 Z" fill={H} stroke={LINE} strokeWidth={3.5} /> : null}
			{who.style === 'pony' || who.style === 'pigtails' ? (
				<g>
					{(who.style === 'pony' ? [1] : [-1, 1]).map((sd) => (
						<g key={sd} transform={`rotate(${Math.sin(t * 1.9 + sd) * 4 + swing * 1.5} ${sd * 86} -160)`}>
							<path d={`M ${sd * 84} -172 C ${sd * 150} -190 ${sd * 156} -110 ${sd * 122} -58 C ${sd * 112} -84 ${sd * 92} -110 ${sd * 84} -138 Z`} fill={H} stroke={LINE} strokeWidth={3.5} strokeLinejoin="round" />
							<ellipse cx={sd * 88} cy={-158} rx={10} ry={17} fill={who.pin} stroke={LINE} strokeWidth={3} />
						</g>
					))}
					<path d="M 0 -218 C 70 -218 98 -174 96 -128 C 95 -104 88 -90 76 -84 C 56 -78 -56 -78 -76 -84 C -88 -90 -95 -104 -96 -128 C -98 -174 -70 -218 0 -218 Z" fill={H} stroke={LINE} strokeWidth={3.5} />
				</g>
			) : null}
			{who.style === 'taqiya' ? <path d="M -74 -104 C -84 -190 84 -190 74 -104 L 62 -96 H -62 Z" fill={H} stroke={LINE} strokeWidth={3.5} strokeLinejoin="round" /> : null}
			{scarfed ? <path d="M 0 -214 C 58 -214 92 -178 92 -124 C 92 -80 86 -40 64 -6 L -64 -6 C -86 -40 -92 -80 -92 -124 C -92 -178 -58 -214 0 -214 Z" fill={who.scarf} stroke={LINE} strokeWidth={3.5} /> : null}
			{who.style === 'long' ? <path d="M 0 -218 C 74 -218 100 -170 98 -120 L 96 -40 L -96 -40 L -98 -120 C -100 -170 -74 -218 0 -218 Z" fill={H} stroke={LINE} strokeWidth={3.5} /> : null}
			<g transform={`translate(${fx} 0)`}>
				<path d="M -68 -126 C -70 -190 70 -190 68 -126 C 68 -82 45 -46 0 -42 C -45 -46 -68 -82 -68 -126 Z" fill={who.skin} stroke={LINE} strokeWidth={3.5} />
				{!scarfed && who.style !== 'long' && who.style !== 'bob' ? [-1, 1].map((sd) => <ellipse key={sd} cx={sd * 71} cy={-112} rx={9} ry={15} fill={who.skin} stroke={LINE} strokeWidth={3} />) : null}
				{[-1, 1].map((sd) => (
					<g key={sd}>
						<ellipse cx={sd * 42} cy={-84} rx={14} ry={8} fill="#EFA48B" opacity={0.35 + 0.3 * clamp01(mood)} />
						<path d={`M ${sd * 46} ${-140 + sad * 5} C ${sd * 36} ${-148 + sad * 1} ${sd * 22} ${-148 - sad * 5} ${sd * 12} ${-141 - sad * 11}`} fill="none" stroke={browC} strokeWidth={5} strokeLinecap="round" />
						<Eye x={sd * 29} blink={Math.max(blink, sad * 0.28)} look={look} expr={laugh ? 'happy' : 'smile'} side={(sd * -1) as 1 | -1} />
						{who.old ? <g stroke={C.skinShade} strokeWidth={3} fill="none" strokeLinecap="round"><path d={`M ${sd * 24} -84 C ${sd * 34} -78 ${sd * 42} -82 ${sd * 46} -88`} /><path d={`M ${sd * 20} -76 C ${sd * 28} -70 ${sd * 29} -62 ${sd * 26} -56`} /><path d={`M ${sd * 6} -158 L ${sd * 28} -160`} /></g> : null}
					</g>
				))}
				<path d="M -3 -96 C -6 -88 -2 -84 5 -86" fill="none" stroke={C.skinShade} strokeWidth={3.5} strokeLinecap="round" />
				{who.style === 'taqiya' ? <path d="M -62 -112 C -62 -76 -40 -40 0 -36 C 40 -40 62 -76 62 -112 C 56 -84 40 -76 26 -76 C 12 -82 -12 -82 -26 -76 C -40 -76 -56 -84 -62 -112 Z" fill={H} opacity={0.2} /> : null}
				{mouth > 0.08 ? <Mouth open={mouth} expr="smile" /> : laugh ? (
					<path d="M -18 -70 C -14 -46 14 -46 18 -70 C 8 -66 -8 -66 -18 -70 Z" fill={C.mouth} stroke={LINE} strokeWidth={3} strokeLinejoin="round" />
				) : (
					<path d={`M -16 ${-64 - depth * 0.4} C -7 ${-64 + depth * 0.7} 7 ${-64 + depth * 0.7} 16 ${-64 - depth * 0.4}`} fill="none" stroke={C.lip} strokeWidth={4.5} strokeLinecap="round" />
				)}
				{who.style === 'taqiya' ? <path d="M 0 -78 C -8 -84 -22 -82 -32 -70 C -22 -72 -8 -70 0 -73 C 8 -70 22 -72 32 -70 C 22 -82 8 -84 0 -78 Z" fill={H} stroke={H} strokeWidth={3} strokeLinejoin="round" /> : null}
			</g>
			{who.style === 'taqiya' ? (
				<g>
					<path d="M -76 -142 C -80 -222 80 -222 76 -142 C 40 -162 -40 -162 -76 -142 Z" fill={who.scarf} stroke={LINE} strokeWidth={3.5} strokeLinejoin="round" />
					<path d="M -75 -156 C -40 -177 40 -177 75 -156" fill="none" stroke={C.gold} strokeWidth={5} />
					<g transform="translate(0 -184) scale(0.42)"><Motif color={C.gold} sw={9} /></g>
					{[-1, 1].map((sd) => <g key={sd} transform={`translate(${sd * 42} -177) rotate(${sd * 16}) scale(0.3)`}><Motif color={C.gold} sw={10} /></g>)}
				</g>
			) : null}
			{who.style === 'bob' ? (
				<g>
					<path d="M -76 -108 C -88 -206 88 -206 76 -108 C 70 -134 62 -146 56 -152 C 20 -146 -20 -146 -56 -152 C -64 -144 -70 -132 -76 -108 Z" fill={H} stroke={LINE} strokeWidth={3.5} strokeLinejoin="round" />
					<g transform="translate(62 -160) rotate(20)"><path d="M 0 0 L -18 -11 L -18 11 Z M 0 0 L 18 -11 L 18 11 Z" fill={who.pin} stroke={LINE} strokeWidth={3} strokeLinejoin="round" /></g>
				</g>
			) : null}
			{who.style === 'pony' || who.style === 'pigtails' ? <path d="M -72 -118 C -84 -204 84 -204 72 -118 C 62 -150 30 -166 -8 -168 C -34 -160 -60 -146 -72 -118 Z" fill={H} stroke={LINE} strokeWidth={3.5} strokeLinejoin="round" /> : null}
			{who.style === 'long' ? (
				<g>
					<path d="M -74 -96 C -92 -206 92 -206 74 -96 C 66 -134 40 -160 0 -170 C -40 -160 -66 -134 -74 -96 Z" fill={H} stroke={LINE} strokeWidth={3.5} strokeLinejoin="round" />
					<path d="M -82 -164 C -50 -206 50 -206 82 -164" fill="none" stroke={LINE} strokeWidth={17} /><path d="M -82 -164 C -50 -206 50 -206 82 -164" fill="none" stroke={who.pin} strokeWidth={11} />
				</g>
			) : null}
			{scarfed ? (
				<g>
					<path d="M -70 -124 C -72 -200 72 -200 70 -124 C 60 -156 32 -170 0 -170 C -32 -170 -60 -156 -70 -124 Z" fill={who.scarf} />
					<path d="M -70 -124 C -60 -156 -32 -170 0 -170 C 32 -170 60 -156 70 -124" fill="none" stroke={LINE} strokeWidth={3.5} strokeLinecap="round" />
					<path d="M -48 -188 C -20 -198 20 -198 48 -188" fill="none" stroke={who.scarfShade} strokeWidth={4} strokeLinecap="round" />
				</g>
			) : null}
			{who.style === 'kimeshek' ? (
				<g>
					<path d="M -86 -150 C -76 -232 76 -232 86 -150 C 50 -184 -50 -184 -86 -150 Z" fill={who.scarf} stroke={LINE} strokeWidth={3.5} strokeLinejoin="round" />
					<path d="M -74 -168 C -40 -192 40 -192 74 -168" fill="none" stroke={C.gold} strokeWidth={6} />
					<path d="M -60 -190 C -20 -210 30 -208 62 -186" fill="none" stroke={who.scarfShade} strokeWidth={4} />
				</g>
			) : null}
		</g>
	);
};

export const Person: React.FC<PersonProps> = ({
	who, x, gy, s = 1, t, dist = 0, stride = 0, dir = 1, sit = 0, crouch = 0, lean = 0, hop = 0,
	rh = REST_RH, lh = REST_LH, rBend = 1, lBend = -1, rOpen, lOpen, rHold, lHold,
	mouth = 0, mood = 0.6, laugh = false, headTilt = 0, headTurn = 0, look = 0, expr = 'smile', seed = 3, front, armsFront, rolled, noShadow, over, mad = 0,
}) => {
	const ph = dist / s / (4 * STEP);
	const bob = Math.abs(Math.cos(ph * Math.PI * 2)) * 6 * stride;
	const swing = Math.sin(ph * Math.PI * 2) * 4 * stride;
	const ad = ankleDist(who, sit, crouch);
	const breath = Math.sin(t * 2.1 + seed) * 0.008;
	const ny = neckY(who, gy, s, sit, crouch) - hop;
	const legs = ([-1, 1] as const).map((sd) => {
		const f = foot((ph * 1 + (sd > 0 ? 0.5 : 0)), stride);
		const hip = {x: sd * lerp(36, 24, stride), y: HIP - 6};
		const target = {x: sd * lerp(lerp(36, 8, stride), 46, sit) + f.x * dir + sd * crouch * 14, y: HIP + ad - f.lift - bob};
		const r = ik(hip, target, who.leg, who.leg, stride > 0.3 ? -dir : sd * -1);
		const knee = mix2(r.k, {x: sd * 48, y: HIP + 40}, sit);
		const e = mix2(r.e, {x: sd * 46, y: HIP + ad}, sit);
		return {sd, hip, k: knee, e, rot: f.rot * dir, d: lerp(sd, dir, clamp01(stride * 2)), sh: angDown(knee, e)};
	});
	const armOf = (sd: -1 | 1) => {
		const a = {x: sd * 49, y: 36};
		const tg = sd < 0 ? rh : lh;
		const isRest = tg === REST_RH || tg === REST_LH;
		const sw = isRest ? -sd * dir * Math.sin(ph * Math.PI * 2 + Math.PI / 2) * 46 * stride : 0;
		// жоғары/сыртқа көтерілгенде шынтақ біртіндеп төмен қарайды
		const up = easeIO(clamp01((175 - tg.y) / 90)) * easeIO(clamp01((sd * tg.x - 70) / 50));
		const r = ik(a, {x: tg.x + sw, y: tg.y - Math.abs(sw) * 0.3}, UA, FA, (sd < 0 ? rBend : lBend) * (1 - 2 * up));
		return {a, ...r, ang: angDown(r.k, r.e)};
	};
	const R = armOf(-1);
	const L = armOf(1);
	const arm = (A: typeof R, sd: -1 | 1) => (
		<g>
			{(sd < 0 ? rHold : lHold) ? <g transform={`translate(${A.e.x} ${A.e.y + 14})`}>{sd < 0 ? rHold : lHold}</g> : null}
			<g transform={`translate(${A.e.x} ${A.e.y}) rotate(${A.ang}) translate(0 -4) scale(0.92)`}>
				<Hand side={sd < 0 ? 1 : -1} open={sd < 0 ? rOpen : lOpen} />
			</g>
			<Limb a={A.a} k={A.k} e={A.e} w={46} fill={who.top} shade={who.topShade} />
			{rolled ? <g><Limb a={mix2(A.k, A.e, 0.2)} k={mix2(A.k, A.e, 0.5)} e={A.e} w={33} fill={who.skin} shade={C.skinShade} cap="butt" /></g> : null}
			{who.pajama ? (
				<g transform={rolled ? `translate(${lerp(A.k.x, A.e.x, 0.28)} ${lerp(A.k.y, A.e.y, 0.28)}) rotate(${A.ang}) scale(1.02 0.8)` : `translate(${A.e.x} ${A.e.y}) rotate(${A.ang}) translate(0 -8)`}><PjCuff who={who} /></g>
			) : <g transform={`translate(${A.e.x} ${A.e.y}) rotate(${A.ang}) translate(0 -10)`}><Ribs w={54} h={who.plain ? 28 : 24} n={who.plain ? 0 : 5} fill={who.plain ? who.top : who.topShade} line={who.topDeep} /></g>}
		</g>
	);
	const sway = Math.sin(ph * Math.PI * 2) * 12 * stride;
	const hem = HIP + ad - 8;
	return (
		<g transform={`translate(${x} ${ny + bob * s}) scale(${s})`}>
			{noShadow ? null : <ellipse cx={0} cy={HIP + ad + SOLE + (hop - bob * s) / s} rx={105 - hop * 0.3} ry={13} fill="#3A2412" opacity={0.18} />}
			<g transform={`rotate(0)`}>
				{legs.map((l) => (
					<g key={l.sd}>
						<g transform={`translate(${l.e.x} ${l.e.y})`}><Shoe dir={l.d} rot={l.rot} fill={who.shoe} sock={who.sock} /></g>
						{who.dress ? null : (
							<g>
								<Limb a={l.hip} k={l.k} e={l.e} w={who.pajama || who.plain ? 69 : 64} cap="butt" fill={who.pants} shade={who.pantsShade} />
								<g transform={`translate(${l.e.x} ${l.e.y}) rotate(${l.sh})`}><path d="M -35 0 L 35 0" stroke={LINE} strokeWidth={4} strokeLinecap="round" /></g>
							</g>
						)}
					</g>
				))}
			</g>
			<g transform={`rotate(${lean} 0 ${HIP})`}>
				{who.style === 'long' ? <path d="M -122 -110 C -130 0 -124 60 -104 96 C -40 112 40 112 104 96 C 124 60 130 0 122 -110 Z" fill={who.hair} stroke={LINE} strokeWidth={3.5} /> : null}
				<rect x={-22} y={-70} width={44} height={90} rx={12} fill={who.skin} stroke={LINE} strokeWidth={3.5} />
				<g transform={`translate(0 ${-breath * 200}) scale(${1 + breath * 0.6} ${1 + breath})`}>
					{who.dress ? (
						<g>
							<path d={`M -68 190 C -84 300 ${-104 + sway} ${hem - 60} ${-112 + sway} ${hem} C -40 ${hem + 12} 40 ${hem + 12} ${112 + sway} ${hem} C ${104 + sway} ${hem - 60} 84 300 68 190 Z`} fill={who.pants} stroke={LINE} strokeWidth={4} strokeLinejoin="round" />
							<path d={`M -30 250 C -40 320 ${-50 + sway} ${hem - 60} ${-52 + sway} ${hem - 8} M 34 250 C 44 330 ${54 + sway} ${hem - 60} ${58 + sway} ${hem - 8}`} fill="none" stroke={who.pantsShade} strokeWidth={8} strokeLinecap="round" />
							{who.ornament ? <path d={`M ${-108 + sway} ${hem - 26} C -40 ${hem - 14} 40 ${hem - 14} ${108 + sway} ${hem - 26}`} fill="none" stroke={C.gold} strokeWidth={6} /> : null}
						</g>
					) : null}
					<path d={`M -30 2 C -54 4 -76 14 -76 40 C -72 110 -76 170 -78 ${who.dress ? 214 : 232} L 78 ${who.dress ? 214 : 232} C 76 170 72 110 76 40 C 76 14 54 4 30 2 C 14 14 -14 14 -30 2 Z`} fill={who.top} stroke={who.dress ? 'none' : LINE} strokeWidth={4} strokeLinejoin="round" />
					{who.dress ? <path d="M -30 2 C -54 4 -76 14 -76 40 C -72 110 -76 170 -78 214 M 30 2 C 54 4 76 14 76 40 C 72 110 76 170 78 214" fill="none" stroke={LINE} strokeWidth={4} /> : null}
					{who.ornament ? (
						<g>
							<rect x={-68} y={72} width={136} height={46} fill={who.topDeep} />
							<path d="M -68 72 H 68 M -68 118 H 68" stroke={who.orn ?? (who.pajama ? CREAM : '#EFC272')} strokeWidth={5} />
							<g transform="translate(0 97) scale(0.5)"><Motif color={who.orn ?? (who.pajama ? CREAM : '#EFC272')} sw={9} /></g>
							{[-1, 1].map((sd) => (
								<path key={sd} transform={`translate(${sd * 44} 95) scale(${sd} 1)`} d="M 14 -4 C 10 -12 -2 -10 0 0 C 2 10 -10 12 -14 4 M 14 -4 C 16 4 8 8 5 2 M -14 4 C -16 -4 -8 -8 -5 -2" fill="none" stroke={who.orn ?? (who.pajama ? CREAM : '#EFC272')} strokeWidth={4.5} strokeLinecap="round" />
							))}
						</g>
					) : null}
					{who.vest ? (
						<g>
							{[-1, 1].map((sd) => <path key={sd} transform={`scale(${sd} 1)`} d="M 30 3 C 54 4 76 14 76 40 C 72 110 76 170 78 232 H 7 V 128 Z" fill={who.vest} stroke={LINE} strokeWidth={4} strokeLinejoin="round" />)}
							{[-1, 1].map((sd) => <g key={sd} transform={`translate(${sd * 48} 150) scale(0.34)`}><Motif color={C.gold} sw={10} /></g>)}
							<path d="M 0 20 V 128" stroke={who.topDeep} strokeWidth={3} />{[50, 86].map((y) => <circle key={y} cy={y} r={4} fill={who.topDeep} />)}
						</g>
					) : null}
					{!who.dress && !who.pajama && !who.plain ? <g transform="translate(0 226)"><Ribs w={162} h={30} n={13} fill={who.topShade} line={who.topDeep} /></g> : null}
					{who.style !== 'scarf' && who.style !== 'kimeshek' ? <path d="M -36 6 C -40 -4 -32 -12 -26 -10 C -12 2 12 2 26 -10 C 32 -12 40 -4 36 6 C 20 26 -20 26 -36 6 Z" fill={who.pajama || who.plain ? who.top : who.topShade} stroke={LINE} strokeWidth={3.5} strokeLinejoin="round" /> : null}
				</g>
				{who.safiya ? <Braids t={t} swing={swing} /> : null}
				{front}
				{armsFront ? null : <g>{arm(R, -1)}{arm(L, 1)}</g>}
				{who.style === 'scarf' ? <path d="M -66 -30 C -84 10 -70 50 -30 66 C 10 78 60 60 74 20 C 78 0 74 -20 64 -34 C 30 -16 -30 -14 -66 -30 Z" fill={who.scarf} stroke={LINE} strokeWidth={3.5} strokeLinejoin="round" /> : null}
				{who.style === 'kimeshek' ? (
					<g>
						<path d="M -70 -40 C -92 0 -88 40 -60 66 C -30 92 30 92 60 66 C 88 40 92 0 70 -40 C 30 -20 -30 -20 -70 -40 Z" fill={who.scarf} stroke={LINE} strokeWidth={3.5} strokeLinejoin="round" />
						<path d="M -76 26 C -50 78 50 78 76 26" fill="none" stroke={C.gold} strokeWidth={5} />
						<path d="M -50 -8 C -20 8 20 8 50 -8" fill="none" stroke={who.scarfShade} strokeWidth={4} strokeLinecap="round" />
					</g>
				) : null}
				{who.style === 'scarf' ? <path d="M -46 6 C -10 34 30 30 56 6" fill="none" stroke={who.scarfShade} strokeWidth={4} strokeLinecap="round" /> : null}
				{who.safiya ? (
					<Head t={t} mouth={mouth} tilt={headTilt} turn={headTurn} look={look} expr={expr} seed={seed} kid mad={mad} />
				) : (
					<NpcHead who={who} t={t} mouth={mouth} mood={mood} laugh={laugh} tilt={headTilt} turn={headTurn} look={look} seed={seed} swing={swing} />
				)}
				{armsFront ? <g>{arm(R, -1)}{arm(L, 1)}</g> : null}
				{over}
			</g>
		</g>
	);
};
