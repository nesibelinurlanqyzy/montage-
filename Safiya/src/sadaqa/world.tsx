import React from 'react';
import {C, Motif} from '../Safiya';
import {BeigeBg, FONT, OrnamentBand, W, clamp01, lerp, ramp, sp} from '../lib';

const L = C.line;
export const rnd = (i: number) => {
	const v = Math.sin(i * 127.1 + 3.7) * 43758.5453;
	return v - Math.floor(v);
};
// Шексіз қайталанатын parallax қатары
const Row: React.FC<{cam: number; k: number; step: number; children: (i: number) => React.ReactNode; y?: number}> = ({cam, k, step, children, y = 0}) => {
	const off = cam * k;
	const i0 = Math.floor((off - 300) / step);
	const n = Math.ceil((W + 700) / step) + 1;
	return <g>{Array.from({length: n}).map((_, j) => <g key={i0 + j} transform={`translate(${(i0 + j) * step - off} ${y})`}>{children(i0 + j)}</g>)}</g>;
};

export const Tree: React.FC<{t: number; i: number; s?: number; blossom?: boolean; dusk?: boolean}> = ({t, i, s = 1, blossom, dusk}) => {
	const c1 = blossom ? '#F6BFCB' : dusk ? '#B9A64C' : '#7DB46C';
	const c2 = blossom ? '#EFA3B5' : dusk ? '#9C8A38' : '#659C57';
	const a = Math.sin(t * 1.1 + i) * 1.4;
	return (
		<g transform={`scale(${s})`}>
			<path d="M -16 0 C -10 -80 -12 -140 -8 -200 L 12 -200 C 12 -140 14 -80 20 0 Z" fill="#8A5A3C" stroke={L} strokeWidth={4} />
			<path d="M 2 -150 L 44 -205" stroke={L} strokeWidth={12} strokeLinecap="round" /><path d="M 2 -150 L 44 -205" stroke="#8A5A3C" strokeWidth={6} strokeLinecap="round" />
			<g transform={`rotate(${a} 0 -180)`}>
				<path d="M -120 -220 C -160 -290 -110 -350 -60 -340 C -40 -410 60 -410 76 -345 C 136 -350 160 -270 112 -225 C 90 -180 -80 -180 -120 -220 Z" fill={c1} stroke={L} strokeWidth={4} />
				<path d="M -100 -225 C -70 -200 60 -196 100 -232 C 80 -192 -70 -190 -100 -225 Z" fill={c2} />
				{[[-60, -290], [10, -340], [70, -280], [-10, -260]].map(([x, y], j) => <path key={j} d={`M ${x - 18} ${y} C ${x - 10} ${y + 12} ${x + 10} ${y + 12} ${x + 18} ${y}`} fill="none" stroke={c2} strokeWidth={6} strokeLinecap="round" />)}
			</g>
		</g>
	);
};

const Cloud: React.FC<{s?: number; c?: string}> = ({s = 1, c = '#FFFFFF'}) => <path transform={`scale(${s})`} d="M -90 20 C -120 16 -118 -22 -84 -22 C -80 -60 -24 -66 -10 -38 C 10 -62 60 -50 60 -18 C 96 -20 100 18 72 20 Z" fill={c} opacity={0.9} />;

const Flower: React.FC<{c: string; a: number}> = ({c, a}) => (
	<g transform={`rotate(${a})`}>
		<path d="M 0 0 L 0 -30" stroke="#4E8A48" strokeWidth={5} strokeLinecap="round" />
		{[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx={0} cy={-9} rx={6} ry={9} transform={`translate(0 -34) rotate(${r})`} fill={c} />)}
		<circle cy={-34} r={5} fill="#F6CF55" />
	</g>
);

const Lamp: React.FC = () => (
	<g>
		<rect x={-6} y={-420} width={12} height={420} fill="#4C5A5E" stroke={L} strokeWidth={3.5} />
		<path d="M -30 -420 L -20 -486 L 20 -486 L 30 -420 Z" fill="#FFEBAE" stroke={L} strokeWidth={4} strokeLinejoin="round" />
		<path d="M -28 -486 L 28 -486 L 0 -512 Z" fill="#4C5A5E" stroke={L} strokeWidth={4} strokeLinejoin="round" />
		<rect x={-16} y={-14} width={32} height={14} fill="#4C5A5E" stroke={L} strokeWidth={3.5} />
	</g>
);

