import React from 'react';
import {interpolate, spring, Easing, random} from 'remotion';

export const FPS = 30;
export const NAVY = '#080E29';
export const BLUE = '#244BFF';
export const LIME = '#D4FF00';
export const WHITE = '#FFFFFF';
export const FONT = 'Mont';
export const MONO = 'JBMono';

// Instagram safe zone (strict): X 65..880, Y 250..1520
export const SX = 65, SY = 250, SW = 815, SH = 1270;
export const CX = SX + SW / 2; // 472.5
export const CY = SY + SH / 2; // 885

export const F = (t: number) => Math.round(t * FPS);

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const lerp = (f: number, a: number, b: number, from: number, to: number, ease: (n: number) => number = Easing.bezier(0.22, 1, 0.36, 1)) =>
	interpolate(f, [a, b], [from, to], {...clamp, easing: ease});

export const sp = (f: number, at: number, cfg: Partial<{damping: number; stiffness: number; mass: number}> = {}) =>
	spring({frame: f - at, fps: FPS, config: {damping: 14, stiffness: 140, mass: 0.9, ...cfg}});

// bouncy overshoot
export const pop = (f: number, at: number) => sp(f, at, {damping: 9, stiffness: 160, mass: 0.8});
export const soft = (f: number, at: number) => sp(f, at, {damping: 20, stiffness: 90, mass: 1});

export const EIO = Easing.bezier(0.65, 0, 0.35, 1);
export const EOUT = Easing.bezier(0.16, 1, 0.3, 1);
export const EIN = Easing.bezier(0.7, 0, 0.84, 0);

// decaying camera shake
export const shake = (f: number, at: number, amp = 18, dur = 14, seed = 1) => {
	if (f < at || f > at + dur) return {x: 0, y: 0, r: 0};
	const k = 1 - (f - at) / dur;
	const e = k * k;
	return {
		x: (random(`sx${seed}${f}`) - 0.5) * 2 * amp * e,
		y: (random(`sy${seed}${f}`) - 0.5) * 2 * amp * e,
		r: (random(`sr${seed}${f}`) - 0.5) * 2 * e * 1.2,
	};
};

// ---------- text measuring ----------
let probe: HTMLSpanElement | null = null;
export const measure = (text: string, size: number, weight = 900, ls = 0, family = FONT) => {
	if (!probe) {
		probe = document.createElement('span');
		probe.style.cssText = 'position:absolute;left:-99999px;top:0;white-space:pre;visibility:hidden';
		document.body.appendChild(probe);
	}
	probe.style.fontFamily = family;
	probe.style.fontWeight = String(weight);
	probe.style.fontSize = size + 'px';
	probe.style.letterSpacing = ls + 'px';
	probe.textContent = text;
	return probe.getBoundingClientRect().width;
};
export const fit = (text: string, maxW: number, maxSize: number, weight = 900, ls = 0) =>
	Math.floor(Math.min(maxSize, (maxSize * maxW) / measure(text, maxSize, weight, ls)));

// ---------- kinetic text ----------
type Mode = 'up' | 'flip' | 'scale' | 'blur' | 'drop' | 'slam';
export const Letters: React.FC<{
	text: string; f: number; at: number; size: number; color?: string; weight?: number;
	stagger?: number; mode?: Mode; ls?: number; style?: React.CSSProperties; out?: number; glow?: string;
}> = ({text, f, at, size, color = WHITE, weight = 900, stagger = 1.4, mode = 'up', ls = 0, style, out, glow}) => {
	const chars = [...text];
	return (
		<div style={{display: 'flex', justifyContent: 'center', whiteSpace: 'pre', perspective: 900, fontFamily: FONT, fontWeight: weight, fontSize: size, color, letterSpacing: ls, lineHeight: 1, ...style}}>
			{chars.map((ch, i) => {
				const s = mode === 'slam' ? pop(f, at + i * stagger) : sp(f, at + i * stagger, {damping: 13, stiffness: 170});
				let tr = '', op = Math.min(1, s * 1.6), fl = '';
				if (mode === 'up') tr = `translateY(${(1 - s) * size * 0.6}px) rotateX(${(1 - s) * -80}deg)`;
				if (mode === 'flip') tr = `rotateY(${(1 - s) * 95}deg) translateZ(${(1 - s) * 120}px)`;
				if (mode === 'scale') tr = `scale(${0.2 + s * 0.8})`;
				if (mode === 'blur') { tr = `translateX(${(1 - s) * 40}px)`; fl = `blur(${(1 - Math.min(1, s)) * 14}px)`; }
				if (mode === 'drop') tr = `translateY(${(1 - s) * -size}px) rotate(${(1 - s) * (i % 2 ? 14 : -14)}deg)`;
				if (mode === 'slam') tr = `scale(${2.6 - 1.6 * s}) translateZ(0)`;
				if (out !== undefined && f > out) {
					const o = lerp(f, out + i * 0.6, out + i * 0.6 + 8, 0, 1, EIN);
					tr += ` translateY(${-o * size * 0.8}px)`;
					op *= 1 - o;
				}
				return (
					<span key={i} style={{display: 'inline-block', transform: tr, opacity: f < at + i * stagger ? 0 : op, filter: fl, transformOrigin: '50% 80%', textShadow: glow}}>
						{ch === ' ' ? ' ' : ch}
					</span>
				);
			})}
		</div>
	);
};

