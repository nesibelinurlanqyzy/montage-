import React from 'react';
import {C, Motif} from '../Safiya';
import {FONT, W, clamp01, easeIO, lerp, ramp, sp} from '../lib';
import {HeartShape, rnd} from '../sadaqa/world';

const L = C.line;
export const INK = '#16294A';
export const RED = '#D8392B';
export const ORANGE = '#F58A33';
export const BLUE = '#5FAFE6';
export const CREAM = '#FFF6E2';
export const GOLD = '#FFD45C';
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mixc = (a: string, b: string, k: number) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], clamp01(k)))).join(',')})`; };

// Қонақ бөлме. heat 0: көгілдір-крем, 1: қызыл
export const Living: React.FC<{t: number; heat: number; cam?: number; id?: string}> = ({t, heat, cam = 0, id = 'l'}) => {
	const wall = mixc('#CBE5F7', '#D14432', heat), wall2 = mixc('#EAF5FB', '#F08A3C', heat);
	const fl = mixc('#F3E2C2', '#8E2F28', heat);
	const pls = 0.5 + 0.5 * Math.sin(t * 7);
	return (
		<g strokeLinejoin="round">
			<defs>
				<linearGradient id={id + 'w'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={wall} /><stop offset="1" stopColor={wall2} /></linearGradient>
				<radialGradient id={id + 'v'} cx="50%" cy="46%" r="62%"><stop offset="0.45" stopColor="#7A0F12" stopOpacity="0" /><stop offset="1" stopColor="#7A0F12" stopOpacity="0.75" /></radialGradient>
			</defs>
			<rect x={-600} y={-600} width={W + 1200} height={1860} fill={`url(#${id}w)`} />
			<g transform={`translate(${-cam * 0.4} 0)`} opacity={0.22}>{Array.from({length: 63}).map((_, i) => <g key={i} transform={`translate(${((i % 9) - 1) * 165 + (Math.floor(i / 9) % 2) * 82} ${-60 + Math.floor(i / 9) * 205}) scale(0.62)`}><Motif color={mixc('#FFFFFF', '#7A1716', heat)} sw={7} /></g>)}</g>
			{/* терезе */}
			<g transform={`translate(${220 - cam * 0.55} 760)`}>
				<rect x={-160} y={-210} width={320} height={400} rx={22} fill="#FFF9EC" stroke={L} strokeWidth={5} />
				<rect x={-136} y={-186} width={272} height={352} rx={10} fill={mixc('#A9DAF7', '#F2A25A', heat)} stroke={L} strokeWidth={3.5} />
				<g fill="#FFFFFF" opacity={0.9}>{[0, 1].map((i) => <g key={i} transform={`translate(${((t * (9 + i * 5) + i * 120) % 250) - 125} ${-110 + i * 90})`}><ellipse rx={38 - i * 8} ry={13} /><ellipse cx={14} cy={-10} rx={20} ry={14} /></g>)}</g>
				<path d="M -136 120 C -80 70 -30 130 30 90 C 70 66 110 90 136 80 V 166 H -136 Z" fill={mixc('#A7CF9B', '#A84A30', heat)} />
				<path d="M 0 -186 V 166 M -136 -10 H 136" stroke={L} strokeWidth={15} /><path d="M 0 -186 V 166 M -136 -10 H 136" stroke="#FFF9EC" strokeWidth={8} />
				{[-1, 1].map((s) => <path key={s} transform={`scale(${s} 1)`} d={`M 90 -226 H 196 V ${212} C 180 220 160 220 ${148 + Math.sin(t * 1.1) * 5} 212 C 158 60 140 -80 90 -226 Z`} fill={mixc('#FFF1CF', '#E2603A', heat)} stroke={L} strokeWidth={4} />)}
				<rect x={-214} y={-244} width={428} height={20} rx={10} fill="#D9A95C" stroke={L} strokeWidth={4} />
			</g>
			{/* сөре мен ою жақтау */}
			<g transform={`translate(${872 - cam * 0.55} 790)`}>
				<rect x={-92} y={-150} width={184} height={184} rx={14} fill="#D9A95C" stroke={L} strokeWidth={5} /><rect x={-72} y={-130} width={144} height={144} rx={8} fill={CREAM} stroke={L} strokeWidth={3} /><g transform="translate(0 -50) scale(1.15)"><Motif color="#C9962E" sw={7} /></g>
				<rect x={-126} y={96} width={252} height={18} rx={6} fill="#C58E4E" stroke={L} strokeWidth={4} />
				<path d="M -92 94 V 40 H -64 V 94 Z" fill="#5FAFE6" stroke={L} strokeWidth={3.5} /><path d="M -64 94 V 28 H -38 V 94 Z" fill="#F2B04E" stroke={L} strokeWidth={3.5} /><path d="M -36 94 L -20 38 L 4 45 L -12 94 Z" fill="#7DB46C" stroke={L} strokeWidth={3.5} />
				<g transform="translate(68 94)"><path d="M -24 -34 H 24 L 18 0 H -18 Z" fill="#FFFDF6" stroke={L} strokeWidth={3.5} />{[-34, 0, 34].map((a) => <path key={a} transform={`translate(0 -34) rotate(${a + Math.sin(t * 1.5 + a) * 3})`} d="M 0 0 C -16 -22 -12 -46 0 -58 C 12 -46 16 -22 0 0 Z" fill="#6FA96A" stroke={L} strokeWidth={3} />)}</g>
			</g>
			<rect x={-600} y={1232} width={W + 1200} height={30} fill={mixc('#FFFFFF', '#F2A25A', heat)} stroke={L} strokeWidth={4} />
			<rect x={-600} y={1262} width={W + 1200} height={1300} fill={fl} />
			<g stroke={mixc('#E0C99E', '#6E211E', heat)} strokeWidth={5}>{[1330, 1420, 1530, 1670, 1830].map((y) => <path key={y} d={`M -600 ${y} H ${W + 600}`} />)}</g>
			<g transform={`translate(${-cam} 0)`}>
				<ellipse cx={540} cy={1440} rx={540} ry={130} fill={mixc('#7FBDE8', '#B8362B', heat)} stroke={L} strokeWidth={4} /><ellipse cx={540} cy={1440} rx={490} ry={110} fill="none" stroke={GOLD} strokeWidth={6} /><ellipse cx={540} cy={1440} rx={340} ry={70} fill={mixc('#A9D5F2', '#D9553B', heat)} />
				{[-415, 415].map((x) => <g key={x} transform={`translate(${540 + x} 1440) scale(0.8 0.55)`}><Motif color="#FFF6E2" sw={8} /></g>)}
			</g>
			{heat > 0 ? <rect x={-600} y={-600} width={W + 1200} height={3200} fill={`url(#${id}v)`} opacity={heat * (0.65 + 0.35 * pls)} /> : null}
		</g>
	);
};