const Mountains: React.FC<{c1: string; c2: string}> = ({c1, c2}) => (
	<g>
		<path d="M -100 0 L 90 -230 L 200 -120 L 350 -330 L 520 -130 L 620 -210 L 800 0 Z" fill={c1} />
		<path d="M 350 -330 L 300 -262 L 335 -276 L 356 -250 L 384 -272 L 404 -264 Z M 90 -230 L 52 -184 L 84 -194 L 106 -176 L 132 -188 Z M 620 -210 L 584 -182 L 612 -188 L 632 -174 L 650 -180 Z" fill={c2} />
	</g>
);
const Yurt: React.FC = () => (
	<g>
		<path d="M -70 0 L -70 -50 C -50 -100 50 -100 70 -50 L 70 0 Z" fill="#FBF3E2" stroke={L} strokeWidth={3.5} />
		<path d="M -70 -46 L 70 -46" stroke="#7B2C35" strokeWidth={9} /><path d="M -70 -46 L 70 -46" stroke={C.gold} strokeWidth={2.5} strokeDasharray="8 6" />
		<rect x={-16} y={-40} width={32} height={40} fill="#A86F45" stroke={L} strokeWidth={3} />
	</g>
);

type Tone = 'spring' | 'gold' | 'fresh';
const TONES: Record<Tone, {sky: [string, string]; m1: string; m2: string; h1: string; h2: string; grass: string; path: string; edge: string; sun: string}> = {
	spring: {sky: ['#BFE4F3', '#FDF3DC'], m1: '#B4CFD9', m2: '#FFFFFF', h1: '#B5D69A', h2: '#99C67F', grass: '#86BB6C', path: '#F0DDB6', edge: '#D9BF8C', sun: '#FFE08A'},
	gold: {sky: ['#FBD9A0', '#FFF2D6'], m1: '#E3BC92', m2: '#FFF3DD', h1: '#D9C376', h2: '#C8B25F', grass: '#B3AE58', path: '#F3DDB4', edge: '#D3B57F', sun: '#FFF0B8'},
	fresh: {sky: ['#CDEBE3', '#FFF6DF'], m1: '#A9CFC9', m2: '#FFFFFF', h1: '#A3D0A0', h2: '#83BB84', grass: '#73AE70', path: '#EADBBD', edge: '#CDB88D', sun: '#FFE08A'},
};
const Sky: React.FC<{id: string; a: string; b: string; sun: string; t: number; cam: number}> = ({id, a, b, sun, t, cam}) => (
	<g>
		<defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
		<rect x={-400} y={-400} width={W + 800} height={1700} fill={`url(#${id})`} />
		<g transform={`translate(${880 - cam * 0.03} 560)`}>
			<circle r={120 + Math.sin(t * 2) * 6} fill={sun} opacity={0.25} /><circle r={84} fill={sun} opacity={0.5} /><circle r={58} fill={sun} />
		</g>
		{[[180, 520, 1.1], [700, 640, 0.8], [1080, 470, 1], [-120, 690, 0.7]].map(([x, y, s], i) => (
			<g key={i} transform={`translate(${((x + t * 14 - cam * 0.06 + 3000) % 1500) - 200} ${y})`}><Cloud s={s} /></g>
		))}
	</g>
);