// word-by-word mask reveal (each word slides up from behind a mask)
export const Words: React.FC<{
	words: {t: string; at: number; color?: string; hl?: boolean}[]; f: number; size: number; color?: string; weight?: number;
	gap?: number; style?: React.CSSProperties; hlColor?: string; hlText?: string; from?: 'bottom' | 'left'; wrap?: boolean;
}> = ({words, f, size, color = WHITE, weight = 900, gap = 0.28, style, hlColor = LIME, hlText = NAVY, from = 'bottom', wrap = false}) => (
	<div style={{display: 'flex', flexWrap: wrap ? 'wrap' : 'nowrap', whiteSpace: 'nowrap', justifyContent: 'center', fontFamily: FONT, fontWeight: weight, fontSize: size, lineHeight: 1.08, color, ...style}}>
		{words.map((w, i) => {
			const s = sp(f, w.at, {damping: 16, stiffness: 160});
			const hs = lerp(f, w.at + 3, w.at + 11, 0, 1);
			const tr = from === 'bottom' ? `translateY(${(1 - s) * 105}%)` : `translateX(${(1 - s) * -105}%)`;
			return (
				<span key={i} style={{display: 'inline-block', overflow: 'hidden', margin: `0 ${size * gap * 0.5}px`, padding: w.hl ? `0 ${size * 0.12}px` : 0, position: 'relative', opacity: f < w.at ? 0 : 1}}>
					{w.hl && <span style={{position: 'absolute', inset: `${size * 0.04}px 0`, background: hlColor, transform: `scaleX(${hs})`, transformOrigin: 'left', borderRadius: size * 0.08}} />}
					<span style={{display: 'inline-block', position: 'relative', transform: tr, color: w.hl ? (hs > 0.5 ? hlText : w.color ?? color) : w.color ?? color}}>{w.t}</span>
				</span>
			);
		})}
	</div>
);

// lime marker highlight box (reference style)
export const Hl: React.FC<{f: number; at: number; children: React.ReactNode; size: number; bg?: string; fg?: string; style?: React.CSSProperties; rot?: number}> = ({f, at, children, size, bg = LIME, fg = NAVY, style, rot = 0}) => {
	const s = lerp(f, at, at + 9, 0, 1);
	const t = sp(f, at + 3, {damping: 12, stiffness: 180});
	return (
		<div style={{position: 'relative', display: 'inline-block', whiteSpace: 'nowrap', padding: `${size * 0.08}px ${size * 0.22}px`, fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.05, transform: `rotate(${rot}deg)`, ...style}}>
			<div style={{position: 'absolute', inset: 0, background: bg, transform: `scaleX(${s})`, transformOrigin: 'left', borderRadius: size * 0.12, boxShadow: bg === LIME ? `0 0 ${size * 0.6}px ${LIME}66` : undefined}} />
			<div style={{position: 'relative', color: fg, opacity: f < at + 3 ? 0 : 1, transform: `scale(${0.7 + 0.3 * t})`}}>{children}</div>
		</div>
	);
};

