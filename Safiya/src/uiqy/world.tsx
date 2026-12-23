import React from 'react';
import {C, Motif} from '../Safiya';
import {H, W, clamp01, lerp} from '../lib';
import {rnd} from '../sadaqa/world';

const L = C.line;
export const CREAM = '#FFF3CF';
export const NAVY = '#1D1647';
export const Star: React.FC<{r: number; fill?: string}> = ({r, fill = '#FFF1C2'}) => <path d={`M 0 ${-r} L ${r * 0.24} ${-r * 0.24} L ${r} 0 L ${r * 0.24} ${r * 0.24} L 0 ${r} L ${-r * 0.24} ${r * 0.24} L ${-r} 0 L ${-r * 0.24} ${-r * 0.24} Z`} fill={fill} />;

export const Moon: React.FC<{r?: number; t: number}> = ({r = 62, t}) => (
	<g>
		<circle r={r * 2.3} fill="#FFE9A8" opacity={0.1 + 0.03 * Math.sin(t * 1.4)} /><circle r={r * 1.6} fill="#FFE9A8" opacity={0.16} />
		<path d={`M ${r * 0.35} ${-r * 0.94} A ${r} ${r} 0 1 0 ${r * 0.94} ${r * 0.35} A ${r * 0.8} ${r * 0.8} 0 0 1 ${r * 0.35} ${-r * 0.94} Z`} fill="#FFE08A" stroke="#E2B44C" strokeWidth={3} strokeLinejoin="round" />
	</g>
);
// Түнгі аспан: жұлдыздар жыпылықтайды, анда-санда құйрықты жұлдыз ағады
export const NightSky: React.FC<{t: number; w: number; h: number; n?: number; seed?: number}> = ({t, w, h, n = 40, seed = 0}) => {
	const p = (t % 4.2) / 0.9;
	return (
		<g>
			{Array.from({length: n}).map((_, i) => {
				const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * (0.8 + rnd(i + seed) * 1.6) + i));
				return <g key={i} opacity={tw} transform={`translate(${(rnd(i + seed + 50) - 0.5) * w + Math.sin(t * 0.1) * 6} ${(rnd(i + seed + 90) - 0.5) * h}) scale(${0.7 + tw * 0.4})`}>{i % 4 ? <circle r={1.6 + rnd(i) * 2.6} fill="#FFF7DC" /> : <Star r={9 + rnd(i) * 9} />}</g>;
			})}
			{p < 1 ? <g transform={`translate(${lerp(-0.4, 0.35, p) * w} ${lerp(-0.42, 0.02, p) * h}) rotate(32)`} opacity={Math.sin(p * Math.PI)}><path d="M 0 0 L -90 -4 L -90 4 Z" fill="#FFF3CF" opacity={0.7} /><circle r={5} fill="#FFF" /></g> : null}
		</g>
	);
};

export const WIN = {x: 770, y: 700, w: 340, h: 450};
const Window: React.FC<{t: number; moon?: number}> = ({t}) => {
	const {w, h} = WIN;
	const sw = Math.sin(t * 0.9) * 7;
	return (
		<g transform={`translate(${WIN.x} ${WIN.y})`} strokeLinejoin="round">
			<defs><linearGradient id="wsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#141B4D" /><stop offset="1" stopColor="#4B4596" /></linearGradient><clipPath id="wcl"><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={16} /></clipPath></defs>
			<rect x={-w / 2 - 20} y={-h / 2 - 20} width={w + 40} height={h + 40} rx={24} fill="#E9D3AE" stroke={L} strokeWidth={5} />
			<g clipPath="url(#wcl)">
				<rect x={-w / 2} y={-h / 2} width={w} height={h} fill="url(#wsk)" />
				<NightSky t={t} w={w} h={h} n={26} />
				<g transform="translate(62 -118)"><Moon t={t} r={50} /></g>
				<path d={`M ${-w / 2} ${h / 2} V 120 C -120 70 -80 130 -30 100 C 20 60 60 130 110 90 C 140 74 160 90 ${w / 2} 100 V ${h / 2} Z`} fill="#2A2A66" />
				<g transform={`translate(${((t * 14) % 520) - 260} -30)`} fill="#8D88C9" opacity={0.45}><ellipse rx={56} ry={13} /><ellipse cx={26} cy={-9} rx={30} ry={13} /></g>
			</g>
			<path d={`M 0 ${-h / 2} V ${h / 2} M ${-w / 2} 10 H ${w / 2}`} stroke={L} strokeWidth={17} /><path d={`M 0 ${-h / 2} V ${h / 2} M ${-w / 2} 10 H ${w / 2}`} stroke="#E9D3AE" strokeWidth={10} />
			<rect x={-w / 2 - 34} y={h / 2 + 16} width={w + 68} height={24} rx={8} fill="#F6E7C6" stroke={L} strokeWidth={4} />
			{[-1, 1].map((sd) => (
				<g key={sd} transform={`scale(${sd} 1)`}>
					<path d={`M 62 -258 H 232 V 262 C 212 272 182 270 ${168 + sw} 262 C ${176 + sw} 120 ${160 + sw * 0.6} -60 62 -258 Z`} fill="#7A5BA8" stroke={L} strokeWidth={4} />
					<path d={`M 130 -240 C 186 -60 ${198 + sw} 100 ${190 + sw} 258 M 182 -248 C 212 -60 218 100 ${214 + sw * 0.4} 260`} fill="none" stroke="#624791" strokeWidth={7} strokeLinecap="round" />
					<g transform={`translate(${200 + sw * 0.6} 200) scale(0.5)`}><Motif color="#EFC272" sw={8} /></g>
				</g>
			))}
			<rect x={-252} y={-276} width={504} height={24} rx={12} fill="#C58E4E" stroke={L} strokeWidth={4} />{[-262, 262].map((x) => <circle key={x} cx={x} cy={-264} r={17} fill="#EFC272" stroke={L} strokeWidth={4} />)}
		</g>
	);
};