export const Park: React.FC<{t: number; cam?: number; tone?: Tone; blossom?: boolean}> = ({t, cam = 0, tone = 'spring', blossom = false}) => {
	const c = TONES[tone];
	return (
		<g>
			<Sky id={'sky' + tone} a={c.sky[0]} b={c.sky[1]} sun={c.sun} t={t} cam={cam} />
			<Row cam={cam} k={0.1} step={700} y={1020}>{() => <Mountains c1={c.m1} c2={c.m2} />}</Row>
			<Row cam={cam} k={0.22} step={620} y={1050}>{(i) => <g><path d="M -340 160 C -200 -80 160 -90 340 160 Z" fill={c.h1} />{i % 2 ? <g transform="translate(120 -10) scale(0.7)"><Yurt /></g> : null}</g>}</Row>
			<Row cam={cam} k={0.42} step={300} y={1150}>{(i) => <g transform={`translate(${rnd(i) * 80} ${rnd(i + 9) * 16})`}><Tree t={t} i={i} s={0.62 + rnd(i + 3) * 0.2} blossom={blossom && i % 2 === 0} dusk={tone === 'gold'} /></g>}</Row>
			<rect x={-400} y={1120} width={W + 800} height={1200} fill={c.h2} />
			<Row cam={cam} k={0.7} step={760} y={1200}>{(i) => <g><g transform={`translate(${rnd(i + 5) * 120} 0)`}><Tree t={t} i={i + 5} s={1.28} blossom={blossom} dusk={tone === 'gold'} /></g><g transform="translate(400 0)"><Lamp /></g></g>}</Row>
			<path d={`M -400 1196 H ${W + 400} V 2320 H -400 Z`} fill={c.grass} />
			<Row cam={cam} k={1} step={170} y={1222}>{(i) => <g transform={`translate(${rnd(i) * 120} ${rnd(i + 1) * 20})`}><Flower c={['#FFFFFF', '#F6BFCB', '#F9D66B', '#C6A5E0'][Math.floor(rnd(i + 2) * 4)]} a={Math.sin(t * 1.6 + i) * 6} /></g>}</Row>
			<rect x={-400} y={1240} width={W + 800} height={330} fill={c.path} stroke={L} strokeWidth={4} />
			<rect x={-400} y={1240} width={W + 800} height={14} fill={c.edge} /><rect x={-400} y={1550} width={W + 800} height={20} fill={c.edge} />
			<Row cam={cam} k={1} step={210} y={1300}>{(i) => <g stroke={c.edge} strokeWidth={6} strokeLinecap="round"><path d={`M ${rnd(i) * 100} ${20 + rnd(i + 4) * 40} h 46`} /><path d={`M ${90 + rnd(i + 7) * 60} ${150 + rnd(i + 2) * 60} h 30`} /></g>}</Row>
			<rect x={-400} y={1570} width={W + 800} height={800} fill={c.grass} />
			<Row cam={cam} k={1.15} step={190} y={1660}>{(i) => <g transform={`translate(${rnd(i + 11) * 100} ${rnd(i + 12) * 190}) scale(1.5)`}><Flower c={['#FFFFFF', '#F6BFCB', '#F9D66B'][Math.floor(rnd(i + 13) * 3)]} a={Math.sin(t * 1.4 + i) * 7} /></g>}</Row>
		</g>
	);
};