// Кресло. y — отыратын бет
export const Chair: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x} ${y})`} strokeLinejoin="round" stroke={L} strokeWidth={4.5}>
		{[-128, 128].map((k) => <path key={k} d={`M ${k - 12} 130 L ${k - 6} 188 H ${k + 6} L ${k + 12} 130 Z`} fill="#A9744A" />)}
		<path d="M -136 40 V -210 C -136 -290 136 -290 136 -210 V 40 Z" fill="#F7E3B8" /><path d="M -104 20 V -196 C -104 -254 104 -254 104 -196 V 20" fill="none" stroke="#E0C58C" strokeWidth={6} />
		<g stroke="none" transform="translate(0 -218) scale(0.8)"><Motif color="#C9962E" sw={7} /></g>
		<path d="M -120 -6 C -60 -26 60 -26 120 -6 V 60 H -120 Z" fill="#FFEFCB" /><path d="M -130 44 H 130 V 142 H -130 Z" fill="#EFD6A2" />
		{[-1, 1].map((s) => <path key={s} transform={`scale(${s} 1)`} d="M 106 -58 C 106 -96 176 -96 176 -58 V 142 H 106 Z" fill="#FFEFCB" />)}
	</g>
);
// Диван: артқы және алдыңғы қабат. y — отыратын бет
export const SofaBack: React.FC<{y: number}> = ({y}) => (
	<g strokeLinejoin="round" stroke={L} strokeWidth={4.5}>
		{[230, 960].map((k) => <path key={k} d={`M ${k - 14} 1270 L ${k - 7} 1322 H ${k + 7} L ${k + 14} 1270 Z`} fill="#A9744A" />)}
		<path d={`M 160 ${y + 40} V ${y - 190} C 160 ${y - 250} 200 ${y - 262} 250 ${y - 262} H 940 C 990 ${y - 262} 1030 ${y - 250} 1030 ${y - 190} V ${y + 40} Z`} fill="#4B86BC" />
		<path d={`M 595 ${y - 258} V ${y - 10}`} stroke="#3A6E9F" strokeWidth={6} />{[380, 810].map((x) => <g key={x} stroke="none" transform={`translate(${x} ${y - 160}) scale(1.1)`}><Motif color="#FFF6E2" sw={7} /></g>)}
		<path d={`M 130 ${y - 14} H 1060 V 1180 H 130 Z`} fill="#6FA6D6" />
	</g>
);
export const SofaFront: React.FC<{y: number}> = ({y}) => (
	<g strokeLinejoin="round" stroke={L} strokeWidth={4.5}>
		<path d={`M 170 ${y + 8} C 380 ${y + 18} 810 ${y + 18} 1020 ${y + 8} V 1194 H 170 Z`} fill="#6FA6D6" /><path d={`M 595 ${y + 16} V 1190`} stroke="#4F86B5" strokeWidth={5} />
		<rect x={130} y={1190} width={930} height={84} rx={18} fill="#4B86BC" />
		{[-1, 1].map((s) => <path key={s} transform={`translate(595 0) scale(${s} 1)`} d={`M 418 ${y - 60} C 418 ${y - 108} 500 ${y - 108} 500 ${y - 60} V 1274 H 418 Z`} fill="#5C97CB" />)}
	</g>
);

// Ашу белгілері: будақ бу, тамыр, найзағай
export const Fumes: React.FC<{t: number; x: number; y: number; k: number; s?: number}> = ({t, x, y, k, s = 1}) => k <= 0.02 ? null : (
	<g transform={`translate(${x} ${y}) scale(${s})`} opacity={Math.min(1, k * 1.3)}>
		{[-1, 1].map((sd) => [0, 1, 2].map((i) => { const p = (t * 1.1 + i / 3 + (sd > 0 ? 0.15 : 0)) % 1; return <g key={sd + '' + i} opacity={Math.sin(p * Math.PI) * k} transform={`translate(${sd * (150 + p * 110)} ${20 - p * 110}) scale(${0.5 + p * 0.9})`}><path d="M -30 10 C -52 6 -44 -24 -20 -20 C -14 -42 20 -40 22 -18 C 46 -20 48 10 26 12 Z" fill="#FFF3E6" stroke={L} strokeWidth={3.5} /></g>; }))}
		<g transform={`translate(98 -150) scale(${k * (1 + 0.14 * Math.sin(t * 14))}) rotate(12)`} fill="none" stroke="#FFF" strokeWidth={19} strokeLinecap="round"><path d="M -34 -10 C -12 -10 -10 -12 -10 -34 M 10 -34 C 10 -12 12 -10 34 -10 M 34 10 C 12 10 10 12 10 34 M -10 34 C -10 12 -12 10 -34 10" /><path stroke={RED} strokeWidth={11} d="M -34 -10 C -12 -10 -10 -12 -10 -34 M 10 -34 C 10 -12 12 -10 34 -10 M 34 10 C 12 10 10 12 10 34 M -10 34 C -10 12 -12 10 -34 10" /></g>
		{[[-215, -130, -18], [222, -40, 16]].map(([a, b, rr], i) => <path key={i} transform={`translate(${a + Math.sin(t * 23 + i) * 5} ${b + Math.cos(t * 19 + i) * 4}) rotate(${rr}) scale(${k})`} d="M 10 -62 L -30 8 H -4 L -14 62 L 32 -12 H 6 L 22 -62 Z" fill={GOLD} stroke={L} strokeWidth={4.5} strokeLinejoin="round" />)}
	</g>
);

// Ашу деңгейі: термометр
export const Meter: React.FC<{t: number; x: number; y: number; v: number; k?: number; s?: number}> = ({t, x, y, v, k = 1, s = 1}) => {
	const col = v > 0.5 ? mixc(ORANGE, RED, (v - 0.5) * 2) : mixc(BLUE, ORANGE, v * 2);
	const h = 330;
	const sh = v > 0.65 ? Math.sin(t * 40) * 3 : 0;
	return k <= 0.01 ? null : (
		<g transform={`translate(${x + sh} ${y}) scale(${k * s})`} strokeLinejoin="round">
			<rect x={-60} y={-h - 78} width={120} height={h + 176} rx={60} fill="#FFFDF6" stroke={L} strokeWidth={5} />
			<text y={-h - 24} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={33} fill={INK}>АШУ</text>
			<rect x={-20} y={-h} width={40} height={h + 30} rx={20} fill="#E8EDF3" stroke={L} strokeWidth={4} />
			<clipPath id="mt"><rect x={-17} y={-h + 3} width={34} height={h + 30} rx={17} /></clipPath>
			<g clipPath="url(#mt)"><path d={`M -20 ${-h * v + Math.sin(t * 5) * 4} Q 0 ${-h * v - Math.sin(t * 5) * 8} 20 ${-h * v + Math.sin(t * 5 + 1) * 4} V 60 H -20 Z`} fill={col} /></g>
			{[0.25, 0.5, 0.75].map((q) => <path key={q} d={`M 24 ${-h * q} H 42`} stroke={L} strokeWidth={4} strokeLinecap="round" />)}
			<circle cy={38} r={46} fill={col} stroke={L} strokeWidth={5} />
			<g stroke={L} strokeWidth={5.5} strokeLinecap="round" fill="none"><path d={`M -24 ${24 - v * 6} L -9 ${22 + v * 8} M 24 ${24 - v * 6} L 9 ${22 + v * 8}`} /><path d={`M -15 ${56 + v * 5} Q 0 ${70 - v * 26} 15 ${56 + v * 5}`} /></g><circle cx={-14} cy={38} r={5} fill={L} /><circle cx={14} cy={38} r={5} fill={L} />
		</g>
	);
};

export const Stop: React.FC = () => (
	<g><path d="M -58 -140 H 58 L 140 -58 V 58 L 58 140 H -58 L -140 58 V -58 Z" fill="#FFF" stroke={L} strokeWidth={6} strokeLinejoin="round" /><path d="M -51 -123 H 51 L 123 -51 V 51 L 51 123 H -51 L -123 51 V -51 Z" fill={RED} /><text y={27} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={78} fill="#FFF">STOP</text></g>
);

// Саусақ (телефон экранын басатын)
export const Finger: React.FC<{c?: string}> = ({c = '#9FCDF3'}) => (
	<g strokeLinejoin="round" stroke={L} strokeWidth={5}><path d="M -26 118 C -40 96 -78 66 -70 48 C -60 32 -36 44 -22 58 V -34 C -22 -62 18 -62 18 -34 V 26 C 30 14 50 18 52 34 C 66 26 82 34 82 52 V 88 C 82 104 74 114 68 122 Z" fill="#F2C7A0" /><path d="M -40 118 H 84 V 156 H -40 Z" fill={c} /><path d="M 18 26 V 48 M 52 34 V 54" strokeWidth={4} /></g>
);

// Телефон экраны (чат). draft — енгізу жолындағы мәтін, sent — жіберілген жауап
export const ChatPhone: React.FC<{t: number; x: number; y: number; s?: number; rot?: number; op?: number; msg?: string; draft: string; bad?: boolean; sent?: number; reply?: string; press?: number; buzz?: number}> = ({t, x, y, s = 1, rot = 0, op = 1, msg = 'Сенімен енді сөйлескім келмейді!', draft, bad, sent = 0, reply = '', press = 0, buzz = 0}) => {
	const f = (sz: number, w = 700): React.CSSProperties => ({fontFamily: FONT, fontWeight: w, fontSize: sz});
	const ac = bad ? RED : '#3E8FD0';
	return (
		<div style={{position: 'absolute', left: x - 250, top: y - 440, width: 500, height: 880, opacity: op, transform: `translateX(${Math.sin(t * 90) * 9 * buzz}px) scale(${s}) rotate(${rot}deg)`, background: '#22304D', borderRadius: 66, border: `5px solid ${L}`, boxSizing: 'border-box', boxShadow: '0 26px 60px rgba(20,20,50,.4)'}}>
			<div style={{position: 'absolute', inset: 15, borderRadius: 48, background: bad ? '#FFEDE6' : '#EAF5FD', overflow: 'hidden'}}>
				<div style={{height: 122, background: '#FFF', borderBottom: '3px solid #D9E4EE', display: 'flex', alignItems: 'center', gap: 18, padding: '18px 26px 0', boxSizing: 'border-box'}}>
					<div style={{width: 66, height: 66, borderRadius: 40, background: '#7FB7D6', border: `4px solid ${L}`, boxSizing: 'border-box', ...f(36, 900), color: '#FFF', textAlign: 'center', lineHeight: '58px'}}>Қ</div>
					<div style={{...f(36, 900), color: INK}}>Құрбым</div>
				</div>
				<div style={{position: 'absolute', top: 152, left: 22, width: 344, background: '#FFF', border: `4px solid ${L}`, borderRadius: '30px 30px 30px 6px', padding: '18px 24px', boxSizing: 'border-box', ...f(35, 800), lineHeight: 1.2, color: INK}}>{msg}</div>
				{sent > 0 ? <div style={{position: 'absolute', top: 350, right: 22, width: 372, transformOrigin: '100% 100%', transform: `translateY(${(1 - Math.min(1, sent)) * 200}px) scale(${sent})`, background: '#5FAFE6', border: `4px solid ${L}`, borderRadius: '30px 30px 6px 30px', padding: '18px 24px', boxSizing: 'border-box', ...f(35, 800), lineHeight: 1.22, color: '#FFF'}}>{reply}<svg width={44} height={40} viewBox="-50 -52 100 100" style={{verticalAlign: '-8px', marginLeft: 8}}><HeartShape s={1} fill="#FFF" stroke={L} sw={7} /></svg></div> : null}
				<div style={{position: 'absolute', left: 16, right: 16, bottom: 24, minHeight: 96, display: 'flex', alignItems: 'flex-end', gap: 12}}>
					<div style={{flex: 1, minHeight: 88, background: '#FFF', border: `4px solid ${draft ? ac : '#B9C9D8'}`, borderRadius: 32, padding: '18px 20px', boxSizing: 'border-box', ...f(34, 800), lineHeight: 1.22, color: draft ? (bad ? RED : INK) : '#9DB0C2', overflowWrap: 'anywhere'}}>{draft || (sent > 0 ? 'Хабарлама…' : '')}{draft || !sent ? <span style={{opacity: Math.sin(t * 9) > 0 ? 1 : 0, color: ac}}>|</span> : null}</div>
					<div style={{width: 88, height: 88, borderRadius: 50, background: draft ? ac : '#B9C9D8', border: `4px solid ${L}`, boxSizing: 'border-box', transform: `scale(${1 - press * 0.16 + (draft ? 0.05 * Math.sin(t * 8) : 0)})`}}><svg viewBox="-40 -40 80 80" width={80} height={80}><path d="M -20 -20 L 24 0 L -20 20 L -12 0 Z" fill="#FFF" /></svg></div>
				</div>
			</div>
			<div style={{position: 'absolute', top: 26, left: 180, width: 130, height: 22, borderRadius: 14, background: '#22304D'}} />
		</div>
	);
};

export const Bub: React.FC<{w: number; h: number; dir?: 1 | -1; fill: string; children?: React.ReactNode}> = ({w, h, dir = 1, fill, children}) => (
	<g><path transform={`scale(${dir} 1)`} d={`M ${-w / 2 + 34} ${-h / 2} H ${w / 2 - 34} Q ${w / 2} ${-h / 2} ${w / 2} ${-h / 2 + 34} V ${h / 2 - 34} Q ${w / 2} ${h / 2} ${w / 2 - 34} ${h / 2} H ${-w / 2 + 84} L ${-w / 2 + 22} ${h / 2 + 34} L ${-w / 2 + 40} ${h / 2} Q ${-w / 2} ${h / 2} ${-w / 2} ${h / 2 - 34} V ${-h / 2 + 34} Q ${-w / 2} ${-h / 2} ${-w / 2 + 34} ${-h / 2} Z`} fill={fill} stroke={L} strokeWidth={4.5} strokeLinejoin="round" />{children}</g>
);
export const Txt: React.FC<{y?: number; size: number; fill?: string; children: React.ReactNode}> = ({y = 0, size, fill = '#FFF', children}) => <text y={y + size * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={fill}>{children}</text>;
export const Shield: React.FC<{s?: number}> = ({s = 1}) => <g transform={`scale(${s})`} strokeLinejoin="round"><path d="M 0 -100 C 34 -76 66 -70 88 -70 C 92 10 66 68 0 104 C -66 68 -92 10 -88 -70 C -66 -70 -34 -76 0 -100 Z" fill="#5FAFE6" stroke={L} strokeWidth={6} /><path d="M 0 -80 C 28 -60 52 -55 70 -54 C 72 8 52 56 0 84 C -52 56 -72 8 -70 -54 C -52 -55 -28 -60 0 -80 Z" fill="#A9D9F8" /><g transform="translate(0 6)"><HeartShape s={1.02} stroke="#FFF" /></g></g>;
export const Dumbbell: React.FC = () => <g stroke={L} strokeWidth={5} strokeLinejoin="round"><rect x={-60} y={-11} width={120} height={22} fill="#C9CED6" />{[-1, 1].map((s) => <g key={s} transform={`scale(${s} 1)`}><rect x={52} y={-56} width={34} height={112} rx={12} fill="#56617D" /><rect x={86} y={-38} width={26} height={76} rx={10} fill="#76819E" /></g>)}</g>;
export const Clock: React.FC<{a: number}> = ({a}) => <g><circle r={62} fill="#FFFDF6" stroke={L} strokeWidth={6} />{Array.from({length: 12}).map((_, i) => <path key={i} transform={`rotate(${i * 30})`} d="M 0 -52 V -44" stroke={L} strokeWidth={4} />)}<path transform={`rotate(${a})`} d="M 0 8 V -40" stroke="#3E8FD0" strokeWidth={7} strokeLinecap="round" /><path transform={`rotate(${a / 12})`} d="M 0 6 V -26" stroke={L} strokeWidth={8} strokeLinecap="round" /><circle r={6} fill={L} /></g>;
export const Calm: React.FC<{t: number; o?: number; n?: number}> = ({t, o = 1, n = 14}) => <g opacity={o}>{Array.from({length: n}).map((_, i) => { const p = (t * (0.07 + rnd(i) * 0.05) + rnd(i + 20)) % 1; return <circle key={i} cx={rnd(i + 60) * 1080 + Math.sin(t + i) * 34} cy={1360 - p * 980} r={6 + rnd(i + 9) * 16} fill="#FFFFFF" opacity={Math.sin(p * Math.PI) * 0.45} />; })}</g>;
export const Embers: React.FC<{t: number; o: number}> = ({t, o}) => o <= 0.02 ? null : <g opacity={o}>{Array.from({length: 26}).map((_, i) => { const p = (t * (0.35 + rnd(i) * 0.35) + rnd(i + 20)) % 1; return <circle key={i} cx={rnd(i + 60) * 1080 + Math.sin(t * 3 + i) * 26} cy={1500 - p * 1200} r={4 + rnd(i + 9) * 7} fill={i % 2 ? GOLD : ORANGE} opacity={Math.sin(p * Math.PI) * 0.9} />; })}</g>;
export const pulse = (t: number, a: number, b: number, f = 0.25) => ramp(t, a, a + f, easeIO) * (1 - ramp(t, b - f, b, easeIO));
export {sp};