// glass panel
export const Glass: React.FC<{w: number; h: number; children?: React.ReactNode; style?: React.CSSProperties; tint?: string; r?: number; bar?: boolean; title?: string; dark?: boolean}> = ({w, h, children, style, tint = 'rgba(255,255,255,0.10)', r = 26, bar = true, title, dark}) => (
	<div style={{position: 'absolute', width: w, height: h, borderRadius: r, overflow: 'hidden',
		background: `linear-gradient(140deg, ${tint}, rgba(255,255,255,0.03) 60%)`,
		border: `1.5px solid ${dark ? 'rgba(8,14,41,0.25)' : 'rgba(255,255,255,0.28)'}`,
		boxShadow: '0 40px 80px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.35)', ...style}}>
		<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(115deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 32%)'}} />
		{bar && (
			<div style={{height: 46, display: 'flex', alignItems: 'center', gap: 10, padding: '0 18px', borderBottom: '1px solid rgba(255,255,255,0.14)'}}>
				{[0, 1, 2].map((i) => <div key={i} style={{width: 13, height: 13, borderRadius: 7, background: i === 0 ? LIME : 'rgba(255,255,255,0.45)'}} />)}
				{title && <div style={{marginLeft: 10, fontFamily: MONO, fontSize: 18, color: dark ? NAVY : 'rgba(255,255,255,0.75)'}}>{title}</div>}
			</div>
		)}
		<div style={{position: 'relative', width: '100%', height: bar ? h - 46 : h}}>{children}</div>
	</div>
);

// fake code lines
export const Code: React.FC<{n: number; seed: string; w: number; f: number; speed?: number; dim?: number}> = ({n, seed, w, f, speed = 0, dim = 1}) => {
	const toks = ['const', 'render', '=>', 'import', '{ }', 'async', 'await', 'npm', 'git push', 'useEffect', '<div>', 'return', 'interpolate', 'fetch()', 'API_KEY', '0x3F', 'deploy', 'if (err)'];
	return (
		<div style={{padding: '14px 20px', fontFamily: MONO, fontSize: 19, lineHeight: '30px', transform: `translateY(${-((f * speed) % 30)}px)`}}>
			{Array.from({length: n}).map((_, i) => {
				const r = random(seed + i);
				const ind = Math.floor(random(seed + 'i' + i) * 3) * 26;
				const c = r > 0.75 ? LIME : r > 0.45 ? '#8EA4FF' : 'rgba(255,255,255,0.75)';
				return (
					<div key={i} style={{whiteSpace: 'nowrap', overflow: 'hidden', width: w - 40, paddingLeft: ind, color: c, opacity: dim}}>
						<span style={{color: 'rgba(255,255,255,0.3)', marginRight: 14}}>{String(i + 1).padStart(2, '0')}</span>
						{toks[Math.floor(r * toks.length)]} {toks[Math.floor(random(seed + 'b' + i) * toks.length)]}
						<span style={{display: 'inline-block', marginLeft: 10, width: 40 + random(seed + 'w' + i) * 160, height: 10, borderRadius: 5, background: c, opacity: 0.35}} />
					</div>
				);
			})}
		</div>
	);
};

// Claude-style mark (placeholder until official logo file is provided)
export const ClaudeMark: React.FC<{size: number; spin?: number}> = ({size, spin = 0}) => (
	<svg width={size} height={size} viewBox="-50 -50 100 100" style={{transform: `rotate(${spin}deg)`}}>
		{Array.from({length: 12}).map((_, i) => (
			<rect key={i} x={-4.5} y={-46} width={9} height={40 + (i % 3) * 3} rx={4.5} fill="#D97757" transform={`rotate(${i * 30 + (i % 2) * 6})`} />
		))}
	</svg>
);

// phone frame
export const Phone: React.FC<{w: number; children?: React.ReactNode; style?: React.CSSProperties; glow?: string}> = ({w, children, style, glow = LIME}) => {
	const h = w * 2.08;
	return (
		<div style={{position: 'absolute', width: w, height: h, borderRadius: w * 0.16, background: 'linear-gradient(145deg,#2a3160,#0b112e 45%,#1b2350)', padding: w * 0.035,
			boxShadow: `0 ${w * 0.25}px ${w * 0.4}px rgba(0,0,0,0.55), 0 0 ${w * 0.35}px ${glow}55, inset 0 0 0 2px rgba(255,255,255,0.25)`, ...style}}>
			<div style={{position: 'relative', width: '100%', height: '100%', borderRadius: w * 0.13, overflow: 'hidden', background: '#0d1336'}}>
				{children}
				<div style={{position: 'absolute', top: w * 0.03, left: '50%', width: w * 0.3, height: w * 0.075, marginLeft: -w * 0.15, borderRadius: w, background: '#000'}} />
				<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(120deg, rgba(255,255,255,0.20), rgba(255,255,255,0) 35%)', pointerEvents: 'none'}} />
			</div>
		</div>
	);
};