const House: React.FC<{i: number}> = ({i}) => {
	const cols = [['#F2C6A0', '#D79C72'], ['#BFD8CF', '#8FB3A6'], ['#F4DDA6', '#D4B569'], ['#D9C3DC', '#B094B6']][((i % 4) + 4) % 4];
	const h = 420 + rnd(i) * 170;
	const shop = ((i % 3) + 3) % 3 === 0;
	return (
		<g>
			<rect x={0} y={-h} width={330} height={h} fill={cols[0]} stroke={L} strokeWidth={4} />
			<rect x={-12} y={-h - 22} width={354} height={30} fill={cols[1]} stroke={L} strokeWidth={4} />
			<g transform={`translate(0 ${-h + 40})`} opacity={0.8}>{[55, 165, 275].map((x) => <g key={x} transform={`translate(${x} 0) scale(0.42)`}><Motif color={cols[1]} sw={9} /></g>)}</g>
			{Array.from({length: Math.floor((h - 270) / 120)}).map((_, r) => [50, 190].map((x) => (
				<g key={r + '-' + x} transform={`translate(${x} ${-h + 76 + r * 120})`}>
					<rect width={90} height={88} rx={8} fill="#D9F0F7" stroke={L} strokeWidth={4} /><path d="M 45 0 V 88 M 0 44 H 90" stroke={L} strokeWidth={3} /><path d="M 10 34 L 34 8" stroke="#FFF" strokeWidth={6} strokeLinecap="round" />
					<rect x={-6} y={86} width={102} height={12} fill={cols[1]} stroke={L} strokeWidth={3} />
				</g>
			)))}
			{shop ? (
				<g>
					<rect x={30} y={-150} width={270} height={150} fill="#EAF6F8" stroke={L} strokeWidth={4} />
					{[0, 1, 2, 3, 4, 5].map((k) => <path key={k} d={`M ${20 + k * 48.5} -200 h 48.5 v 44 a 24 22 0 0 1 -48.5 0 Z`} fill={k % 2 ? '#FFF7E8' : '#7B2C35'} stroke={L} strokeWidth={3.5} />)}
					<text x={165} y={-208} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={L}>ДҮКЕН</text>
					<g transform="translate(90 -50)">{[0, 34, 68].map((x, k) => <circle key={x} cx={x} cy={0} r={16} fill={['#D9534F', '#E9A23B', '#7DB46C'][k]} stroke={L} strokeWidth={3} />)}<rect x={-26} y={14} width={120} height={34} fill="#A86F45" stroke={L} strokeWidth={3.5} /></g>
				</g>
			) : (
				<g><path d="M 120 0 V -120 C 120 -160 210 -160 210 -120 V 0 Z" fill="#8A5A3C" stroke={L} strokeWidth={4} /><circle cx={194} cy={-62} r={6} fill={C.gold} /><rect x={104} y={-10} width={122} height={14} fill={cols[1]} stroke={L} strokeWidth={3} /></g>
			)}
		</g>
	);
};

export const Street: React.FC<{t: number; cam?: number; dusk?: boolean}> = ({t, cam = 0, dusk}) => (
	<g>
		<Sky id={dusk ? 'skD' : 'skS'} a={dusk ? '#F8D3A8' : '#BFE1F2'} b="#FFF3DC" sun="#FFE08A" t={t} cam={cam} />
		<Row cam={cam} k={0.1} step={700} y={1000}>{() => <Mountains c1={dusk ? '#E2BFA2' : '#B9D0DC'} c2="#FFF" />}</Row>
		<Row cam={cam} k={0.3} step={260} y={1180}>{(i) => <g opacity={0.55}><rect x={0} y={-460 - rnd(i) * 160} width={210} height={640} fill={dusk ? '#D9B79C' : '#B7CBD6'} />{[0, 1, 2].map((r) => [40, 120].map((x) => <rect key={r + '' + x} x={x} y={-420 + r * 90} width={46} height={50} fill="#FFF" opacity={0.5} />))}</g>}</Row>
		<Row cam={cam} k={0.62} step={400} y={1196}>{(i) => <House i={i} />}</Row>
		<rect x={-400} y={1194} width={W + 800} height={50} fill="#CDBFA8" stroke={L} strokeWidth={4} />
		<Row cam={cam} k={0.85} step={690} y={1216}>{(i) => <g transform="translate(360 0)"><Tree t={t} i={i} s={0.95} dusk={dusk} /></g>}</Row>
		<rect x={-400} y={1236} width={W + 800} height={340} fill="#EBDDC4" stroke={L} strokeWidth={4} />
		<Row cam={cam} k={1} step={180} y={1236}>{() => <g stroke="#D3C1A0" strokeWidth={5}><path d="M 0 0 L -40 340" /><path d="M -14 112 H 170 M -26 226 H 158" /></g>}</Row>
		<rect x={-400} y={1576} width={W + 800} height={40} fill="#B9AD98" stroke={L} strokeWidth={4} />
		<rect x={-400} y={1616} width={W + 800} height={800} fill="#8D8F98" />
		<Row cam={cam} k={1.1} step={260} y={1760}>{() => <rect width={150} height={18} rx={6} fill="#FFF3D0" />}</Row>
	</g>
);

export const Bench: React.FC = () => (
	<g stroke={L} strokeWidth={4} strokeLinejoin="round">
		{[-150, 150].map((x) => <g key={x}><rect x={x - 9} y={-330} width={18} height={330} fill="#4C5A5E" /></g>)}
		{[-318, -268, -218].map((y) => <rect key={y} x={-205} y={y} width={410} height={36} rx={8} fill="#B97B4C" />)}
		<rect x={-220} y={-176} width={440} height={34} rx={8} fill="#C98A58" />
	</g>
);