export const LAMP = {x: 92, y: 1010};
export const Lamp: React.FC<{on: number}> = ({on}) => (
	<g transform={`translate(${LAMP.x} ${LAMP.y})`} strokeLinejoin="round">
		<path d="M -8 20 H 8 V 78 H -8 Z" fill="#C58E4E" stroke={L} strokeWidth={4} /><ellipse cy={84} rx={40} ry={12} fill="#EFC272" stroke={L} strokeWidth={4} />
		<path d="M -36 -66 H 36 L 62 26 H -62 Z" fill="#8C78AE" stroke={L} strokeWidth={4} /><path d="M -36 -66 H 36 L 62 26 H -62 Z" fill="#FFE7A6" opacity={on} stroke={L} strokeWidth={4} />
		<path d="M -58 10 H 58" stroke="#C58E4E" strokeWidth={6} /><g transform="translate(0 -20) scale(0.5)"><Motif color="#B9892A" sw={8} /></g>
	</g>
);
export const Phone: React.FC<{lit?: number; back?: boolean}> = ({lit = 0, back}) => (
	<g strokeLinejoin="round"><rect x={-42} y={-74} width={84} height={148} rx={16} fill="#2A3049" stroke={L} strokeWidth={4} />
		{back ? <g><rect x={-30} y={-62} width={34} height={34} rx={9} fill="#454C6E" /><circle cx={-19} cy={-51} r={6} fill="#0F1430" /><circle cx={-6} cy={-39} r={6} fill="#0F1430" /></g> : <rect x={-34} y={-62} width={68} height={122} rx={8} fill="#BFE0FF" opacity={lit} />}</g>
);

