import React from 'react';
import {C, Motif} from '../Safiya';
import {FONT, W, clamp01, lerp, ramp, sp} from '../lib';
import {LOOKS, Person} from '../sadaqa/rig';
import {HeartShape} from '../sadaqa/world';
import {Txt} from '../ashu/world';

const L = C.line;
const CREAM = '#FFF6E2';
const GOLD = '#FFD45C';
export const INK = '#16294A';

// Жылы қонақ бөлме (ashu/world Living негізінде)
export const Home: React.FC<{t: number; cam?: number; id?: string}> = ({t, cam = 0, id = 'h'}) => {
	const wall = '#F9DDB4', wall2 = '#FFF3DC';
	const fl = '#E3BE8B';
	return (
		<g strokeLinejoin="round">
			<defs>
				<linearGradient id={id + 'w'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={wall} /><stop offset="1" stopColor={wall2} /></linearGradient>
			</defs>
			<rect x={-600} y={-600} width={W + 1200} height={1860} fill={`url(#${id}w)`} />
			<g transform={`translate(${-cam * 0.4} 0)`} opacity={0.22}>{Array.from({length: 63}).map((_, i) => <g key={i} transform={`translate(${((i % 9) - 1) * 165 + (Math.floor(i / 9) % 2) * 82} ${-60 + Math.floor(i / 9) * 205}) scale(0.62)`}><Motif color={'#C98A3C'} sw={7} /></g>)}</g>
			{/* терезе */}
			<g transform={`translate(${220 - cam * 0.55} 760)`}>
				<rect x={-160} y={-210} width={320} height={400} rx={22} fill="#FFF9EC" stroke={L} strokeWidth={5} />
				<rect x={-136} y={-186} width={272} height={352} rx={10} fill={'#A9DAF7'} stroke={L} strokeWidth={3.5} />
				<g fill="#FFFFFF" opacity={0.9}>{[0, 1].map((i) => <g key={i} transform={`translate(${((t * (9 + i * 5) + i * 120) % 250) - 125} ${-110 + i * 90})`}><ellipse rx={38 - i * 8} ry={13} /><ellipse cx={14} cy={-10} rx={20} ry={14} /></g>)}</g>
				<path d="M -136 120 C -80 70 -30 130 30 90 C 70 66 110 90 136 80 V 166 H -136 Z" fill={'#A7CF9B'} />
				<path d="M 0 -186 V 166 M -136 -10 H 136" stroke={L} strokeWidth={15} /><path d="M 0 -186 V 166 M -136 -10 H 136" stroke="#FFF9EC" strokeWidth={8} />
				{[-1, 1].map((s) => <path key={s} transform={`scale(${s} 1)`} d={`M 90 -226 H 196 V ${212} C 180 220 160 220 ${148 + Math.sin(t * 1.1) * 5} 212 C 158 60 140 -80 90 -226 Z`} fill={'#B9473F'} stroke={L} strokeWidth={4} />)}
				<rect x={-214} y={-244} width={428} height={20} rx={10} fill="#D9A95C" stroke={L} strokeWidth={4} />
			</g>
			{/* сөре мен ою жақтау */}
			<g transform={`translate(${872 - cam * 0.55} 790)`}>
				<rect x={-92} y={-150} width={184} height={184} rx={14} fill="#D9A95C" stroke={L} strokeWidth={5} /><rect x={-72} y={-130} width={144} height={144} rx={8} fill={CREAM} stroke={L} strokeWidth={3} /><g transform="translate(0 -50) scale(1.15)"><Motif color="#C9962E" sw={7} /></g>
				<rect x={-126} y={96} width={252} height={18} rx={6} fill="#C58E4E" stroke={L} strokeWidth={4} />
				<path d="M -92 94 V 40 H -64 V 94 Z" fill="#5FAFE6" stroke={L} strokeWidth={3.5} /><path d="M -64 94 V 28 H -38 V 94 Z" fill="#F2B04E" stroke={L} strokeWidth={3.5} /><path d="M -36 94 L -20 38 L 4 45 L -12 94 Z" fill="#7DB46C" stroke={L} strokeWidth={3.5} />
				<g transform="translate(68 94)"><path d="M -24 -34 H 24 L 18 0 H -18 Z" fill="#FFFDF6" stroke={L} strokeWidth={3.5} />{[-34, 0, 34].map((a) => <path key={a} transform={`translate(0 -34) rotate(${a + Math.sin(t * 1.5 + a) * 3})`} d="M 0 0 C -16 -22 -12 -46 0 -58 C 12 -46 16 -22 0 0 Z" fill="#6FA96A" stroke={L} strokeWidth={3} />)}</g>
			</g>
			<rect x={-600} y={1232} width={W + 1200} height={30} fill={'#FFFFFF'} stroke={L} strokeWidth={4} />
			<rect x={-600} y={1262} width={W + 1200} height={1300} fill={fl} />
			<g stroke={'#CDA36C'} strokeWidth={5}>{[1330, 1420, 1530, 1670, 1830].map((y) => <path key={y} d={`M -600 ${y} H ${W + 600}`} />)}</g>
			<g transform={`translate(${-cam} 0)`}>
				<ellipse cx={540} cy={1440} rx={540} ry={130} fill={'#A83A38'} stroke={L} strokeWidth={4} /><ellipse cx={540} cy={1440} rx={490} ry={110} fill="none" stroke={GOLD} strokeWidth={6} /><ellipse cx={540} cy={1440} rx={340} ry={70} fill={'#D8785F'} />
				{[-415, 415].map((x) => <g key={x} transform={`translate(${540 + x} 1440) scale(0.8 0.55)`}><Motif color="#FFF6E2" sw={8} /></g>)}
			</g>
		</g>
	);
};

export const SofaBack: React.FC<{y: number}> = ({y}) => (
	<g strokeLinejoin="round" stroke={L} strokeWidth={4.5}>
		{[230, 960].map((k) => <path key={k} d={`M ${k - 14} 1270 L ${k - 7} 1322 H ${k + 7} L ${k + 14} 1270 Z`} fill="#A9744A" />)}
		<path d={`M 160 ${y + 40} V ${y - 190} C 160 ${y - 250} 200 ${y - 262} 250 ${y - 262} H 940 C 990 ${y - 262} 1030 ${y - 250} 1030 ${y - 190} V ${y + 40} Z`} fill="#6E9A7C" />
		<path d={`M 595 ${y - 258} V ${y - 10}`} stroke="#557F63" strokeWidth={6} />{[380, 810].map((x) => <g key={x} stroke="none" transform={`translate(${x} ${y - 160}) scale(1.1)`}><Motif color="#FFF6E2" sw={7} /></g>)}
		<path d={`M 130 ${y - 14} H 1060 V 1180 H 130 Z`} fill="#93B898" />
	</g>
);
export const SofaFront: React.FC<{y: number}> = ({y}) => (
	<g strokeLinejoin="round" stroke={L} strokeWidth={4.5}>
		<path d={`M 170 ${y + 8} C 380 ${y + 18} 810 ${y + 18} 1020 ${y + 8} V 1194 H 170 Z`} fill="#93B898" /><path d={`M 595 ${y + 16} V 1190`} stroke="#6E9A7C" strokeWidth={5} />
		<rect x={130} y={1190} width={930} height={84} rx={18} fill="#6E9A7C" />
		{[-1, 1].map((s) => <path key={s} transform={`translate(595 0) scale(${s} 1)`} d={`M 418 ${y - 60} C 418 ${y - 108} 500 ${y - 108} 500 ${y - 60} V 1274 H 418 Z`} fill="#82AB89" />)}
	</g>
);


export const Piala: React.FC<{t?: number; steam?: boolean; s?: number}> = ({t = 0, steam, s = 1}) => (
	<g transform={`scale(${s})`}>
		{steam ? [-10, 10].map((x, i) => { const p = (t * 0.5 + i * 0.5) % 1; return <path key={i} transform={`translate(${x} ${-34 - p * 46})`} opacity={Math.sin(p * Math.PI) * 0.8} d="M 0 0 C -12 -12 12 -20 0 -34" fill="none" stroke="#FFF" strokeWidth={7} strokeLinecap="round" />; }) : null}
		<path d="M -36 -30 H 36 C 34 4 18 18 0 18 C -18 18 -34 4 -36 -30 Z" fill="#FFFDF6" stroke={L} strokeWidth={4} strokeLinejoin="round" /><ellipse cy={-30} rx={36} ry={9} fill="#B86A34" stroke={L} strokeWidth={4} /><path d="M -29 -8 C -10 2 10 2 29 -8" fill="none" stroke="#3E6FA8" strokeWidth={6} />
	</g>
);
export const Teapot: React.FC = () => (
	<g stroke={L} strokeWidth={4.5} strokeLinejoin="round"><path d="M 58 -56 C 110 -76 112 -4 56 -12" fill="none" strokeWidth={20} /><path d="M 58 -56 C 110 -76 112 -4 56 -12" fill="none" stroke="#FFFDF6" strokeWidth={11} /><path d="M -56 -20 C -86 -26 -86 -66 -112 -80 L -92 -92 C -66 -80 -62 -60 -46 -58 Z" fill="#FFFDF6" /><path d="M -66 -40 C -66 -92 66 -92 66 -40 C 66 -4 40 10 0 10 C -40 10 -66 -4 -66 -40 Z" fill="#FFFDF6" /><path d="M -40 -78 C -30 -98 30 -98 40 -78 Z" fill="#3E6FA8" /><circle cy={-98} r={9} fill={GOLD} /><g stroke="none" transform="translate(0 -34) scale(0.78)"><Motif color="#3E6FA8" sw={8} /></g></g>
);
export const Baursaks: React.FC = () => (
	<g stroke={L} strokeWidth={4} strokeLinejoin="round">{[[-52, -26], [-18, -32], [18, -32], [52, -26], [-34, -54], [2, -60], [36, -54], [-12, -82], [18, -80]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><ellipse rx={24} ry={19} fill="#E0A04C" /><path d="M -12 -6 C -4 -13 8 -12 13 -5" stroke="#F6CE8A" strokeWidth={5} fill="none" strokeLinecap="round" /></g>)}<path d="M -92 -22 H 92 C 84 12 46 22 0 22 C -46 22 -84 12 -92 -22 Z" fill="#B9473F" /><path d="M -76 -4 C -30 10 30 10 76 -4" fill="none" stroke={GOLD} strokeWidth={6} /></g>
);
export const Dish: React.FC<{r?: number; dirt?: number}> = ({r = 58, dirt = 0}) => <g><circle r={r} fill="#FFFDF6" stroke={L} strokeWidth={4.5} /><circle r={r * 0.66} fill="none" stroke="#3E6FA8" strokeWidth={4} /><g opacity={dirt} fill="#C98A3C"><ellipse cx={-10} cy={8} rx={18} ry={11} /><circle cx={18} cy={-14} r={8} /></g></g>;

// Ас үй. back: артқы үстел (ошақ пен шәйнек)
export const Kitchen: React.FC<{t: number; cam?: number; back?: boolean; id?: string}> = ({t, cam = 0, back, id = 'k'}) => (
	<g strokeLinejoin="round">
		<defs><linearGradient id={id + 'w'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F6D3A4" /><stop offset="1" stopColor="#FFF0D6" /></linearGradient></defs>
		<rect x={-600} y={-600} width={W + 1200} height={1860} fill={`url(#${id}w)`} />
		<g transform={`translate(${-cam * 0.4} 0)`}>
			<rect x={-600} y={890} width={W + 1200} height={345} fill="#FFF9EC" />
			<g stroke="#EBCB9A" strokeWidth={4}>{[890, 976, 1062, 1148].map((y) => <path key={y} d={`M -600 ${y} H 1700`} />)}{Array.from({length: 27}).map((_, i) => <path key={i} d={`M ${-600 + i * 86} 890 V 1235`} />)}</g>
			{Array.from({length: 9}).map((_, i) => <g key={i} transform={`translate(${-127 + i * 172} 1019) scale(0.42)`}><Motif color="#C9574A" sw={9} /></g>)}
		</g>
		<g transform={`translate(${-cam * 0.55} 0)`} stroke={L} strokeWidth={4.5}>
			{/* терезе */}
			<g transform="translate(850 700)"><rect x={-150} y={-170} width={300} height={330} rx={18} fill="#FFFDF6" /><rect x={-128} y={-148} width={256} height={286} rx={8} fill="#BFE3F2" /><path d="M -128 80 C -60 30 0 100 60 60 C 90 44 110 60 128 54 V 138 H -128 Z" fill="#A7CF9B" stroke="none" /><circle cx={64} cy={-86} r={26} fill={GOLD} stroke="none" /><path d="M 0 -148 V 138" strokeWidth={14} /><path d="M 0 -148 V 138" stroke="#FFFDF6" strokeWidth={7} /><path d={`M -164 -186 H 164 V -96 C 130 ${-72 + Math.sin(t) * 5} 96 -72 82 -96 C 60 -72 24 -72 0 -96 C -24 -72 -60 -72 -82 -96 C -96 -72 -130 -72 -164 -96 Z`} fill="#B9473F" /><path d="M -164 -118 H 164" stroke={GOLD} strokeWidth={5} /></g>
			{/* сөре */}
			<g transform="translate(205 0)"><rect x={-170} y={760} width={340} height={20} rx={6} fill="#B97A45" />{[-124, -58].map((x) => <g key={x} transform={`translate(${x} 742)`}><Piala s={0.8} /></g>)}<g transform="translate(26 706)"><circle r={50} fill="#FFFDF6" /><circle r={32} fill="none" stroke="#C9574A" strokeWidth={5} /></g><path d="M 92 758 V 690 H 146 V 758 Z" fill="#6E9A7C" /><path d="M 88 690 V 674 H 150 V 690 Z" fill="#B97A45" /></g>
		</g>
		<rect x={-600} y={1232} width={W + 1200} height={30} fill="#FFFDF6" stroke={L} strokeWidth={4} />
		<rect x={-600} y={1262} width={W + 1200} height={1300} fill="#DDB07C" />
		<g stroke="#C99860" strokeWidth={5}>{[1340, 1440, 1570, 1730, 1910].map((y) => <path key={y} d={`M -600 ${y} H 1700`} />)}{Array.from({length: 15}).map((_, i) => <path key={i} d={`M ${540 + (i - 7) * 130} 1262 L ${540 + (i - 7) * 330} 2100`} />)}</g>
		{back ? <g transform={`translate(${-cam * 0.8} 0)`} stroke={L} strokeWidth={4.5}><path d="M -400 1076 H 1500 V 1318 H -400 Z" fill="#7FA68A" />{[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(${20 + i * 262} 1106)`}><rect width={230} height={186} rx={10} fill="#93B898" /><path d="M 85 22 H 145" strokeWidth={9} strokeLinecap="round" /></g>)}<rect x={-400} y={1050} width={1900} height={30} fill="#FFF6E2" /><g transform="translate(200 1044)"><Teapot /></g></g> : null}
	</g>
);
// Алдыңғы үстел (шұңғылша): y=1130
export const Counter: React.FC<{t: number; foam: number}> = ({t, foam}) => (
	<g stroke={L} strokeWidth={4.5} strokeLinejoin="round">
		<rect x={-300} y={1150} width={1700} height={1000} fill="#7FA68A" />
		{[-1, 0, 1, 2].map((i) => <g key={i} transform={`translate(${-8 + i * 370} 1196)`}><rect width={340} height={330} rx={14} fill="#93B898" /><rect x={26} y={26} width={288} height={278} rx={10} fill="none" stroke="#7FA68A" /><path d="M 130 52 H 210" strokeWidth={11} strokeLinecap="round" /></g>)}
		<rect x={-300} y={1118} width={1700} height={44} fill="#FFF6E2" />
		<path d="M 520 1112 H 940 L 926 1150 C 900 1176 560 1176 534 1150 Z" fill="#C9D3DA" />
		<g stroke="#D8C6A6" strokeWidth={2.5} opacity={foam}>{Array.from({length: 17}).map((_, i) => <circle key={i} cx={552 + i * 22.5} cy={1112 - Math.sin((i / 16) * Math.PI) * 20 + Math.sin(t * 2.4 + i * 2) * 4} r={19 + ((i * 7) % 5) * 3} fill="#FFFFFF" />)}</g>
	</g>
);
export const Soap: React.FC<{t: number; o: number; x: number; y: number; n?: number}> = ({t, o, x, y, n = 14}) => <g opacity={o}>{Array.from({length: n}).map((_, i) => { const p = (t * (0.22 + (i % 4) * 0.05) + i * 0.37) % 1; const r = 8 + ((i * 5) % 7) * 3; return <g key={i} transform={`translate(${x + (((i * 83) % 400) - 200) + Math.sin(t * 2 + i) * 18} ${y - p * 480})`} opacity={Math.sin(p * Math.PI)}><circle r={r} fill="#E4F5FF" fillOpacity={0.6} stroke="#8FC4E4" strokeWidth={3} /><path d={`M ${-r * 0.5} ${-r * 0.2} A ${r * 0.55} ${r * 0.55} 0 0 1 0 ${-r * 0.55}`} stroke="#FFF" strokeWidth={4} fill="none" strokeLinecap="round" /></g>; })}</g>;

// Мәтінді хабарлама бұлты
export const Msg: React.FC<{w: number; h?: number; mine?: boolean; children?: React.ReactNode; c?: string}> = ({w, h = 74, mine, children, c}) => <g><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill={c ?? (mine ? '#5FAFE6' : '#FFFFFF')} stroke={L} strokeWidth={4} />{children}</g>;
export const Laugh: React.FC<{r?: number}> = ({r = 30}) => <g><circle r={r} fill={GOLD} stroke={L} strokeWidth={4} /><path d={`M ${-r * 0.55} ${-r * 0.15} q ${r * 0.18} ${-r * 0.32} ${r * 0.36} 0 M ${r * 0.2} ${-r * 0.15} q ${r * 0.18} ${-r * 0.32} ${r * 0.36} 0`} fill="none" stroke={L} strokeWidth={4} strokeLinecap="round" /><path d={`M ${-r * 0.5} ${r * 0.12} H ${r * 0.5} C ${r * 0.4} ${r * 0.75} ${-r * 0.4} ${r * 0.75} ${-r * 0.5} ${r * 0.12} Z`} fill="#8E2F28" stroke={L} strokeWidth={3} /></g>;
const Handset: React.FC<{rot: number}> = ({rot}) => <path transform={`rotate(${rot})`} d="M -34 -12 C -20 -28 20 -28 34 -12 C 38 -4 36 8 30 12 L 16 8 L 14 -4 C 6 -8 -6 -8 -14 -4 L -16 8 L -30 12 C -36 8 -38 -4 -34 -12 Z" fill="#FFF" />;
// Үлкен телефон: достар чаты / «Анам» қоңырауы
export const BigPhone: React.FC<{t: number; at: number[]; call: number; press: number; ring: number}> = ({t, at, call, press, ring}) => {
	const items: [string, number, boolean][] = [['Не істеп отырсың?', 352, false], ['Видео көріп жатырмын', 412, true], ['Мынаны қарашы', 312, false], ['', 96, true], ['Кешке ойнаймыз ба?', 380, false], ['Иә, кеттік!', 226, true]];
	const n = at.filter((a) => t >= a).length;
	const scroll = Math.max(0, n - 5) * 98 * ramp(t, at[Math.max(0, n - 1)] ?? 0, (at[Math.max(0, n - 1)] ?? 0) + 0.25);
	return (
		<g transform={`translate(${Math.sin(t * 40) * 4 * ring} 0) rotate(${Math.sin(t * 34) * 0.9 * ring})`}>
			<rect x={-250} y={-440} width={500} height={880} rx={66} fill="#22304D" stroke={L} strokeWidth={5} />
			<clipPath id="bp"><rect x={-233} y={-423} width={466} height={846} rx={48} /></clipPath>
			<g clipPath="url(#bp)">
				<rect x={-233} y={-423} width={466} height={846} fill="#EAF5FD" />
				<g transform={`translate(0 ${-scroll})`}>{items.map(([tx, w, mine], i) => { const k = sp(t, at[i], 11, 200); return k > 0.001 ? <g key={i} transform={`translate(${mine ? 212 - w / 2 : -212 + w / 2} ${-250 + i * 98}) scale(${k})`}><Msg w={w} mine={mine}>{tx ? <Txt size={26} fill={mine ? '#FFF' : INK}>{tx}</Txt> : <Laugh r={27} />}</Msg></g> : null; })}</g>
				<rect x={-233} y={-423} width={466} height={116} fill="#FFF" /><path d="M -233 -307 H 233" stroke="#D9E4EE" strokeWidth={4} /><circle cx={-172} cy={-352} r={32} fill="#93B898" stroke={L} strokeWidth={4} /><g transform="translate(-172 -352)"><Txt size={32}>Д</Txt></g><text x={-122} y={-339} fontFamily={FONT} fontWeight={900} fontSize={36} fill={INK}>Достар</text>
				{call > 0.001 ? (
					<g transform={`translate(0 ${(1 - call) * -860})`}>
						<rect x={-233} y={-423} width={466} height={846} fill="#7A2F36" /><circle cy={-130} r={330} fill="#B9574F" opacity={0.6} />
						{[0, 1].map((i) => { const p = (t * 0.9 + i / 2) % 1; return <circle key={i} cy={-150} r={118 + p * 90} fill="none" stroke="#FFE7B8" strokeWidth={8} opacity={(1 - p) * 0.8} />; })}
						<clipPath id="av"><circle cy={-150} r={114} /></clipPath><circle cy={-150} r={114} fill="#FFE9C4" />
						<g clipPath="url(#av)"><Person who={LOOKS.ana} x={0} gy={-70 + 0.86 * (225 + 252.16 + 30)} s={0.86} t={t} noShadow mood={0.9} /></g>
						<circle cy={-150} r={114} fill="none" stroke={GOLD} strokeWidth={9} />
						<g transform="translate(0 26)"><Txt size={78}>Анам</Txt></g><g transform="translate(0 96)"><Txt size={29} fill="#FFE7B8">қоңырау шалып тұр…</Txt></g>
						<g transform={`translate(-118 262) scale(${1 - press * 0.2})`}><circle r={66} fill="#E5483E" stroke="#FFF" strokeWidth={6} /><Handset rot={0} /></g><g transform={`translate(118 262) scale(${1 + 0.06 * Math.sin(t * 12)})`}><circle r={66} fill="#4DAF5B" stroke="#FFF" strokeWidth={6} /><Handset rot={-135} /></g>
						<g transform="translate(-118 360)"><Txt size={31}>Кейін</Txt></g><g transform="translate(118 360)"><Txt size={31}>Қабылдау</Txt></g>
					</g>
				) : null}
			</g>
			<rect x={-65} y={-414} width={130} height={22} rx={11} fill="#22304D" />
		</g>
	);
};
// Дөңгелектен жүрекке ауысатын пішін
export const morph = (k: number, r: number) => 'M ' + Array.from({length: 72}).map((_, i) => { const a = (i / 72) * Math.PI * 2; const hx = (16 * Math.sin(a) ** 3) / 13.2, hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 13.2; return `${(lerp(Math.sin(a), hx, k) * r).toFixed(1)} ${(lerp(-Math.cos(a), hy, k) * r).toFixed(1)}`; }).join(' L ') + ' Z';
export const Icon: React.FC<{i: number}> = ({i}) => (
	<g stroke={L} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round">
		<circle r={92} fill="#FFFDF6" stroke={GOLD} strokeWidth={10} /><circle r={98} fill="none" strokeWidth={4} />
		{i === 0 ? <g><path d="M -54 -6 C -54 -44 54 -44 54 -6 V 24 H -54 Z" fill="#6E9A7C" /><path d="M -64 0 C -64 -16 -42 -16 -42 0 V 12 H 42 V 0 C 42 -16 64 -16 64 0 V 40 H -64 Z" fill="#93B898" /></g> : null}
		{i === 1 ? <g><path d="M -56 -44 H 56 V 22 H -10 L -32 46 V 22 H -56 Z" fill="#5FAFE6" /><g stroke="none" transform="translate(0 -11)"><Txt size={58}>?</Txt></g></g> : null}
		{i === 2 ? <g transform="scale(0.86)"><Dish r={56} /><g fill="#E4F5FF" strokeWidth={4}><circle cx={-44} cy={36} r={18} /><circle cx={-14} cy={50} r={14} /><circle cx={46} cy={-44} r={13} /></g></g> : null}
		{i === 3 ? <HeartShape s={1.05} /> : null}
	</g>
);
// Қала мен ауыл көрінісі
export const City: React.FC<{t: number}> = ({t}) => (
	<g><defs><linearGradient id="cy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4A4A86" /><stop offset="0.55" stopColor="#D9807A" /><stop offset="1" stopColor="#FFC98A" /></linearGradient></defs><rect x={-300} width={1700} height={1300} fill="url(#cy)" />
		{[[-90, 700, 150], [50, 560, 130], [190, 760, 140], [340, 610, 120], [470, 720, 150], [620, 640, 140]].map(([x, y, w], i) => <g key={i}><rect x={x} y={y} width={w} height={1300 - y} fill={i % 2 ? '#3B3F6E' : '#50507F'} stroke={L} strokeWidth={4} />{Array.from({length: 24}).map((_, j) => <rect key={j} x={x + 18 + (j % 3) * ((w - 24) / 3)} y={y + 28 + Math.floor(j / 3) * 62} width={20} height={30} fill={(i * 7 + j * 5) % 4 && Math.sin(t * 0.8 + i + j * 3) > -0.92 ? '#FFD98A' : '#6A6A98'} />)}</g>)}
		<rect x={-300} y={1250} width={1700} height={900} fill="#8C7A86" /><rect x={-300} y={1250} width={1700} height={26} fill="#C9B3AC" stroke={L} strokeWidth={4} /></g>
);
export const Aul: React.FC<{t: number}> = ({t}) => (
	<g><defs><linearGradient id="au" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F9B36B" /><stop offset="1" stopColor="#FFF0C9" /></linearGradient></defs><rect x={-300} width={1700} height={1300} fill="url(#au)" /><circle cx={960} cy={640} r={70} fill="#FFF3C4" />
		<path d="M 300 1010 L 520 700 L 640 850 L 800 640 L 980 860 L 1100 740 L 1300 1010 Z" fill="#A98BA6" stroke={L} strokeWidth={4} strokeLinejoin="round" /><path d="M 800 640 L 750 708 L 786 696 L 806 722 L 838 700 L 858 712 Z M 520 700 L 482 754 L 516 740 L 544 756 L 556 744 Z" fill="#FFF" />
		<path d="M 200 1010 C 500 950 900 960 1400 1000 V 1300 H 200 Z" fill="#B9C77E" />
		<g stroke={L} strokeWidth={4.5} strokeLinejoin="round"><rect x={640} y={960} width={330} height={250} fill="#FFF6E2" /><path d="M 600 970 L 700 850 H 910 L 1010 970 Z" fill="#B9473F" /><rect x={690} y={1020} width={90} height={90} fill="#FFD98A" /><path d="M 735 1020 V 1110 M 690 1065 H 780" /><path d="M 870 850 V 800 H 904 V 850" fill="#C98A5C" /></g>
		{[0, 1, 2].map((i) => { const p = (t * 0.3 + i / 3) % 1; return <circle key={i} cx={888 + p * 40} cy={790 - p * 100} r={12 + p * 16} fill="#FFF" opacity={(1 - p) * 0.6} />; })}
		<rect x={200} y={1210} width={1300} height={900} fill="#9DB868" /><path d="M 200 1210 C 500 1196 900 1200 1400 1210" stroke={L} strokeWidth={4} fill="none" /></g>
);
void clamp01;