export const Petals: React.FC<{t: number; n?: number; colors?: string[]}> = ({t, n = 16, colors = ['#F6BFCB', '#FFFFFF', '#F9DFA0']}) => (
	<g>
		{Array.from({length: n}).map((_, i) => {
			const p = (t * (0.09 + rnd(i) * 0.07) + rnd(i + 20)) % 1;
			return <ellipse key={i} rx={9} ry={5} fill={colors[i % colors.length]} opacity={0.85 * Math.sin(p * Math.PI)} transform={`translate(${rnd(i + 40) * 1200 - 60 + Math.sin(t * 1.4 + i) * 50} ${460 + p * 900}) rotate(${t * 80 + i * 50})`} />;
		})}
	</g>
);

export const HeartShape: React.FC<{s?: number; fill?: string; stroke?: string; sw?: number}> = ({s = 1, fill = '#E0605A', stroke = '#FFF', sw = 6}) => (
	<path transform={`scale(${s})`} d="M 0 40 C -70 -6 -46 -62 0 -28 C 46 -62 70 -6 0 40 Z" fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
);

// Ұшатын жүректер: from → to доғасымен
export const HeartFlow: React.FC<{t: number; at: number; from: [number, number]; to: [number, number]; n?: number; dur?: number; arc?: number; every?: number}> = ({t, at, from, to, n = 7, dur = 1, arc = 150, every = 0.16}) => (
	<g>
		{Array.from({length: n}).map((_, i) => {
			const p = clamp01((t - at - i * every) / dur);
			if (p <= 0 || p >= 1) return null;
			return (
				<g key={i} opacity={Math.min(1, Math.sin(p * Math.PI) * 2.2)} transform={`translate(${lerp(from[0], to[0], p) + Math.sin(p * 9 + i) * 14} ${lerp(from[1], to[1], p) - Math.sin(p * Math.PI) * (arc + rnd(i) * 70)}) rotate(${Math.sin(t * 5 + i) * 14})`}>
					<HeartShape s={0.45 + rnd(i + 3) * 0.4} fill={['#E0605A', '#F08A8A', '#F2B04E'][i % 3]} />
				</g>
			);
		})}
	</g>
);

export const Rise: React.FC<{t: number; at: number; x: number; y: number; n?: number; w?: number}> = ({t, at, x, y, n = 9, w = 260}) =>
	t < at ? null : (
		<g opacity={ramp(t, at, at + 0.4)}>
			{Array.from({length: n}).map((_, i) => {
				const p = (((t - at) * 0.5 + rnd(i)) % 1);
				if (t - at < rnd(i) * 0.5) return null;
				return <g key={i} opacity={Math.sin(p * Math.PI)} transform={`translate(${x + (rnd(i + 8) - 0.5) * w} ${y - p * 260})`}>{i % 3 ? <HeartShape s={0.3 + rnd(i + 2) * 0.35} /> : <path d="M 0 -18 L 5 -5 L 18 0 L 5 5 L 0 18 L -5 5 L -18 0 L -5 -5 Z" fill="#FFD772" stroke="#FFF" strokeWidth={3} />}</g>;
			})}
		</g>
	);

export const Glow: React.FC<{x: number; y: number; r: number; o: number; c?: string}> = ({x, y, r, o, c = '#FFE6A0'}) => {
	const id = `gl${Math.round(x)}${Math.round(y)}`;
	return o <= 0 ? null : <g><defs><radialGradient id={id}><stop offset="0" stopColor={c} stopOpacity="0.95" /><stop offset="1" stopColor={c} stopOpacity="0" /></radialGradient></defs><circle cx={x} cy={y} r={r} fill={`url(#${id})`} opacity={o} /></g>;
};