// Жатын бөлме. on: шам жарығы 0..1, cam: parallax
export const Room: React.FC<{t: number; on: number; cam?: number; phone?: boolean}> = ({t, on, cam = 0, phone}) => (
	<g>
		<defs>
			<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2B2560" /><stop offset="1" stopColor="#5A4791" /></linearGradient>
			<radialGradient id="lampG"><stop offset="0" stopColor="#FFDf93" stopOpacity="0.75" /><stop offset="0.45" stopColor="#FFC97A" stopOpacity="0.28" /><stop offset="1" stopColor="#FFC97A" stopOpacity="0" /></radialGradient>
		</defs>
		<rect x={-500} y={-500} width={W + 1000} height={1760} fill="url(#wall)" />
		<g transform={`translate(${-cam * 0.4} 0)`} opacity={0.14}>{Array.from({length: 54}).map((_, i) => <g key={i} transform={`translate(${((i % 9) - 1) * 165 + (Math.floor(i / 9) % 2) * 82} ${70 + Math.floor(i / 9) * 205}) scale(0.62)`}><Motif color="#D9C3F0" sw={6} /></g>)}</g>
		<g transform={`translate(${-cam * 0.4} 0)`}><rect x={-500} y={118} width={W + 1000} height={8} fill="#EFC272" opacity={0.6} />{Array.from({length: 18}).map((_, i) => <g key={i} transform={`translate(${i * 100 - 300} 78) scale(0.52)`}><Motif color="#EFC272" sw={7} /></g>)}</g>
		<g transform={`translate(${-cam * 0.55} 0)`}><Window t={t} /></g>
		<rect x={-500} y={1236} width={W + 1000} height={26} fill="#3E3272" stroke={L} strokeWidth={4} />
		<rect x={-500} y={1262} width={W + 1000} height={1200} fill="#4A3566" />
		<g stroke="#3C2A56" strokeWidth={5}>{[1330, 1420, 1530, 1670, 1830].map((y) => <path key={y} d={`M -500 ${y} H ${W + 500}`} />)}</g>
		<g transform={`translate(${-cam} 0)`}>
			<ellipse cx={560} cy={1470} rx={520} ry={128} fill="#8C5FA8" stroke={L} strokeWidth={4} /><ellipse cx={560} cy={1470} rx={470} ry={108} fill="none" stroke="#EFC272" strokeWidth={6} /><ellipse cx={560} cy={1470} rx={330} ry={70} fill="#6D4A92" />
			{[-400, 400].map((x) => <g key={x} transform={`translate(${560 + x} 1470) scale(0.8 0.55)`}><Motif color="#FFF3CF" sw={8} /></g>)}
			{/* тумба */}
			<rect x={-10} y={1100} width={200} height={236} rx={10} fill="#A9744A" stroke={L} strokeWidth={4} /><rect x={-22} y={1086} width={224} height={24} rx={8} fill="#C58E4E" stroke={L} strokeWidth={4} />
			{[1128, 1230].map((y) => <g key={y}><rect x={12} y={y} width={156} height={86} rx={8} fill="#B98355" stroke={L} strokeWidth={3.5} /><circle cx={90} cy={y + 43} r={9} fill="#EFC272" stroke={L} strokeWidth={3} /></g>)}
			<Lamp on={on} />{phone ? <g transform="translate(168 1082) scale(1 0.2)"><Phone back /></g> : null}
			<circle cx={LAMP.x} cy={LAMP.y - 10} r={620} fill="url(#lampG)" opacity={on * (0.93 + 0.05 * Math.sin(t * 2.3))} />
		</g>
	</g>
);
export const Dim: React.FC<{o: number}> = ({o}) => o > 0 ? <rect x={-600} y={-600} width={W + 1200} height={H + 1200} fill="#0E0D33" opacity={o} /> : null;
export const Motes: React.FC<{t: number; n?: number; c?: string}> = ({t, n = 18, c = '#FFE7A6'}) => (
	<g>{Array.from({length: n}).map((_, i) => { const p = (t * (0.05 + rnd(i) * 0.05) + rnd(i + 30)) % 1; return <circle key={i} cx={rnd(i + 60) * 1080 + Math.sin(t + i) * 30} cy={1350 - p * 900} r={2.5 + rnd(i + 9) * 4} fill={c} opacity={Math.sin(p * Math.PI) * 0.6} />; })}</g>
);

