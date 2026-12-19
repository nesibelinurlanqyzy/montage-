import React from 'react';
import {Easing, interpolate, spring} from 'remotion';
import {C, Motif} from './Safiya';

export const FPS = 30;
export const W = 1080;
export const H = 1920;

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const ease = Easing.bezier(0.33, 1, 0.68, 1);
export const easeIO = Easing.bezier(0.65, 0, 0.35, 1);

// t0..t1 аралығында 0→1 (жұмсақ easing)
export const ramp = (t: number, t0: number, t1: number, e = ease) =>
	interpolate(t, [t0, t1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

// spring (секундпен)
export const sp = (t: number, t0: number, damping = 11, stiffness = 140) =>
	t < t0 ? 0 : spring({frame: (t - t0) * FPS, fps: FPS, config: {damping, stiffness, mass: 0.8}});

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export type SceneCtx = {
	t: number; // сахна басынан секунд
	dur: number;
	wt: (needle: string, nth?: number) => number; // сөздің сахнадағы уақыты
	mouth: number; // 0..1
	gt: number; // жалпы уақыт
};

// Камера: (cx, cy) нүктесі экран ортасына, z — масштаб
export const Cam: React.FC<{z: number; cx: number; cy: number; children: React.ReactNode}> = ({z, cx, cy, children}) => (
	<g transform={`translate(${W / 2} ${H / 2}) scale(${z}) translate(${-cx} ${-cy})`}>{children}</g>
);

// ---------- Фондар ----------
export const OrnamentBand: React.FC<{y: number; color?: string; opacity?: number; scale?: number; shift?: number}> = ({y, color = C.gold, opacity = 0.5, scale = 0.9, shift = 0}) => (
	<g opacity={opacity}>
		{Array.from({length: 14}).map((_, i) => (
			<g key={i} transform={`translate(${i * 100 - 60 + (shift % 100)} ${y}) scale(${scale})`}>
				<Motif color={color} sw={6} />
			</g>
		))}
	</g>
);

export const BeigeBg: React.FC<{t: number; warm?: number}> = ({t, warm = 0}) => (
	<g>
		<defs>
			<radialGradient id="bgG" cx="50%" cy="40%" r="75%">
				<stop offset="0%" stopColor={warm ? '#FFF1D6' : '#FBF1DF'} />
				<stop offset="100%" stopColor={warm ? '#EFCF95' : '#E9D3AE'} />
			</radialGradient>
		</defs>
		<rect x={-400} y={-400} width={W + 800} height={H + 800} fill="url(#bgG)" />
		{/* нәзік үлкен оюлар (parallax) */}
		<g opacity={0.09} transform={`translate(${Math.sin(t * 0.3) * 10} 0)`}>
			{[
				[160, 420, 2.4],
				[930, 300, 1.8],
				[880, 1120, 2.6],
				[120, 1250, 1.6],
			].map(([x, y, s], i) => (
				<g key={i} transform={`translate(${x} ${y}) scale(${s}) rotate(${i * 20})`}>
					<Motif color="#9C6B1E" sw={5} />
				</g>
			))}
		</g>
		<rect x={-400} y={130} width={W + 800} height={10} fill={C.gold} opacity={0.35} />
		<OrnamentBand y={90} opacity={0.4} shift={t * 12} scale={0.55} />
	</g>
);

// ---------- Заттар ----------
export const Plate: React.FC<{r?: number; food?: 'plov' | 'none' | 'baursak' | 'salad' | 'pile' | 'small' | 'empty'}> = ({r = 120, food = 'none'}) => (
	<g>
		<ellipse cx={0} cy={8} rx={r * 1.02} ry={r * 0.42} fill="#000" opacity={0.12} />
		<ellipse cx={0} cy={0} rx={r} ry={r * 0.4} fill="#FFFFFF" stroke={C.line} strokeWidth={3.5} />
		<ellipse cx={0} cy={0} rx={r * 0.78} ry={r * 0.3} fill="#F2F4F6" stroke="#C9D0D8" strokeWidth={3} />
		<ellipse cx={0} cy={0} rx={r * 0.92} ry={r * 0.36} fill="none" stroke={C.gold} strokeWidth={3} strokeDasharray="10 8" />
		{food === 'plov' && (
			<g>
				<path d={`M ${-r * 0.62} 0 C ${-r * 0.5} ${-r * 0.42} ${r * 0.5} ${-r * 0.42} ${r * 0.62} 0 C ${r * 0.3} ${r * 0.16} ${-r * 0.3} ${r * 0.16} ${-r * 0.62} 0 Z`} fill="#F0C46A" stroke={C.line} strokeWidth={3} />
				{[-30, -6, 20, 40, -44].map((x, i) => (
					<rect key={i} x={(x * r) / 120} y={-18 - (i % 2) * 10} width={14} height={6} rx={3} fill="#E07B39" />
				))}
				<ellipse cx={-10} cy={-26} rx={18} ry={10} fill="#9B5A3A" stroke={C.line} strokeWidth={2.5} />
			</g>
		)}
		{food === 'baursak' && (
			<g>
				{[
					[-40, -8],
					[0, -16],
					[38, -6],
					[-18, 8],
					[22, 8],
				].map(([x, y], i) => (
					<ellipse key={i} cx={(x * r) / 120} cy={(y * r) / 120} rx={22} ry={16} fill="#E2A24E" stroke={C.line} strokeWidth={3} />
				))}
			</g>
		)}
		{food === 'salad' && (
			<g>
				<path d={`M ${-r * 0.55} 0 C ${-r * 0.4} ${-r * 0.36} ${r * 0.4} ${-r * 0.36} ${r * 0.55} 0 C ${r * 0.3} ${r * 0.14} ${-r * 0.3} ${r * 0.14} ${-r * 0.55} 0 Z`} fill="#8DA65A" stroke={C.line} strokeWidth={3} />
				{[-28, 0, 26].map((x, i) => (
					<circle key={i} cx={x} cy={-14 - (i % 2) * 8} r={9} fill="#6E8A3E" stroke={C.line} strokeWidth={2} />
				))}
			</g>
		)}
		{food === 'pile' && (
			<g>
				<path d={`M ${-r * 0.85} 0 C ${-r * 0.8} ${-r * 1.2} ${r * 0.8} ${-r * 1.2} ${r * 0.85} 0 C ${r * 0.4} ${r * 0.16} ${-r * 0.4} ${r * 0.16} ${-r * 0.85} 0 Z`} fill="#F0C46A" stroke={C.line} strokeWidth={3} />
				{[
					[-40, -60],
					[10, -95],
					[45, -45],
					[-10, -40],
					[-55, -25],
				].map(([x, y], i) => (
					<ellipse key={i} cx={(x * r) / 120} cy={(y * r) / 120} rx={20} ry={12} fill={i % 2 ? '#9B5A3A' : '#E2A24E'} stroke={C.line} strokeWidth={2.5} />
				))}
			</g>
		)}
		{food === 'small' && (
			<g>
				<path d={`M ${-r * 0.45} 0 C ${-r * 0.35} ${-r * 0.36} ${r * 0.35} ${-r * 0.36} ${r * 0.45} 0 C ${r * 0.25} ${r * 0.12} ${-r * 0.25} ${r * 0.12} ${-r * 0.45} 0 Z`} fill="#F0C46A" stroke={C.line} strokeWidth={3} />
				<ellipse cx={-6} cy={-20} rx={16} ry={9} fill="#9B5A3A" stroke={C.line} strokeWidth={2.5} />
			</g>
		)}
	</g>
);

export const Bread: React.FC = () => (
	<g>
		<ellipse cx={0} cy={6} rx={78} ry={30} fill="#000" opacity={0.12} />
		<ellipse cx={0} cy={0} rx={76} ry={32} fill="#D9953F" stroke={C.line} strokeWidth={3.5} />
		<ellipse cx={0} cy={-6} rx={56} ry={20} fill="#ECB861" />
		{[-30, -10, 10, 30].map((x) => (
			<circle key={x} cx={x} cy={-6} r={3.5} fill="#B8742C" />
		))}
		{[-20, 0, 20].map((x) => (
			<circle key={x} cx={x} cy={4} r={3.5} fill="#B8742C" />
		))}
	</g>
);

export const Cup: React.FC = () => (
	<g>
		<ellipse cx={0} cy={36} rx={38} ry={10} fill="#000" opacity={0.12} />
		<path d="M -40 -10 L -30 32 C -20 42 20 42 30 32 L 40 -10 Z" fill="#FFFFFF" stroke={C.line} strokeWidth={3.5} />
		<path d="M -37 4 L 37 4" stroke="#2F7D8C" strokeWidth={6} />
		<path d="M -35 12 L 35 12" stroke={C.gold} strokeWidth={3} />
		<ellipse cx={0} cy={-10} rx={40} ry={11} fill="#B35D2E" stroke={C.line} strokeWidth={3.5} />
		<ellipse cx={-10} cy={-12} rx={12} ry={3} fill="#D98A52" />
	</g>
);

export const Spoon: React.FC = () => (
	<g>
		<rect x={-70} y={-5} width={92} height={10} rx={5} fill="#C9CED6" stroke={C.line} strokeWidth={3} />
		<ellipse cx={42} cy={0} rx={26} ry={16} fill="#DCE1E8" stroke={C.line} strokeWidth={3} />
		<ellipse cx={36} cy={-4} rx={10} ry={5} fill="#FFF" opacity={0.8} />
	</g>
);

export const Apple: React.FC<{c?: string}> = ({c = '#D9534F'}) => (
	<g>
		<path d="M 0 -18 C -26 -34 -40 -6 -30 14 C -22 30 -8 34 0 28 C 8 34 22 30 30 14 C 40 -6 26 -34 0 -18 Z" fill={c} stroke={C.line} strokeWidth={3} />
		<path d="M 0 -18 L 3 -34" stroke={C.line} strokeWidth={4} strokeLinecap="round" />
		<path d="M 3 -30 C 14 -40 24 -34 22 -28 C 14 -24 8 -26 3 -30 Z" fill="#6FA35A" stroke={C.line} strokeWidth={2.5} />
		<ellipse cx={-14} cy={-6} rx={6} ry={9} fill="#FFF" opacity={0.35} />
	</g>
);

export const Grapes: React.FC = () => (
	<g>
		{[
			[0, -20],
			[-14, -6],
			[14, -6],
			[0, 8],
			[-14, 22],
			[14, 22],
			[0, 34],
		].map(([x, y], i) => (
			<circle key={i} cx={x} cy={y} r={11} fill="#8C5BA8" stroke={C.line} strokeWidth={2.5} />
		))}
		<path d="M 0 -30 L 4 -44" stroke={C.line} strokeWidth={4} />
	</g>
);

// Дастарқан (алдыңғы көрініс, кейіпкердің белінен төмен жабады)
export const Dastarkhan: React.FC<{w?: number}> = ({w = 900}) => (
	<g>
		<rect x={-w / 2 - 20} y={-20} width={w + 40} height={420} fill="#7A3B2E" />
		<path d={`M ${-w / 2} 0 L ${w / 2} 0 L ${w / 2 + 70} 120 L ${-w / 2 - 70} 120 Z`} fill="#FFF7E8" stroke={C.line} strokeWidth={4} />
		<path d={`M ${-w / 2 - 70} 120 L ${w / 2 + 70} 120 L ${w / 2 + 70} 180 L ${-w / 2 - 70} 180 Z`} fill={C.dress} stroke={C.line} strokeWidth={4} />
		<OrnamentRow y={150} x0={-w / 2 - 20} n={Math.floor(w / 80) + 2} />
		<rect x={-w / 2 - 70} y={180} width={w + 140} height={240} fill="#8E4A36" />
		<rect x={-w / 2 - 70} y={196} width={w + 140} height={8} fill={C.gold} opacity={0.7} />
	</g>
);

export const OrnamentRow: React.FC<{y: number; x0: number; n: number; step?: number; s?: number}> = ({y, x0, n, step = 80, s = 0.42}) => (
	<g>
		{Array.from({length: n}).map((_, i) => (
			<g key={i} transform={`translate(${x0 + i * step} ${y}) scale(${s})`}>
				<Motif color={C.gold} sw={7} />
			</g>
		))}
	</g>
);

// Pop-up көрінуі: scale + бір аз секіру
export const PopIn: React.FC<{t: number; at: number; x: number; y: number; s?: number; children: React.ReactNode; out?: number}> = ({t, at, x, y, s = 1, children, out}) => {
	const k = sp(t, at, 9, 170);
	const o = out !== undefined ? 1 - ramp(t, out, out + 0.3) : 1;
	if (k <= 0.001) return null;
	return (
		<g transform={`translate(${x} ${y - (1 - Math.min(1, k)) * 40}) scale(${k * s * o})`} opacity={Math.min(1, k * 2) * o}>
			{children}
		</g>
	);
};

// Жасыл құсбелгі
export const Check: React.FC<{p: number; r?: number}> = ({p, r = 46}) => (
	<g>
		<circle r={r} fill="#3E9B5F" stroke="#FFF" strokeWidth={6} />
		<path d={`M ${-r * 0.45} 0 L ${-r * 0.1} ${r * 0.35} L ${r * 0.5} ${-r * 0.35}`} fill="none" stroke="#FFF" strokeWidth={r * 0.2} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={200} strokeDashoffset={200 * (1 - p)} />
	</g>
);

export const Cross: React.FC<{p: number; r?: number}> = ({p, r = 46}) => (
	<g>
		<circle r={r} fill="#C8553D" stroke="#FFF" strokeWidth={6} />
		<path d={`M ${-r * 0.38} ${-r * 0.38} L ${r * 0.38} ${r * 0.38} M ${r * 0.38} ${-r * 0.38} L ${-r * 0.38} ${r * 0.38}`} stroke="#FFF" strokeWidth={r * 0.2} strokeLinecap="round" strokeDasharray={120} strokeDashoffset={120 * (1 - p)} />
	</g>
);

export const Heart: React.FC<{s?: number}> = ({s = 1}) => (
	<path transform={`scale(${s})`} d="M 0 30 C -60 -10 -40 -60 0 -30 C 40 -60 60 -10 0 30 Z" fill="#E0605A" stroke="#FFF" strokeWidth={6} />
);

// ---------- HTML мәтіндер ----------
export const FONT = 'Mont';

export const Chip: React.FC<{t: number; at: number; text: string; top?: number}> = ({t, at, text, top = 250}) => {
	const k = sp(t, at, 13, 160);
	if (k <= 0.001) return null;
	return (
		<div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * -30}px)`}}>
			<div
				style={{
					fontFamily: FONT,
					fontWeight: 700,
					fontSize: 34,
					color: '#3C2A1A',
					background: 'rgba(255,250,240,0.95)',
					border: `3px solid ${C.gold}`,
					borderRadius: 40,
					padding: '10px 30px',
					boxShadow: '0 6px 18px rgba(80,50,20,0.18)',
				}}
			>
				📖 {text}
			</div>
		</div>
	);
};

// Kinetic typography тақырып
export const BigText: React.FC<{t: number; at: number; text: string; top: number; size?: number; color?: string; glow?: boolean; out?: number; stroke?: string}> = ({
	t,
	at,
	text,
	top,
	size = 96,
	color = '#FFFFFF',
	glow = false,
	out,
	stroke = '#24412F',
}) => {
	const words = text.split(' ');
	const o = out !== undefined ? 1 - ramp(t, out, out + 0.35) : 1;
	if (t < at) return null;
	return (
		<div style={{position: 'absolute', top, left: 40, right: 40, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 22px', opacity: o}}>
			{words.map((w, i) => {
				const k = sp(t, at + i * 0.09, 10, 180);
				return (
					<span
						key={i}
						style={{
							fontFamily: FONT,
							fontWeight: 900,
							fontSize: size,
							lineHeight: 1.12,
							color,
							WebkitTextStroke: `${size * 0.12}px ${stroke}`,
							paintOrder: 'stroke fill',
							display: 'inline-block',
							transform: `scale(${0.4 + 0.6 * k}) translateY(${(1 - k) * 30}px)`,
							opacity: Math.min(1, k * 1.6),
							textShadow: glow ? `0 0 ${30 * k}px rgba(255,214,120,0.95), 0 0 ${60 * k}px rgba(255,200,90,0.7)` : '0 8px 0 rgba(0,0,0,0.12)',
						}}
					>
						{w}
					</span>
				);
			})}
		</div>
	);
};