export const Coin: React.FC<{r?: number; flip?: number}> = ({r = 44, flip = 1}) => (
	<g transform={`scale(${Math.abs(flip) < 0.08 ? 0.08 : flip} 1)`}>
		<circle r={r} fill="#E9B83F" stroke={L} strokeWidth={4} /><circle r={r * 0.76} fill="#FFD972" stroke="#C38F22" strokeWidth={3} />
		<text y={r * 0.38} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={r * 1.08} fill="#8A5F10">₸</text>
	</g>
);

export const Wallet: React.FC<{open: number}> = ({open}) => (
	<g strokeLinejoin="round">
		{/* артқы қабырға (қақпақ) */}
		<g transform={`translate(0 -34) scale(1 ${lerp(-0.72, 1, open)})`}>
			<path d="M -88 0 L -80 -78 C -78 -88 78 -88 80 -78 L 88 0 Z" fill={open > 0.42 ? '#D8A878' : '#A4683C'} stroke={L} strokeWidth={4.5} />
			{open > 0.42 ? <path d="M -66 -14 H 66 M -62 -40 H 62" stroke="#B98253" strokeWidth={4} strokeDasharray="10 7" /> : null}
		</g>
		{open > 0.42 ? <ellipse cx={0} cy={-34} rx={86} ry={15} fill="#4A2A18" stroke={L} strokeWidth={4} /> : null}
		<path d="M -90 -36 C -60 -22 60 -22 90 -36 L 84 44 C 82 54 -82 54 -84 44 Z" fill="#A4683C" stroke={L} strokeWidth={4.5} />
		<path d="M -78 -18 C -50 -8 50 -8 78 -18 M -74 40 H 74" fill="none" stroke="#D9A066" strokeWidth={3.5} strokeDasharray="9 7" />
		<g transform="translate(0 16) scale(0.62)"><Motif color="#EFC272" sw={8} /></g>
	</g>
);

export const GroceryBag: React.FC<{a?: number; c?: string; v?: number}> = ({a = 0, c = '#F4EAD2', v = 0}) => (
	<g transform={`rotate(${a})`} strokeLinejoin="round">
		<path d="M -34 52 C -34 -14 34 -14 34 52" fill="none" stroke={L} strokeWidth={11} /><path d="M -34 52 C -34 -14 34 -14 34 52" fill="none" stroke="#C99A62" strokeWidth={5} />
		{v === 0 ? (
			<g stroke={L} strokeWidth={3.5}><path d="M -44 60 L -56 4 C -52 -8 -36 -8 -32 2 L -20 60 Z" fill="#E2A24E" /><circle cx={6} cy={46} r={20} fill="#D9534F" /><path d="M 22 60 C 14 26 30 6 40 20 C 52 6 62 30 46 60 Z" fill="#7DB46C" /></g>
		) : (
			<g stroke={L} strokeWidth={3.5}><rect x={-44} y={12} width={34} height={56} rx={5} fill="#FFFFFF" /><path d="M -44 28 H -10" stroke="#5FA3C7" strokeWidth={9} /><circle cx={12} cy={48} r={19} fill="#E9A23B" /><circle cx={38} cy={48} r={16} fill="#8DA65A" /></g>
		)}
		<path d="M -58 54 H 58 L 66 146 C 50 160 -50 160 -66 146 Z" fill={c} stroke={L} strokeWidth={4} />
		<path d="M -46 70 L -50 138" stroke="#000" strokeWidth={6} opacity={0.1} />
		<g transform="translate(0 106) scale(0.6)"><Motif color="#7B2C35" sw={8} /></g>
	</g>
);

export const Branch: React.FC = () => (
	<g strokeLinecap="round" strokeLinejoin="round">
		{[[L, 30, 18], ['#8A5A3C', 22, 10]].map(([c, w, w2], i) => (
			<g key={i} fill="none" stroke={c as string}>
				<path d="M -190 8 C -100 -14 40 14 190 -10" strokeWidth={w as number} />
				<path d="M -70 -2 C -50 -40 -30 -56 -6 -72 M 60 4 C 90 -26 110 -40 140 -58 M 10 4 C 30 30 50 40 76 46" strokeWidth={w2 as number} />
			</g>
		))}
		<path d="M -170 4 C -120 -8 -80 -6 -40 -2" stroke="#B07E58" strokeWidth={4} fill="none" />
		{[[-4, -78, -30], [18, -62, 30], [146, -64, 20], [120, -34, 70], [80, 50, 80], [196, -14, 60], [-26, -64, -70]].map(([x, y, a], i) => (
			<path key={i} transform={`translate(${x} ${y}) rotate(${a})`} d="M 0 0 C 14 -14 14 -34 0 -44 C -14 -34 -14 -14 0 0 Z" fill={i % 2 ? '#7DB46C' : '#94C47C'} stroke={L} strokeWidth={3} />
		))}
	</g>
);

