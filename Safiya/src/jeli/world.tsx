import React from 'react';
import {C, Motif} from '../Safiya';
import {FONT, W, clamp01, lerp} from '../lib';
import {LOOKS, Look, Person, PersonProps, neckY} from '../sadaqa/rig';
import {HeartShape, rnd} from '../sadaqa/world';
import {mixc} from '../ashu/world';

export const L = C.line;
export const INK = '#16294A';
export const GREEN = '#1F4D3E';
export const RED = '#D8392B';
export const GOLD = '#FFD45C';
export const ROSE = '#E48E94';
export const SKY = '#8CC4EA';
export const CREAM = '#FFF6E2';
const b0 = LOOKS.aru;

// Қосалқы кейіпкерлер (Сафиямен бір риг)
export const CAST: Record<string, Look> = {
	nazym: {...b0, id: 'nazym', hair: '#3A251B', style: 'long', pin: '#FFD43F', top: '#6FB7C9', topShade: '#559FB2', topDeep: '#2F7488', pants: '#6FB7C9', pantsShade: '#559FB2', dress: true, ornament: true, orn: '#FFE08A', shoe: '#FFFFFF', leg: 112, head: 1.22},
	aru: {...LOOKS.aru, top: '#B58AC6', topShade: '#9C71AE', topDeep: '#7E5591'},
	dana: LOOKS.dana,
	ayla: LOOKS.ayla,
	mira: {...LOOKS.mira, top: '#F2B04E', topShade: '#DB9835', topDeep: '#B97F27', pin: '#E0605A'},
	asel: {...b0, id: 'asel', hair: '#2E1E17', style: 'bob', pin: '#FFD43F', top: '#5E9C8A', topShade: '#4A8674', topDeep: '#396A5B', pants: '#F3E2C2', pantsShade: '#DCC79D'},
	mother: {...LOOKS.mother, top: '#C9788A', topShade: '#B36275', topDeep: '#8E4657', pants: '#C9788A', pantsShade: '#B36275', scarf: '#FFF1D6', scarfShade: '#DCC79D'},
	apa: LOOKS.apa,
	woman: LOOKS.woman,
	bala: {...b0, id: 'bala', hair: '#2B1B14', style: 'short' as Look['style'], top: '#4E8FC4', topShade: '#3D7AAC', topDeep: '#2D618D', pants: '#46506B', pantsShade: '#384159'},
	ata: {...b0, id: 'ata', hair: '#D9D5CF', style: 'short' as Look['style'], top: '#8A6A4C', topShade: '#75573B', topDeep: '#5C422B', pants: '#4A4238', pantsShade: '#3A332B', head: 1.16, old: true},
};
// Ер бала шашы мен атаның тақиясы: бастың үстіне
const CapHair: React.FC<{who: Look; tilt: number}> = ({who, tilt}) => (
	<g transform={`rotate(${tilt} 0 -40) translate(0 ${who.head > 1.2 ? 18 : 6}) scale(${who.head})`} strokeLinejoin="round" stroke={L} strokeWidth={3.5}>
		{who.id === 'ata' ? (
			<g><path d="M -74 -132 C -76 -160 -66 -176 -60 -180 H 60 C 66 -176 76 -160 74 -132 C 66 -150 60 -158 54 -160 H -54 C -60 -158 -66 -150 -74 -132 Z" fill={who.hair} /><path d="M -72 -160 C -66 -224 66 -224 72 -160 C 30 -172 -30 -172 -72 -160 Z" fill={GREEN} /><path d="M -66 -176 C -26 -188 26 -188 66 -176" fill="none" stroke={GOLD} strokeWidth={6} /><path d="M -30 -72 C -20 -78 -8 -78 0 -74 C 8 -78 20 -78 30 -72 C 22 -66 8 -68 0 -70 C -8 -68 -22 -66 -30 -72 Z" fill="#EDEAE4" strokeWidth={2.5} /></g>
		) : (
			<path d="M -76 -118 C -92 -214 -20 -232 14 -218 C 70 -226 92 -176 76 -118 C 72 -140 66 -152 58 -160 C 30 -146 -18 -146 -40 -164 C -58 -156 -70 -142 -76 -118 Z" fill={who.hair} />
		)}
	</g>
);
export const P: React.FC<PersonProps> = (p) => <Person {...p} over={<>{(p.who.style as string) === 'short' ? <CapHair who={p.who} tilt={p.headTilt ?? 0} /> : null}{p.over}</>} />;
export const gyFor = (who: Look, ny: number, s: number, sit = 0) => ny - neckY(who, 0, s, sit);