// ---- Төсек (бүйірінен): BX0..BX1, матрас беті MY
export const BX0 = 200;
export const BX1 = 1040;
export const MY = 1104;
export const Pillow: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${1 / Math.sqrt(s)} ${s})`} strokeLinejoin="round"><path d="M -118 -56 C -60 -82 60 -82 118 -56 C 134 -20 134 20 118 46 C 60 62 -60 62 -118 46 C -134 20 -134 -20 -118 -56 Z" fill="#FFF7E8" stroke={L} strokeWidth={4} /><path d="M -96 30 C -40 44 40 44 96 30" fill="none" stroke="#E5D6BA" strokeWidth={6} strokeLinecap="round" /><g transform="translate(0 -10) scale(0.6)"><Motif color="#C5A0D6" sw={8} /></g></g>
);
export const BedBack: React.FC = () => (
	<g strokeLinejoin="round">
		<path d={`M ${BX0 - 30} 1330 V 900 C ${BX0 - 30} 850 ${BX0 + 22} 850 ${BX0 + 22} 900 V 1330 Z`} fill="#A9744A" stroke={L} strokeWidth={4} /><circle cx={BX0 - 4} cy={858} r={20} fill="#EFC272" stroke={L} strokeWidth={4} />
		<path d={`M ${BX1 - 8} 1330 V 1040 C ${BX1 - 8} 1010 ${BX1 + 34} 1010 ${BX1 + 34} 1040 V 1330 Z`} fill="#A9744A" stroke={L} strokeWidth={4} />
		<path d={`M ${BX0 + 20} ${MY - 34} H ${BX1 - 6} V 1160 H ${BX0 + 20} Z`} fill="#F1E4F7" stroke={L} strokeWidth={4} />
	</g>
);
export const BedFront: React.FC = () => (
	<g strokeLinejoin="round">
		<path d={`M ${BX0 + 18} ${MY + 6} C ${BX0 + 200} ${MY + 12} ${BX1 - 200} ${MY + 12} ${BX1 - 4} ${MY + 6} V 1214 H ${BX0 + 18} Z`} fill="#E3D0EE" stroke={L} strokeWidth={4} />
		<path d={`M ${BX0 + 40} 1170 H ${BX1 - 30}`} stroke="#C9AFDA" strokeWidth={5} strokeDasharray="26 16" />
		<rect x={BX0 + 10} y={1210} width={BX1 - BX0 - 8} height={66} fill="#B98355" stroke={L} strokeWidth={4} />
		{Array.from({length: 9}).map((_, i) => <g key={i} transform={`translate(${BX0 + 62 + i * 92} 1244) scale(0.5)`}><Motif color="#EFC272" sw={8} /></g>)}
	</g>
);
// Ұйықтап жатқан адамның үстіндегі көрпе. k: 0 — аяқ жақта жиналған, 1 — кеудеге дейін
export const Quilt: React.FC<{k: number; t: number}> = ({k, t}) => {
	const x0 = lerp(905, 545, k);
	const br = Math.sin(t * 2.1) * 4;
	const wv = Math.sin(k * Math.PI) * 26;
	const top = MY - 178;
	return (
		<g strokeLinejoin="round">
			<path d={`M ${x0} ${top + 34 - wv} C ${x0 + 30} ${top - 12 - wv - br} ${lerp(x0, 1000, 0.45)} ${top + 6 - br} ${lerp(x0, 1000, 0.7)} ${top + 34} C 980 ${top + 40} 1022 ${top + 70} 1024 ${MY} V 1196 C 960 1210 900 1186 ${lerp(x0, 1020, 0.6)} 1200 C ${lerp(x0, 1020, 0.4)} 1212 ${lerp(x0, 1020, 0.2)} 1186 ${x0 - 14} 1200 C ${x0 - 34} 1120 ${x0 - 26} ${top + 100} ${x0} ${top + 34 - wv} Z`} fill="#4E4A9C" stroke={L} strokeWidth={4.5} />
			<path d={`M ${x0} ${top + 34 - wv} C ${x0 - 26} ${top + 100} ${x0 - 34} 1120 ${x0 - 14} 1200 L ${x0 + 40} 1194 C ${x0 + 22} 1120 ${x0 + 26} ${top + 90} ${x0 + 46} ${top + 8 - wv - br} Z`} fill="#FFF3CF" stroke={L} strokeWidth={4} />
			{Array.from({length: 4}).map((_, i) => { const x = x0 + 100 + i * 100; return x < 990 ? <g key={i} transform={`translate(${x} ${1070 + (i % 2) * 40}) scale(0.72)`}><Motif color="#EFC272" sw={7} /></g> : null; })}
			<path d={`M ${lerp(x0, 1000, 0.35)} ${top + 40} C ${lerp(x0, 1000, 0.4)} ${top + 90} ${lerp(x0, 1000, 0.36)} 1080 ${lerp(x0, 1000, 0.42)} 1170`} stroke="#3B3782" strokeWidth={7} fill="none" strokeLinecap="round" />
		</g>
	);
};
// Ашық кітап (Құран): бетінде мәтін еліктемесі жазылмайды, тек ою мен бос жолақтар
export const Book: React.FC<{t: number; g: number}> = ({t, g}) => (
	<g strokeLinejoin="round">
		{/* бізге сырты көрінеді */}
		<path d="M 0 -66 C -36 -88 -96 -88 -124 -74 V 62 C -96 50 -36 50 0 70 C 36 50 96 50 124 62 V -74 C 96 -88 36 -88 0 -66 Z" fill="#FFF9EA" stroke={L} strokeWidth={4} transform="translate(0 -8)" />
		<path d="M 0 -58 C -36 -78 -96 -78 -128 -64 V 72 C -96 60 -36 60 0 78 C 36 60 96 60 128 72 V -64 C 96 -78 36 -78 0 -58 Z" fill="#1F6B57" stroke={L} strokeWidth={4.5} />
		{[-1, 1].map((s) => <g key={s} transform={`translate(${s * 66} 2)`}><rect x={-44} y={-50} width={88} height={100} rx={8} fill="none" stroke="#EFC272" strokeWidth={4} /><path d="M 0 -30 L 9 -9 L 30 0 L 9 9 L 0 30 L -9 9 L -30 0 L -9 -9 Z" fill="#EFC272" /></g>)}
		<path d="M 0 -58 V 78" stroke="#EFC272" strokeWidth={6} />
		<g opacity={g}>{Array.from({length: 14}).map((_, i) => { const p = (t * 0.45 + rnd(i)) % 1; return <g key={i} transform={`translate(${(rnd(i + 4) - 0.5) * 250 * (1 + p * 0.5)} ${-80 - p * 260}) rotate(${t * 40 + i * 30})`} opacity={Math.sin(p * Math.PI)}><Star r={8 + rnd(i + 2) * 9} fill="#FFDF8E" /></g>; })}</g>
	</g>
);

// Жуынатын бөлме (артқы қабат)
export const Bath: React.FC<{t: number; cam?: number}> = ({t, cam = 0}) => (
	<g>
		<rect x={-500} y={-500} width={W + 1000} height={1760} fill="#4F5C9E" />
		<g transform={`translate(${-cam * 0.5} 0)`} stroke="#6473B8" strokeWidth={4}>{Array.from({length: 13}).map((_, i) => <path key={i} d={`M ${i * 120 - 200} 560 V 1240`} />)}{Array.from({length: 6}).map((_, i) => <path key={i} d={`M -500 ${560 + i * 120} H ${W + 500}`} />)}</g>
		<g transform={`translate(${-cam * 0.5} 0)`}><rect x={-500} y={512} width={W + 1000} height={62} fill="#7A5BA8" stroke={L} strokeWidth={4} />{Array.from({length: 17}).map((_, i) => <g key={i} transform={`translate(${i * 92 - 200} 546) scale(0.5)`}><Motif color="#FFF3CF" sw={8} /></g>)}</g>
		<rect x={-500} y={-500} width={W + 1000} height={1012} fill="#39407E" />
		{/* кішкене терезе */}
		<g transform={`translate(${210 - cam * 0.5} 770)`}><rect x={-110} y={-130} width={220} height={250} rx={110} fill="#E9D3AE" stroke={L} strokeWidth={4} /><clipPath id="bw"><rect x={-92} y={-112} width={184} height={214} rx={92} /></clipPath><g clipPath="url(#bw)"><rect x={-100} y={-120} width={200} height={230} fill="#1A2058" /><NightSky t={t} w={180} h={210} n={14} seed={7} /><g transform="translate(20 -34)"><Moon t={t} r={34} /></g></g></g>
		{/* айна */}
		<g transform={`translate(${760 - cam * 0.6} 790)`}><rect x={-150} y={-190} width={300} height={340} rx={150} fill="#EFC272" stroke={L} strokeWidth={5} /><rect x={-128} y={-168} width={256} height={296} rx={128} fill="#BFD6EE" stroke={L} strokeWidth={3} /><path d="M -70 20 L 40 -120 M -30 60 L 80 -80" stroke="#FFF" strokeWidth={13} strokeLinecap="round" opacity={0.6} /></g>
		<rect x={-500} y={1240} width={W + 1000} height={1200} fill="#8FA0CE" stroke={L} strokeWidth={4} />
		<g transform={`translate(${-cam} 0)`} stroke="#7B8CBE" strokeWidth={5}>{[1330, 1450, 1600, 1790].map((y) => <path key={y} d={`M -500 ${y} H ${W + 500}`} />)}{Array.from({length: 13}).map((_, i) => <path key={i} d={`M ${540 + (i - 6) * 110} 1240 L ${540 + (i - 6) * 260} 1960`} />)}</g>
		<g transform={`translate(${-cam} 0)`}><ellipse cx={420} cy={1350} rx={260} ry={50} fill="#C5A0D6" stroke={L} strokeWidth={4} /><ellipse cx={420} cy={1350} rx={222} ry={36} fill="none" stroke="#FFF3CF" strokeWidth={5} strokeDasharray="16 10" /></g>
	</g>
);
// Қолжуғыш. w: су ағыны 0..1; hand — ағын тиетін биіктік
export const Sink: React.FC<{t: number; w: number; x: number; hy: number}> = ({t, w, x, hy}) => {
	const top = 905;
	return (
		<g transform={`translate(${x} 0)`} strokeLinejoin="round">
			<rect x={-90} y={1100} width={390} height={236} rx={10} fill="#A9744A" stroke={L} strokeWidth={4} /><path d="M 105 1112 V 1326" stroke={L} strokeWidth={4} />{[88, 122].map((k) => <circle key={k} cx={k} cy={1200} r={8} fill="#EFC272" stroke={L} strokeWidth={3} />)}
			<rect x={-106} y={1080} width={422} height={28} rx={8} fill="#F4ECDC" stroke={L} strokeWidth={4} />
			{/* шүмек */}
			<path d={`M 170 1080 V 900 C 170 840 0 830 0 ${top - 8}`} fill="none" stroke={L} strokeWidth={35} /><path d={`M 170 1080 V 900 C 170 840 0 830 0 ${top - 8}`} fill="none" stroke="#EFC272" strokeWidth={27} /><path d="M 176 1060 V 906" stroke="#FFF3CF" strokeWidth={6} strokeLinecap="round" />
			<g transform={`translate(214 1052) rotate(${w * 60 - 30})`}><rect x={-8} y={-30} width={16} height={56} rx={8} fill="#EFC272" stroke={L} strokeWidth={3.5} /></g>
			{/* су */}
			{w > 0 ? (
				<g>
					<path d={`M -11 ${top} C ${-13 + Math.sin(t * 17) * 2} ${lerp(top, hy, 0.5)} -12 ${lerp(top, hy, 0.8)} -15 ${lerp(top, hy, w)} H 15 C 12 ${lerp(top, hy, 0.8)} ${13 + Math.sin(t * 15) * 2} ${lerp(top, hy, 0.5)} 11 ${top} Z`} fill="#A9DBF5" stroke="#5FA3D6" strokeWidth={3} />
					<path d={`M -2 ${top + 6} V ${lerp(top, hy, w)}`} stroke="#FFF" strokeWidth={5} strokeDasharray="22 18" strokeDashoffset={-t * 420} strokeLinecap="round" />
					{w > 0.95 ? Array.from({length: 16}).map((_, i) => { const p = (t * 1.9 + rnd(i)) % 1; const vx = (rnd(i + 5) - 0.5) * 210; return <path key={i} transform={`translate(${vx * p} ${hy - Math.sin(p * Math.PI * 0.72) * (46 + rnd(i) * 40) + p * p * 120}) scale(${0.7 + rnd(i + 2) * 0.7})`} d="M 0 -10 C 7 0 7 8 0 9 C -7 8 -7 0 0 -10 Z" fill="#BFE6FA" stroke="#5FA3D6" strokeWidth={2} opacity={1 - p * 0.6} />; }) : null}
					{w > 0.95 ? [-26, 0, 28].map((k, i) => <path key={k} d={`M ${k} ${hy + 26} V 1046`} stroke="#A9DBF5" strokeWidth={6} strokeDasharray="16 14" strokeDashoffset={-t * 300 - i * 9} strokeLinecap="round" />) : null}
				</g>
			) : null}
			{/* тостаған */}
			<ellipse cy={1034} rx={124} ry={20} fill="#CFE6F2" stroke={L} strokeWidth={4} />
			{w > 0.9 ? [0, 0.5].map((o) => { const p = (t * 0.9 + o) % 1; return <ellipse key={o} cy={1034} rx={20 + p * 86} ry={3 + p * 13} fill="none" stroke="#FFF" strokeWidth={4} opacity={1 - p} />; }) : null}
			<path d="M -124 1034 C -116 1084 -60 1092 0 1092 C 60 1092 116 1084 124 1034 C 90 1062 -90 1062 -124 1034 Z" fill="#FFFDF6" stroke={L} strokeWidth={4} /><g transform="translate(0 1074) scale(0.36)"><Motif color="#7A5BA8" sw={9} /></g>
		</g>
	);
};
export const drop = 'M 0 -34 C 24 -2 26 12 24 18 A 25 25 0 0 1 -24 18 C -26 12 -24 -2 0 -34 Z';
export {clamp01};