export const Pram: React.FC<{dist: number; t: number}> = ({dist, t}) => {
	const a = (dist / 40) * (180 / Math.PI);
	return (
		<g strokeLinejoin="round" transform={`translate(0 ${Math.sin(dist / 30) * 1.5})`}>
			<path d="M -96 -128 L -178 -262" stroke={L} strokeWidth={14} strokeLinecap="round" /><path d="M -96 -128 L -178 -262" stroke="#C9CED6" strokeWidth={7} strokeLinecap="round" />
			<path d="M -70 -60 L 60 -36 M 70 -60 L -50 -36" stroke={L} strokeWidth={8} />
			{/* бала */}
			<g transform={`translate(-14 ${-158 + Math.sin(t * 3) * 3})`}>
				<circle r={38} fill={C.skin} stroke={L} strokeWidth={3.5} /><path d="M -38 -4 C -40 -52 40 -52 38 -4 C 20 -20 -20 -20 -38 -4 Z" fill="#F6D36B" stroke={L} strokeWidth={3.5} /><circle cy={-46} r={10} fill="#FFF" stroke={L} strokeWidth={3} />
				<path d="M -18 2 C -14 -6 -8 -6 -4 2 M 6 2 C 10 -6 16 -6 20 2" fill="none" stroke={L} strokeWidth={3.5} strokeLinecap="round" /><path d="M -6 12 C -2 20 6 20 10 12" fill="none" stroke={C.lip} strokeWidth={4} strokeLinecap="round" />
			</g>
			<path d="M -104 -130 L 104 -130 C 104 -76 66 -48 0 -48 C -66 -48 -104 -76 -104 -130 Z" fill="#E9A7B2" stroke={L} strokeWidth={4} />
			<path d="M -98 -112 H 98" stroke="#FFF" strokeWidth={6} /><g transform="translate(0 -82) scale(0.5)"><Motif color="#FFF" sw={8} /></g>
			<path d="M 104 -130 C 108 -210 60 -240 16 -236 C 40 -200 40 -160 30 -130 Z" fill="#D98A98" stroke={L} strokeWidth={4} /><path d="M 56 -226 C 74 -196 76 -160 70 -132" fill="none" stroke={L} strokeWidth={3} />
			{[-60, 62].map((x) => <g key={x} transform={`translate(${x} -34) rotate(${a})`}><circle r={33} fill="#FFF" stroke={L} strokeWidth={9} />{[0, 60, 120].map((r) => <path key={r} d="M -28 0 H 28" transform={`rotate(${r})`} stroke="#8F98A6" strokeWidth={4} />)}<circle r={7} fill={C.gold} stroke={L} strokeWidth={3} /></g>)}
		</g>
	);
};