// Claude chat UI inside phone
export const ChatUI: React.FC<{w: number; f: number; typed?: string; caret?: boolean; sendAt?: number; greet?: boolean}> = ({w, f, typed = '', caret = false, sendAt, greet = true}) => {
	const u = w / 300;
	const press = sendAt !== undefined ? 1 - 0.25 * Math.sin(Math.PI * lerp(f, sendAt, sendAt + 6, 0, 1)) : 1;
	return (
		<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#F6F1EA,#EFE8DD)', fontFamily: FONT}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 10 * u, padding: `${48 * u}px ${18 * u}px ${12 * u}px`}}>
				<ClaudeMark size={30 * u} spin={f * 0.6} />
				<div style={{fontWeight: 800, fontSize: 22 * u, color: '#2b2118'}}>Claude</div>
			</div>
			{greet && (
				<div style={{padding: `${60 * u}px ${22 * u}px 0`, textAlign: 'center'}}>
					<div style={{margin: '0 auto', width: 64 * u}}><ClaudeMark size={64 * u} spin={f * 0.4} /></div>
					<div style={{marginTop: 18 * u, fontWeight: 700, fontSize: 21 * u, color: '#2b2118', lineHeight: 1.25}}>Сәлем! Бүгін немен көмектесейін?</div>
				</div>
			)}
			<div style={{position: 'absolute', left: 14 * u, right: 14 * u, bottom: 30 * u, minHeight: 64 * u, borderRadius: 22 * u, background: '#fff', boxShadow: '0 6px 20px rgba(0,0,0,0.12)', padding: `${14 * u}px ${60 * u}px ${14 * u}px ${16 * u}px`, fontSize: 17 * u, fontWeight: 600, color: '#2b2118', lineHeight: 1.3}}>
				{typed || <span style={{color: '#9a8f84'}}>Claude-ге жазыңыз…</span>}
				{caret && Math.floor(f / 8) % 2 === 0 && <span style={{display: 'inline-block', width: 2.5 * u, height: 20 * u, background: '#D97757', marginLeft: 2, verticalAlign: 'middle'}} />}
				<div style={{position: 'absolute', right: 10 * u, bottom: 10 * u, width: 44 * u, height: 44 * u, borderRadius: 14 * u, background: typed ? '#D97757' : '#e8ddd2', transform: `scale(${press})`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
					<svg width={22 * u} height={22 * u} viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
				</div>
			</div>
		</div>
	);
};

// depth-of-field particles
export const Dust: React.FC<{f: number; n?: number; color?: string; seed?: string; speed?: number; area?: [number, number, number, number]}> = ({f, n = 40, color = WHITE, seed = 'd', speed = 1, area = [0, 0, 1080, 1920]}) => (
	<>
		{Array.from({length: n}).map((_, i) => {
			const z = random(seed + 'z' + i);
			const x = area[0] + random(seed + 'x' + i) * area[2] + Math.sin(f / 40 + i) * 20 * z;
			const y = area[1] + ((random(seed + 'y' + i) * area[3] - f * speed * (0.4 + z * 1.6)) % area[3] + area[3]) % area[3];
			const s = 3 + z * 9;
			return <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: s, background: color, opacity: 0.15 + z * 0.5, filter: `blur(${(1 - z) * 3 + (z > 0.85 ? 3 : 0)}px)`}} />;
		})}
	</>
);

export const Abs: React.FC<{x: number; y: number; children?: React.ReactNode; style?: React.CSSProperties}> = ({x, y, children, style}) => (
	<div style={{position: 'absolute', left: x, top: y, ...style}}>{children}</div>
);

// centered absolutely at (x,y)
export const C: React.FC<{x: number; y: number; children?: React.ReactNode; style?: React.CSSProperties; w?: number}> = ({x, y, children, style, w}) => (
	<div style={{position: 'absolute', left: x, top: y, width: w ?? 0, transform: 'translate(-50%,-50%)', display: 'flex', justifyContent: 'center', alignItems: 'center', ...style}}><div style={{flexShrink: 0, display: 'flex', justifyContent: 'center'}}>{children}</div></div>
);