export const HandPhone: React.FC<{s?: number}> = ({s = 1}) => <g transform={`scale(${s})`} strokeLinejoin="round"><rect x={-40} y={-72} width={80} height={144} rx={16} fill={GREEN} stroke={L} strokeWidth={4} /><rect x={-28} y={-60} width={32} height={32} rx={9} fill="#3B7461" /><circle cx={-18} cy={-50} r={5.5} fill="#0F2A20" /><circle cx={-6} cy={-39} r={5.5} fill="#0F2A20" /></g>;

export const T1: React.FC<{x?: number; y?: number; size: number; fill?: string; w?: number; a?: 'start' | 'middle' | 'end'; children: React.ReactNode}> = ({x = 0, y = 0, size, fill = INK, w = 900, a = 'middle', children}) => <text x={x} y={y + size * 0.36} textAnchor={a} fontFamily={FONT} fontWeight={w} fontSize={size} fill={fill}>{children}</text>;

// ---------- Белгішелер (өз дизайнымыз) ----------
export type IconId = 'heart' | 'comment' | 'share' | 'story' | 'bell' | 'lock' | 'eye' | 'thought' | 'q' | 'laugh' | 'whisper';
export const Icon: React.FC<{id: IconId; c?: string}> = ({id, c = '#FFF'}) => {
	const st = {fill: 'none', stroke: c, strokeWidth: 7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
	switch (id) {
		case 'heart': return <HeartShape s={0.62} fill={c} stroke="none" />;
		case 'comment': return <g><path d="M -26 -20 H 26 Q 32 -20 32 -14 V 10 Q 32 16 26 16 H -4 L -18 30 V 16 H -26 Q -32 16 -32 10 V -14 Q -32 -20 -26 -20 Z" fill={c} /></g>;
		case 'share': return <path d="M -28 -22 L 32 -2 L -28 22 L -18 -1 Z" fill={c} />;
		case 'story': return <g {...st}><circle r={27} strokeDasharray="22 8" /><path d="M 0 -11 V 11 M -11 0 H 11" /></g>;
		case 'bell': return <g><path d="M -24 14 C -16 4 -20 -26 0 -28 C 20 -26 16 4 24 14 Z" fill={c} /><circle cy={22} r={7} fill={c} /></g>;
		case 'lock': return <g><rect x={-24} y={-6} width={48} height={36} rx={8} fill={c} /><path {...st} d="M -14 -8 V -18 C -14 -36 14 -36 14 -18 V -8" /></g>;
		case 'eye': return <g {...st}><path d="M -32 0 C -16 -24 16 -24 32 0 C 16 24 -16 24 -32 0 Z" /><circle r={9} fill={c} /></g>;
		case 'thought': return <g fill={c}><path d="M -26 8 C -40 0 -32 -20 -18 -18 C -12 -34 16 -34 20 -18 C 36 -18 38 6 22 8 Z" /><circle cx={-14} cy={20} r={6} /><circle cx={-24} cy={31} r={4} /></g>;
		case 'q': return <T1 size={64} fill={c}>?</T1>;
		case 'laugh': return <g><circle r={29} fill={c} /><g stroke={RED} strokeWidth={5} fill="none" strokeLinecap="round"><path d="M -17 -6 L -9 -11 L -3 -5 M 3 -5 L 9 -11 L 17 -6" /></g><path d="M -16 5 H 16 C 14 23 -14 23 -16 5 Z" fill={RED} /></g>;
		case 'whisper': return <g fill={c}><path d="M -32 -20 H 4 V 4 H -14 L -24 14 V 4 H -32 Z" /><path d="M 32 -4 H 10 V 10 H -6 V 20 H 16 L 26 30 V 20 H 32 Z" /></g>;
	}
};
export const Badge: React.FC<{id: IconId; c?: string; r?: number; ic?: string}> = ({id, c = ROSE, r = 52, ic}) => <g><circle cy={5} r={r} fill="#3A2412" opacity={0.18} /><circle r={r} fill={c} stroke="#FFF" strokeWidth={r * 0.11} /><g transform={`scale(${r / 56})`}><Icon id={id} c={ic} /></g></g>;

export const Avatar: React.FC<{who: Look; r?: number; bg?: string; t: number; id: string; mood?: number; laugh?: boolean; ring?: string; mouth?: number}> = ({who, r = 40, bg = '#CDE7DD', t, id, mood = 0.6, laugh, ring = '#FFF', mouth}) => {
	const s = r / 168;
	return <g><clipPath id={'av' + id}><circle r={r} /></clipPath><circle r={r} fill={bg} /><g clipPath={`url(#av${id})`}><P who={who} x={0} gy={gyFor(who, r * 0.92, s)} s={s} t={t} mood={mood} laugh={laugh} mouth={mouth} noShadow /></g><circle r={r} fill="none" stroke={ring} strokeWidth={r * 0.13} /></g>;
};

// ---------- Телефон: ішкі экран 480×900, координат басы — экранның сол жақ үсті ----------
export const PW = 480;
export const PH = 900;
export const Phone: React.FC<{x: number; y: number; s?: number; rot?: number; id: string; bg?: string; glow?: string; children?: React.ReactNode; op?: number}> = ({x, y, s = 1, rot = 0, id, bg = '#FFFDF8', glow, children, op = 1}) => s <= 0.001 ? null : (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={op}>
		{glow ? <rect x={-278} y={-488} width={556} height={976} rx={92} fill={glow} opacity={0.35} /> : null}
		<rect x={-254} y={-452} width={516} height={932} rx={70} fill="#3A2412" opacity={0.2} />
		<rect x={-258} y={-468} width={516} height={936} rx={70} fill={GREEN} stroke={L} strokeWidth={5} />
		<clipPath id={'ph' + id}><rect x={0} y={0} width={PW} height={PH} rx={54} /></clipPath>
		<g transform={`translate(${-PW / 2} ${-PH / 2})`} clipPath={`url(#ph${id})`}><rect width={PW} height={PH} fill={bg} />{children}<rect x={175} y={14} width={130} height={24} rx={12} fill={GREEN} /></g>
	</g>
);
export const Msg: React.FC<{x: number; y: number; w: number; lines: string[]; k: number; fill?: string; c?: string; size?: number; me?: boolean}> = ({x, y, w, lines, k, fill = '#FFF', c = INK, size = 32, me}) => {
	const h = 34 + lines.length * size * 1.22;
	return k <= 0.001 ? null : <g transform={`translate(${me ? x + w : x} ${y + h}) scale(${k})`} opacity={Math.min(1, k * 2)}><g transform={`translate(${me ? -w : 0} ${-h})`}><path d={me ? `M 28 0 H ${w - 28} Q ${w} 0 ${w} 28 V ${h} H 28 Q 0 ${h} 0 ${h - 28} V 28 Q 0 0 28 0 Z` : `M 28 0 H ${w - 28} Q ${w} 0 ${w} 28 V ${h - 28} Q ${w} ${h} ${w - 28} ${h} H 0 V 28 Q 0 0 28 0 Z`} fill={fill} stroke={L} strokeWidth={3.5} />{lines.map((l, i) => <T1 key={i} x={22} y={17 + size * 1.22 * (i + 0.5)} size={size} w={800} a="start" fill={c}>{l}</T1>)}</g></g>;
};
// Дауыстық хабарлама
export const Voice: React.FC<{x: number; y: number; k: number; t: number; p: number; fill?: string}> = ({x, y, k, t, p, fill = '#FFF'}) => k <= 0.001 ? null : (
	<g transform={`translate(${x} ${y}) scale(${k})`}><rect width={330} height={84} rx={42} fill={fill} stroke={L} strokeWidth={3.5} /><circle cx={44} cy={42} r={28} fill={ROSE} stroke={L} strokeWidth={3} /><path d="M 36 28 L 58 42 L 36 56 Z" fill="#FFF" />
		{Array.from({length: 22}).map((_, i) => { const h = 8 + 40 * Math.abs(Math.sin(i * 1.7 + 1) * Math.cos(i * 0.6)) * (i / 22 < p ? 0.8 + 0.3 * Math.sin(t * 14 + i) : 0.75); return <rect key={i} x={86 + i * 10} y={42 - h / 2} width={5.5} height={h} rx={3} fill={i / 22 < p ? ROSE : '#C9BBAE'} />; })}</g>
);

// ---------- Бөлме ----------
export type Tone = {wall: string; wall2: string; curt: string; rug: string; rug2: string; floor: string};
export const TONE: Record<string, Tone> = {
	rose: {wall: '#F9DAD3', wall2: '#FFF3E2', curt: '#2F6B55', rug: '#2F6B55', rug2: '#4C8A72', floor: '#EFD9B4'},
	sky: {wall: '#CBE4F3', wall2: '#F3F7F3', curt: '#E9A9AE', rug: '#E9A9AE', rug2: '#F5CBC9', floor: '#F0DDBB'},
	cream: {wall: '#FBEBCB', wall2: '#FFF8EA', curt: '#8CC4EA', rug: '#C9788A', rug2: '#E2A5AF', floor: '#E9CFA3'},
};
export const Room: React.FC<{t: number; cam?: number; red?: number; tone?: Tone; id: string; win?: number; pic?: number}> = ({t, cam = 0, red = 0, tone = TONE.rose, id, win = 205, pic = 880}) => {
	const m = (c: string, r: string) => mixc(c, r, red);
	return (
		<g strokeLinejoin="round">
			<defs><linearGradient id={id + 'w'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={m(tone.wall, '#C9574D')} /><stop offset="1" stopColor={m(tone.wall2, '#EFA08A')} /></linearGradient></defs>
			<rect x={-700} y={-700} width={W + 1400} height={1960} fill={`url(#${id}w)`} />
			<g transform={`translate(${-cam * 0.4} 0)`} opacity={0.5}>{Array.from({length: 63}).map((_, i) => <g key={i} transform={`translate(${((i % 9) - 1) * 165 + (Math.floor(i / 9) % 2) * 82} ${-60 + Math.floor(i / 9) * 205}) scale(0.6)`}><Motif color={m('#FFFFFF', '#D9705F')} sw={6} /></g>)}</g>
			<g transform={`translate(${-cam * 0.45} 0)`}><rect x={-700} y={1010} width={W + 1400} height={224} fill={m('#FFFFFF', '#D9705F')} opacity={0.55} />{Array.from({length: 15}).map((_, i) => <rect key={i} x={-280 + i * 122} y={1036} width={96} height={166} rx={8} fill="none" stroke={m('#E8CDB4', '#B9453B')} strokeWidth={4} />)}<path d={`M -700 1010 H ${W + 700}`} stroke={C.gold} strokeWidth={7} /></g>
			{/* аркалы терезе */}
			<g transform={`translate(${win - cam * 0.55} 760)`}>
				<path d="M -140 180 V -90 C -140 -240 140 -240 140 -90 V 180 Z" fill="#FFF9EC" stroke={L} strokeWidth={5} /><clipPath id={id + 'c'}><path d="M -118 160 V -86 C -118 -214 118 -214 118 -86 V 160 Z" /></clipPath>
				<g clipPath={`url(#${id}c)`}><rect x={-130} y={-230} width={260} height={400} fill={m('#A9DAF7', '#F2A25A')} />{[0, 1].map((i) => <g key={i} fill="#FFF" opacity={0.9} transform={`translate(${((t * (9 + i * 5) + i * 120) % 300) - 150} ${-110 + i * 80})`}><ellipse rx={38} ry={13} /><ellipse cx={12} cy={-10} rx={20} ry={14} /></g>)}<path d="M -130 90 L -60 -10 L -10 50 L 50 -30 L 130 80 V 170 H -130 Z" fill="#B4CFD9" /><path d="M -130 120 C -60 70 0 130 130 80 V 170 H -130 Z" fill={m('#9CC98C', '#A84A30')} /></g>
				<path d="M 0 -186 V 160 M -118 0 H 118" stroke={L} strokeWidth={14} /><path d="M 0 -186 V 160 M -118 0 H 118" stroke="#FFF9EC" strokeWidth={7} />
				{[-1, 1].map((s) => <g key={s} transform={`scale(${s} 1)`}><path d={`M 82 -236 H 180 V 226 C 164 234 146 234 ${132 + Math.sin(t * 1.1) * 4} 226 C 150 90 140 -90 82 -236 Z`} fill={m(tone.curt, '#A5352B')} stroke={L} strokeWidth={4} /><path d="M 130 60 H 182" stroke={GOLD} strokeWidth={10} /></g>)}
				<rect x={-198} y={-252} width={396} height={18} rx={9} fill={C.gold} stroke={L} strokeWidth={4} />
			</g>
			{/* ою жақтау, сөре, гүл */}
			<g transform={`translate(${pic - cam * 0.55} 780)`}>
				<rect x={-86} y={-150} width={172} height={172} rx={86} fill={C.gold} stroke={L} strokeWidth={5} /><circle cy={-64} r={66} fill={CREAM} stroke={L} strokeWidth={3} /><g transform="translate(0 -58) scale(1.05)"><Motif color={GREEN} sw={7} /></g>
				<rect x={-116} y={104} width={232} height={18} rx={6} fill="#C58E4E" stroke={L} strokeWidth={4} /><g stroke={L} strokeWidth={3.5}><path d="M -92 102 V 48 H -66 V 102 Z" fill={SKY} /><path d="M -66 102 V 38 H -42 V 102 Z" fill={ROSE} /><path d="M -40 102 L -26 46 L -4 52 L -18 102 Z" fill={GREEN} /></g>
				<g transform="translate(62 102)"><path d="M -24 -34 H 24 L 18 0 H -18 Z" fill="#FFFDF6" stroke={L} strokeWidth={3.5} />{[-34, 0, 34].map((a) => <path key={a} transform={`translate(0 -34) rotate(${a + Math.sin(t * 1.5 + a) * 3})`} d="M 0 0 C -16 -22 -12 -46 0 -58 C 12 -46 16 -22 0 0 Z" fill="#6FA96A" stroke={L} strokeWidth={3} />)}</g>
			</g>
			<rect x={-700} y={1232} width={W + 1400} height={28} fill={m('#FFFFFF', '#E08A72')} stroke={L} strokeWidth={4} />
			<rect x={-700} y={1260} width={W + 1400} height={1400} fill={m(tone.floor, '#A5493C')} /><g stroke={m('#DCBF90', '#7E2F27')} strokeWidth={5}>{[1330, 1420, 1530, 1670, 1830].map((y) => <path key={y} d={`M -700 ${y} H ${W + 700}`} />)}</g>
			<g transform={`translate(${-cam} 0)`}><ellipse cx={540} cy={1440} rx={530} ry={128} fill={m(tone.rug, '#8E2A25')} stroke={L} strokeWidth={4} /><ellipse cx={540} cy={1440} rx={482} ry={108} fill="none" stroke={GOLD} strokeWidth={6} /><ellipse cx={540} cy={1440} rx={335} ry={70} fill={m(tone.rug2, '#B9453B')} />{[-408, 408].map((x) => <g key={x} transform={`translate(${540 + x} 1440) scale(0.8 0.55)`}><Motif color={CREAM} sw={8} /></g>)}</g>
		</g>
	);
};
// Диван (y — отыратын бет)
export const Sofa: React.FC<{x?: number; y: number; c?: [string, string, string]}> = ({x = 540, y, c = ['#2F6B55', '#4C8A72', '#3C7862']}) => (
	<g transform={`translate(${x} ${y})`} strokeLinejoin="round" stroke={L} strokeWidth={4.5}>
		{[-370, 370].map((k) => <path key={k} d={`M ${k - 14} 130 L ${k - 7} 186 H ${k + 7} L ${k + 14} 130 Z`} fill="#A9744A" />)}
		<path d="M -400 40 V -170 C -400 -226 -366 -240 -320 -240 H 320 C 366 -240 400 -226 400 -170 V 40 Z" fill={c[0]} /><path d="M 0 -238 V 0" stroke={c[2]} strokeWidth={6} />
		{[-265, 265].map((k) => <g key={k} stroke="none" transform={`translate(${k} -140) scale(0.95)`}><Motif color={GOLD} sw={6} /></g>)}
		<path d="M -400 -10 C -200 -22 200 -22 400 -10 V 64 H -400 Z" fill={c[1]} /><path d="M -400 58 H 400 V 140 H -400 Z" fill={c[0]} />
		{[-1, 1].map((s) => <g key={s} transform={`scale(${s} 1)`}><path d="M 236 -96 L 316 -112 L 330 -26 L 250 -14 Z" fill={s > 0 ? ROSE : CREAM} /><path d="M 372 -66 C 372 -108 448 -108 448 -66 V 142 H 372 Z" fill={c[1]} /></g>)}
	</g>
);

// ---------- Кофехана ----------
export const Cafe: React.FC<{t: number; cam?: number; id: string}> = ({t, cam = 0, id}) => (
	<g strokeLinejoin="round">
		<defs><linearGradient id={id + 'w'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F6DDBB" /><stop offset="1" stopColor="#FFF1D9" /></linearGradient><radialGradient id={id + 'l'}><stop offset="0" stopColor="#FFF3C0" stopOpacity="0.9" /><stop offset="1" stopColor="#FFF3C0" stopOpacity="0" /></radialGradient></defs>
		<rect x={-700} y={-700} width={W + 1400} height={1960} fill={`url(#${id}w)`} />
		<g transform={`translate(${-cam * 0.5} 0)`}>
			<rect x={250} y={560} width={580} height={420} rx={24} fill="#FFF9EC" stroke={L} strokeWidth={5} /><clipPath id={id + 'c'}><rect x={272} y={582} width={536} height={376} rx={12} /></clipPath>
			<g clipPath={`url(#${id}c)`}><rect x={272} y={582} width={536} height={376} fill="#BFE4F3" /><path d="M 250 860 L 380 680 L 470 780 L 590 640 L 720 800 L 830 740 V 960 H 250 Z" fill="#B4CFD9" /><path d="M 590 640 L 556 684 L 584 676 L 604 692 L 632 690 Z M 380 680 L 352 718 L 378 712 L 404 706 Z" fill="#FFF" />{[300, 420, 560, 700].map((x, i) => <g key={x}><rect x={x} y={800 + (i % 2) * 30} width={92} height={200} fill={['#F2C6A0', '#BFD8CF', '#F4DDA6', '#E9A9AE'][i]} stroke={L} strokeWidth={3} />{[0, 1].map((k) => <rect key={k} x={x + 16 + k * 36} y={826 + (i % 2) * 30} width={22} height={30} fill="#FFF" stroke={L} strokeWidth={2} />)}</g>)}</g>
			<path d="M 540 582 V 958" stroke={L} strokeWidth={14} /><path d="M 540 582 V 958" stroke="#FFF9EC" strokeWidth={7} />
			{[[70, 700], [70, 850], [950, 700], [950, 850]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`} stroke={L} strokeWidth={3.5}><rect x={-120} y={40} width={250} height={14} rx={5} fill="#C58E4E" />{[-80, -20, 44].map((k, j) => <g key={k} transform={`translate(${k + 10} 40)`}>{(i + j) % 2 ? <path d="M -20 -34 H 20 L 14 0 H -14 Z M 20 -28 C 38 -30 36 -8 16 -10" fill={['#FFF', ROSE, SKY][j]} /> : <path d="M -16 -56 H 16 V 0 H -16 Z" fill={['#8A5A3C', GOLD, GREEN][j]} />}</g>)}</g>)}
		</g>
		<rect x={-700} y={1010} width={W + 1400} height={250} fill="#A9744A" stroke={L} strokeWidth={4} />{Array.from({length: 18}).map((_, i) => <path key={i} d={`M ${-300 + i * 100 - cam * 0.6} 1012 V 1258`} stroke="#8F5E38" strokeWidth={5} />)}<path d={`M -700 1034 H ${W + 700}`} stroke={GOLD} strokeWidth={5} />
		<rect x={-700} y={1258} width={W + 1400} height={1400} fill="#E3C79C" /><g stroke="#CDAE7E" strokeWidth={5}>{[1330, 1420, 1530, 1670, 1830].map((y) => <path key={y} d={`M -700 ${y} H ${W + 700}`} />)}</g>
		{[190, 540, 890].map((x, i) => <g key={x} transform={`translate(${x - cam * 0.8} 470) rotate(${Math.sin(t * 0.9 + i) * 1.4} 0 -900)`}><path d="M 0 -1000 V -40" stroke={L} strokeWidth={5} /><circle cy={30} r={170} fill={`url(#${id}l)`} /><path d="M -50 10 C -46 -44 46 -44 50 10 Z" fill={GREEN} stroke={L} strokeWidth={4} /><path d="M -50 10 H 50" stroke={GOLD} strokeWidth={6} /><circle cy={16} r={15} fill="#FFF3C0" stroke={L} strokeWidth={3} /></g>)}
	</g>
);
export const Tea: React.FC<{t: number}> = ({t}) => <g strokeLinejoin="round" stroke={L} strokeWidth={3.5}>{[0, 1].map((i) => { const p = (t * 0.5 + i / 2) % 1; return <path key={i} d={`M ${-8 + i * 16} ${-44 - p * 40} q 10 -14 0 -26 q -10 -12 0 -24`} fill="none" stroke="#FFF" strokeWidth={6} strokeLinecap="round" opacity={Math.sin(p * Math.PI) * 0.8} />; })}<ellipse cy={6} rx={46} ry={11} fill="#FFF" /><path d="M -34 -34 H 34 C 34 -8 22 4 0 4 C -22 4 -34 -8 -34 -34 Z" fill="#FFF" /><path d="M -33 -24 H 33" stroke={ROSE} strokeWidth={6} /><ellipse cy={-34} rx={34} ry={8} fill="#B35D2E" /></g>;

// Жұмсақ түсті фон (инфографика мен телефон көріністері)
export const Soft: React.FC<{t: number; a: string; b: string; id: string; m?: string; rays?: number; cy?: number}> = ({t, a, b, id, m = '#FFF', rays = 0, cy = 900}) => (
	<g><defs><radialGradient id={id} cx="50%" cy="46%" r="70%"><stop offset="0" stopColor={b} /><stop offset="1" stopColor={a} /></radialGradient></defs><rect x={-300} y={-300} width={W + 600} height={2520} fill={`url(#${id})`} />
		{rays > 0 ? <g opacity={rays}>{Array.from({length: 16}).map((_, i) => <path key={i} transform={`translate(540 ${cy}) rotate(${i * 22.5 + t * 7})`} d="M -56 -1500 L 0 0 L 56 -1500 Z" fill="#FFF" opacity={0.22} />)}</g> : null}
		<g opacity={0.3}>{Array.from({length: 48}).map((_, i) => <g key={i} transform={`translate(${((i % 6) * 210 + (Math.floor(i / 6) % 2) * 105 + t * 10) % 1260 - 90} ${40 + Math.floor(i / 6) * 250}) scale(0.7)`}><Motif color={m} sw={5} /></g>)}</g></g>
);
export const Magnifier: React.FC = () => <g stroke={L} strokeWidth={5}><path d="M 38 38 L 92 92" strokeWidth={30} strokeLinecap="round" /><path d="M 40 40 L 92 92" stroke={GOLD} strokeWidth={19} strokeLinecap="round" /><circle r={56} fill="#DFF3FF" fillOpacity={0.45} strokeWidth={22} /><circle r={56} fill="none" stroke={GOLD} strokeWidth={12} /><path d="M -32 -12 C -28 -26 -18 -34 -6 -36" fill="none" stroke="#FFF" strokeWidth={8} strokeLinecap="round" /></g>;
export const BigLock: React.FC<{k: number}> = ({k}) => <g strokeLinejoin="round" stroke={L} strokeWidth={5}><path d={`M -38 -20 V -58 C -38 -112 38 -112 38 -58 V ${lerp(-52, -20, clamp01(k))}`} fill="none" strokeWidth={26} /><path d={`M -38 -20 V -58 C -38 -112 38 -112 38 -58 V ${lerp(-52, -20, clamp01(k))}`} fill="none" stroke="#DCE1E8" strokeWidth={15} /><rect x={-66} y={-24} width={132} height={106} rx={22} fill={GOLD} /><circle cy={20} r={14} fill={L} /><path d="M 0 22 V 50" strokeWidth={12} strokeLinecap="round" /></g>;
export const BigShield: React.FC = () => <g strokeLinejoin="round"><path d="M 0 -170 C 58 -130 112 -120 150 -119 C 156 17 112 116 0 177 C -112 116 -156 17 -150 -119 C -112 -120 -58 -130 0 -170 Z" fill="#3E8E6E" stroke={L} strokeWidth={6} /><path d="M 0 -138 C 48 -104 90 -96 121 -94 C 124 14 90 94 0 145 C -90 94 -124 14 -121 -94 C -90 -96 -48 -104 0 -138 Z" fill="#8FD0B2" /></g>;
export const Tear: React.FC = () => <path d="M 0 -26 C 14 -4 20 6 20 14 A 20 20 0 0 1 -20 14 C -20 6 -14 -4 0 -26 Z" fill="#7FC4F2" stroke={L} strokeWidth={3} />;
export {rnd};