// Телефондағы анимациялық карта (0,0 — ортасы)
export const PhoneMap: React.FC<{t: number; p: number; pin: number}> = ({t, p, pin}) => {
	const route = 'M -96 190 L -96 90 L 20 90 L 20 -30 L 96 -30 L 96 -150';
	const len = 100 + 116 + 120 + 76 + 120;
	const pts: [number, number][] = [[-96, 190], [-96, 90], [20, 90], [20, -30], [96, -30], [96, -150]];
	let d = p * len;
	let pos: [number, number] = pts[0];
	for (let i = 0; i < 5; i++) {
		const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
		const k = clamp01(d / l);
		pos = [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)];
		if (d <= l) break;
		d -= l;
	}
	return (
		<g strokeLinejoin="round">
			<rect x={-176} y={-292} width={352} height={584} rx={44} fill="#2A3049" stroke={L} strokeWidth={5} />
			<clipPath id="scr"><rect x={-156} y={-262} width={312} height={524} rx={26} /></clipPath>
			<g clipPath="url(#scr)">
				<rect x={-160} y={-270} width={320} height={540} fill="#EAF0DF" />
				<path d="M -160 -230 C -80 -190 -60 -120 -160 -70 Z" fill="#A9D6E8" /><rect x={48} y={10} width={110} height={130} rx={12} fill="#B9DBA0" /><rect x={-70} y={-160} width={64} height={100} rx={8} fill="#F3D8B2" /><rect x={-66} y={120} width={150} height={70} rx={8} fill="#F3D8B2" /><rect x={-66} y={0} width={56} height={60} rx={8} fill="#E8C9C9" />
				<g fill="none" stroke="#FFF" strokeWidth={34}><path d="M -96 280 V -280 M 20 280 V -280 M 96 280 V -280 M -170 90 H 170 M -170 -30 H 170 M -170 -190 H 170 M -170 215 H 170" /></g>
				<path d={route} fill="none" stroke="#7B2C35" strokeWidth={15} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
				<path d={route} fill="none" stroke="#FFD45C" strokeWidth={5} strokeLinecap="round" strokeDasharray="2 18" strokeDashoffset={-t * 60} opacity={p > 0.98 ? 1 : 0} />
				<circle cx={-96} cy={190} r={13} fill="#FFF" stroke="#7B2C35" strokeWidth={7} />
				<circle cx={pos[0]} cy={pos[1]} r={20 + Math.sin(t * 8) * 4} fill="#4A90D9" opacity={0.3} /><circle cx={pos[0]} cy={pos[1]} r={14} fill="#4A90D9" stroke="#FFF" strokeWidth={5} />
			</g>
			<rect x={-44} y={-282} width={88} height={12} rx={6} fill="#11152A" />
			{pin > 0.01 ? <g transform={`translate(96 ${-150 - (1 - Math.min(1, pin)) * 160}) scale(${1.15 * Math.max(0.6, pin)})`}><path d="M 0 0 C -36 -44 -40 -58 -40 -74 A 40 40 0 0 1 40 -74 C 40 -58 36 -44 0 0 Z" fill="#E0605A" stroke="#FFF" strokeWidth={6} /><circle cy={-74} r={15} fill="#FFF" /></g> : null}
		</g>
	);
};

export const Bubble: React.FC<{w?: number; h?: number; dir?: 1 | -1; children?: React.ReactNode}> = ({w = 190, h = 130, dir = 1, children}) => (
	<g>
		<path d={`M ${-w / 2 + 40} ${-h / 2} H ${w / 2 - 40} Q ${w / 2} ${-h / 2} ${w / 2} ${-h / 2 + 40} V ${h / 2 - 40} Q ${w / 2} ${h / 2} ${w / 2 - 40} ${h / 2} H ${dir > 0 ? -w / 2 + 84 : w / 2 - 44} L ${dir > 0 ? -w / 2 + 24 : w / 2 - 24} ${h / 2 + 40} L ${dir > 0 ? -w / 2 + 44 : w / 2 - 84} ${h / 2} H ${-w / 2 + 40} Q ${-w / 2} ${h / 2} ${-w / 2} ${h / 2 - 40} V ${-h / 2 + 40} Q ${-w / 2} ${-h / 2} ${-w / 2 + 40} ${-h / 2} Z`} fill="#FFF" stroke={L} strokeWidth={4.5} strokeLinejoin="round" />
		{children}
	</g>
);

export const WarmBg: React.FC<{t: number; rays?: number; cy?: number}> = ({t, rays = 0, cy = 900}) => (
	<g>
		<BeigeBg t={t} warm={1} />
		{rays > 0 ? <g opacity={rays}>{Array.from({length: 16}).map((_, i) => <path key={i} transform={`translate(540 ${cy}) rotate(${i * 22.5 + t * 7})`} d="M -60 -1500 L 0 0 L 60 -1500 Z" fill="#FFF3CF" opacity={0.55} />)}</g> : null}
		<OrnamentBand y={1840} opacity={0.35} shift={-t * 12} scale={0.55} />
	</g>
);
export {sp};
