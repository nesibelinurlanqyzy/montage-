import React, {useEffect, useState} from 'react';
import {AbsoluteFill, useCurrentFrame, staticFile, continueRender, delayRender, random, Img, OffthreadVideo, Sequence, interpolate} from 'remotion';
import {
	NAVY, BLUE, LIME, WHITE, FONT, MONO, SX, SY, SW, SH, CX, CY, F, lerp, sp, pop, soft, EIO, EIN, EOUT, shake, fit, measure,
	Letters, Words, Hl, Glass, Code, ClaudeMark, Phone, ChatUI, Dust, C, clamp,
} from './lib';

const PROMPT = 'Маған ерекше видео, анимация және сайт жасап бер';
export const GUIDE_COVER: string | null = 'guide.jpg'; // set to 'guide.jpg' when provided
export const CLAUDE_LOGO: string | null = null; // set to 'claude.png' when provided

// ======================= BACKGROUND =======================
type BgLayer = {t: number; c: string; mode: 'circle' | 'up' | 'left' | 'none'; x?: number; y?: number};
const BG: BgLayer[] = [
	{t: -1, c: NAVY, mode: 'none'},
	{t: 9.11, c: LIME, mode: 'circle', x: CX, y: CY},
	{t: 11.45, c: BLUE, mode: 'up'},
	{t: 21.5, c: NAVY, mode: 'circle', x: CX, y: CY + 150},
	{t: 24.12, c: BLUE, mode: 'left'},
	{t: 31.8, c: NAVY, mode: 'circle', x: CX, y: CY},
	{t: 37.86, c: LIME, mode: 'circle', x: CX, y: CY},
	{t: 42.0, c: BLUE, mode: 'up'},
];
export const bgAt = (f: number) => {
	let c = NAVY;
	for (const l of BG) if (f >= F(l.t) + 4) c = l.c;
	return c;
};

const BgFill: React.FC<{c: string; f: number; seed: number}> = ({c, f, seed}) => {
	const gx = 50 + Math.sin(f / 70 + seed) * 25, gy = 35 + Math.cos(f / 90 + seed) * 20;
	if (c === LIME) {
		return (
			<AbsoluteFill style={{background: `radial-gradient(circle at ${gx}% ${gy}%, #F2FF9E 0%, ${LIME} 45%, #B8E000 100%)`}}>
				<AbsoluteFill style={{backgroundImage: `radial-gradient(${NAVY}22 2px, transparent 2.5px)`, backgroundSize: '46px 46px', backgroundPosition: `${f * 0.4}px ${f * 0.8}px`}} />
			</AbsoluteFill>
		);
	}
	const base = c === BLUE ? `radial-gradient(circle at ${gx}% ${gy}%, #5C7BFF 0%, ${BLUE} 40%, #1631B8 80%, #0E1F7A 100%)`
		: `radial-gradient(circle at ${gx}% ${gy}%, #1A2A8C 0%, #0D1745 35%, ${NAVY} 75%)`;
	return (
		<AbsoluteFill style={{background: base}}>
			<div style={{position: 'absolute', left: -600, right: -600, bottom: -200, height: 1100, transform: 'perspective(800px) rotateX(72deg)', transformOrigin: 'bottom',
				backgroundImage: `linear-gradient(${c === BLUE ? 'rgba(255,255,255,0.22)' : 'rgba(36,75,255,0.55)'} 2px, transparent 2px), linear-gradient(90deg, ${c === BLUE ? 'rgba(255,255,255,0.22)' : 'rgba(36,75,255,0.55)'} 2px, transparent 2px)`,
				backgroundSize: '90px 90px', backgroundPosition: `0 ${f * 3}px`, maskImage: 'linear-gradient(to top, black 10%, transparent 85%)', WebkitMaskImage: 'linear-gradient(to top, black 10%, transparent 85%)'}} />
			<div style={{position: 'absolute', width: 900, height: 900, left: 700 + Math.sin(f / 50) * 80, top: -300 + Math.cos(f / 60) * 60, borderRadius: 900, background: c === BLUE ? '#7A93FF' : BLUE, filter: 'blur(160px)', opacity: 0.45}} />
			<div style={{position: 'absolute', width: 700, height: 700, left: -350, top: 1200 + Math.sin(f / 45) * 80, borderRadius: 700, background: c === BLUE ? NAVY : '#3F2BFF', filter: 'blur(150px)', opacity: 0.5}} />
		</AbsoluteFill>
	);
};

const Background: React.FC<{f: number}> = ({f}) => (
	<AbsoluteFill>
		{BG.map((l, i) => {
			const s = F(l.t);
			if (l.mode !== 'none' && f < s) return null;
			const next = BG[i + 1];
			if (next && f > F(next.t) + 20) return null;
			const p = l.mode === 'none' ? 1 : lerp(f, s, s + 13, 0, 1, EOUT);
			let clip = 'none';
			if (l.mode === 'circle') clip = `circle(${p * 2300}px at ${l.x}px ${l.y}px)`;
			if (l.mode === 'up') clip = `inset(${(1 - p) * 100}% 0 0 0)`;
			if (l.mode === 'left') clip = `inset(0 0 0 ${(1 - p) * 100}%)`;
			return (
				<AbsoluteFill key={i} style={{clipPath: clip}}>
					<BgFill c={l.c} f={f} seed={i} />
				</AbsoluteFill>
			);
		})}
	</AbsoluteFill>
);

// ======================= HUD =======================
const Hud: React.FC<{f: number}> = ({f}) => {
	const bg = bgAt(f);
	const col = bg === LIME ? NAVY : WHITE;
	const acc = bg === LIME ? NAVY : LIME;
	const left = Math.max(0, 44 - Math.floor(f / 30));
	const prog = (f % 30) / 30;
	const br = (x: number, y: number, rx: number, ry: number) => (
		<div style={{position: 'absolute', left: x, top: y, width: 34, height: 34, borderLeft: `3px solid ${col}`, borderTop: `3px solid ${col}`, transform: `scale(${rx},${ry})`, opacity: 0.35}} />
	);
	return (
		<AbsoluteFill>
			{br(SX - 20, SY - 30, 1, 1)}{br(SX + SW - 14, SY - 30, -1, 1)}{br(SX - 20, SY + SH - 4, 1, -1)}{br(SX + SW - 14, SY + SH - 4, -1, -1)}
			<svg style={{position: 'absolute', left: 925, top: 92}} width={110} height={110}>
				<circle cx={55} cy={55} r={46} stroke={col} strokeOpacity={0.25} strokeWidth={3} fill="none" />
				<circle cx={55} cy={55} r={46} stroke={acc} strokeWidth={4} fill="none" strokeDasharray={289} strokeDashoffset={289 * prog} transform="rotate(-90 55 55)" strokeLinecap="round" />
			</svg>
			<div style={{position: 'absolute', left: 925, top: 92, width: 110, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontSize: 22, color: col, fontWeight: 700}}>00:{String(left).padStart(2, '0')}</div>
			<div style={{position: 'absolute', left: SX, top: 206, fontFamily: MONO, fontSize: 16, color: col, opacity: 0.45, letterSpacing: 3}}>● AI · MOTION · KZ</div>
		</AbsoluteFill>
	);
};

// ======================= SCENE 1: ТЕХНИКА =======================
const QMarks: React.FC<{f: number; cx: number; cy: number; rx: number; ry: number; n?: number; col?: string; gather?: number}> = ({f, cx, cy, rx, ry, n = 7, col = WHITE, gather = 0}) => (
	<>
		{Array.from({length: n}).map((_, i) => {
			const a = (i / n) * Math.PI * 2 + f * 0.025;
			const d = Math.sin(a);
			const k = 1 - gather;
			const s = 0.7 + (d + 1) * 0.35;
			return (
				<div key={i} style={{position: 'absolute', left: cx + Math.cos(a) * rx * k, top: cy + d * ry * k, transform: `translate(-50%,-50%) scale(${s}) rotate(${Math.sin(f / 20 + i) * 15}deg)`,
					fontFamily: FONT, fontWeight: 900, fontSize: 110, color: 'transparent', WebkitTextStroke: `3px ${col}`, opacity: 0.25 + (d + 1) * 0.3, filter: `blur(${Math.abs(d) > 0.7 ? 3 : 0}px)`, zIndex: d > 0 ? 5 : 0}}>?</div>
			);
		})}
	</>
);

const Interface: React.FC<{f: number; x: number; y: number; s?: number}> = ({f, x, y, s = 1}) => {
	const e = sp(f, -10, {damping: 15, stiffness: 90});
	return (
		<div style={{position: 'absolute', left: x, top: y, perspective: 1400, transform: `scale(${s})`}}>
			<div style={{transformStyle: 'preserve-3d', transform: `rotateY(${-24 + f * 0.15}deg) rotateX(${12 - f * 0.05}deg) translateZ(${(1 - e) * -600}px)`}}>
				<div style={{position: 'absolute', transform: 'translate3d(-470px,-330px,-260px)', filter: 'blur(2px)', opacity: 0.7}}>
					<Glass w={360} h={240} title="build.log"><Code n={6} seed="bl" w={360} f={f} speed={0.8} dim={0.7} /></Glass>
				</div>
				<div style={{position: 'absolute', transform: 'translate3d(150px,140px,-200px)', filter: 'blur(1.5px)', opacity: 0.8}}>
					<Glass w={330} h={220} title="settings.json">
						{[0, 1, 2, 3].map((i) => (
							<div key={i} style={{margin: '18px 20px', height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.2)'}}>
								<div style={{width: `${40 + 40 * Math.abs(Math.sin(f / 18 + i))}%`, height: '100%', borderRadius: 5, background: i % 2 ? LIME : '#8EA4FF'}} />
							</div>
						))}
					</Glass>
				</div>
				<div style={{position: 'absolute', transform: 'translate3d(-340px,-230px,0)'}}>
					<Glass w={680} h={460} title="terminal — zsh" tint="rgba(36,75,255,0.28)">
						<div style={{display: 'flex', height: '100%'}}>
							<div style={{width: 150, borderRight: '1px solid rgba(255,255,255,0.12)', padding: 16}}>
								{Array.from({length: 7}).map((_, i) => <div key={i} style={{height: 12, margin: '12px 0', borderRadius: 6, width: `${50 + random('sb' + i) * 50}%`, background: i === 2 ? LIME : 'rgba(255,255,255,0.25)'}} />)}
							</div>
							<div style={{flex: 1, overflow: 'hidden'}}><Code n={14} seed="main" w={530} f={f} speed={1.2} /></div>
						</div>
					</Glass>
				</div>
			</div>
		</div>
	);
};

const S1: React.FC<{f: number}> = ({f}) => {
	const ex = lerp(f, 84, 96, 0, 1, EIN);
	const s1 = fit('МЕН ТЕХНИКАНЫ', 760, 104);
	const s2 = fit('ТҮСІНБЕЙМІН', 770, 150);
	return (
		<AbsoluteFill style={{transform: `translateX(${-ex * 1150}px) scale(${1 + f * 0.0005})`, filter: `blur(${ex * 18}px)`}}>
			<QMarks f={f} cx={CX} cy={SY + 790} rx={400} ry={330} />
			<Interface f={f} x={CX} y={SY + 860} s={1.08} />
			<C x={CX} y={SY + 100}>
				<Words f={f} size={s1} words={[{t: 'МЕН', at: -6}, {t: 'ТЕХНИКАНЫ', at: F(0.5)}]} />
			</C>
			<C x={CX} y={SY + 100 + s1 * 0.62 + s2 * 0.62}>
				<Letters text="ТҮСІНБЕЙМІН" f={f} at={F(1.34)} size={s2} stagger={1.3} mode="up" glow="0 10px 40px rgba(0,0,0,0.5)" />
			</C>
		</AbsoluteFill>
	);
};

// ======================= SCENE 2: АҒЫЛШЫН =======================
const EN = ['Settings', 'Deploy', 'Upload file', 'Terminal', 'API key', 'Repository', 'Commit changes', 'Sign in', 'Error 404', 'Prompt', 'Download', 'Workflow', 'Branch', 'Install', 'Permission denied', 'Submit', 'Render', 'Account'];
const S2: React.FC<{f: number}> = ({f}) => {
	const l = f - 84;
	const enter = lerp(l, 0, 12, 1, 0, EOUT);
	const ex = lerp(f, F(4.82), F(4.82) + 9, 0, 1, EIN);
	const s1 = fit('АҒЫЛШЫН ТІЛІН', 740, 110);
	const s2 = fit('БІЛМЕЙМІН', 760, 150);
	const rows = ['English', 'Deutsch', 'Español', 'Français', 'Қазақша?'];
	const hov = Math.min(4, Math.floor(lerp(l, 8, 52, 0, 4.99, (n) => n)));
	const sel = sp(l, 6, {damping: 14});
	return (
		<AbsoluteFill style={{transform: `translateX(${enter * 1150}px) scale(${1 + ex * 1.8})`, opacity: 1 - ex, filter: `blur(${(enter + ex) * 16}px)`}}>
			{EN.map((w, i) => {
				const z = random('enz' + i);
				const x = random('enx' + i) * 1000 - 40 + Math.sin(l / 15 + i) * 30 + (random('g' + i + Math.floor(l / 3)) > 0.93 ? 25 : 0);
				const y = 260 + random('eny' + i) * 1350 - l * (1 + z * 2);
				return <div key={i} style={{position: 'absolute', left: x, top: y, fontFamily: MONO, fontSize: 26 + z * 40, color: i % 4 === 0 ? LIME : WHITE, opacity: 0.2 + z * 0.45, filter: `blur(${z < 0.35 ? 3 : 0}px)`, whiteSpace: 'nowrap', transform: `rotate(${(random('enr' + i) - 0.5) * 20}deg)`}}>{w}</div>;
			})}
			<div style={{position: 'absolute', left: CX, top: SY + 800, perspective: 1200}}>
				<div style={{transform: `translate(-50%,-50%) rotateY(${18 - sel * 6 + Math.sin(l / 20) * 4}deg) rotateX(${10 - sel * 4}deg) scale(${0.7 + 0.3 * sel})`, transformStyle: 'preserve-3d'}}>
					<Glass w={520} h={470} title="Language / Тіл" tint="rgba(36,75,255,0.35)" style={{position: 'relative'}}>
						{rows.map((r, i) => (
							<div key={i} style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '10px 18px', padding: '0 20px', height: 66, borderRadius: 14,
								background: i === hov ? 'rgba(212,255,0,0.18)' : 'rgba(255,255,255,0.06)', border: i === hov ? `2px solid ${LIME}` : '2px solid transparent',
								fontFamily: FONT, fontWeight: 700, fontSize: 30, color: WHITE}}>
								{r}
								{i === 0 && <span style={{color: LIME, fontSize: 30}}>✓</span>}
							</div>
						))}
					</Glass>
					<svg width={46} height={56} viewBox="0 0 24 30" style={{position: 'absolute', left: 380 + Math.sin(l / 6) * 20, top: 100 + hov * 76, transform: 'translateZ(40px)'}}>
						<path d="M2 2 L2 24 L8 18 L12 28 L16 26 L12 16 L20 16 Z" fill={WHITE} stroke={NAVY} strokeWidth={1.6} />
					</svg>
				</div>
			</div>
			<C x={CX} y={SY + 110}>
				<Words f={f} size={s1} words={[{t: 'АҒЫЛШЫН', at: F(3.09), hl: true}, {t: 'ТІЛІН', at: F(3.5)}]} />
			</C>
			<C x={CX} y={SY + 110 + s1 * 0.62 + s2 * 0.62 + 10}>
				<Letters text="БІЛМЕЙМІН" f={f} at={F(3.74)} size={s2} mode="blur" stagger={1.1} />
			</C>
		</AbsoluteFill>
	);
};

// ======================= SCENE 3: НОУТБУК =======================
const Laptop: React.FC<{f: number; w?: number}> = ({f, w = 560}) => {
	const h = w * 0.62;
	return (
		<div style={{position: 'relative', width: w, height: h, transformStyle: 'preserve-3d'}}>
			<div style={{position: 'absolute', inset: 0, borderRadius: 22, background: 'linear-gradient(160deg,#39418a,#121a4a)', padding: 14, transformOrigin: 'bottom', transform: 'rotateX(-6deg)', boxShadow: `0 0 80px ${BLUE}88`}}>
				<div style={{width: '100%', height: '100%', borderRadius: 12, overflow: 'hidden', background: `linear-gradient(160deg, ${BLUE}, #0C1650)`}}>
					<Code n={10} seed="lap" w={w - 28} f={f} speed={1} />
				</div>
			</div>
			<div style={{position: 'absolute', left: -w * 0.08, top: h - 4, width: w * 1.16, height: w * 0.7, transformOrigin: 'top', transform: 'rotateX(84deg)', borderRadius: 24, background: 'linear-gradient(180deg,#2c3478,#151c4c)', boxShadow: 'inset 0 0 0 2px rgba(255,255,255,0.15)'}}>
				<div style={{margin: '8% 10%', height: '55%', borderRadius: 10, backgroundImage: 'linear-gradient(rgba(255,255,255,0.18) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.18) 2px, transparent 2px)', backgroundSize: '28px 28px'}} />
			</div>
		</div>
	);
};

const S3: React.FC<{f: number}> = ({f}) => {
	const at = F(4.82);
	const e = pop(f, at + 2);
	const out = lerp(f, F(5.95), F(6.7), 0, 1, EIO);
	const xAt = F(5.56);
	const c1 = lerp(f, xAt, xAt + 5, 0, 1), c2 = lerp(f, xAt + 4, xAt + 9, 0, 1);
	const sh = shake(f, xAt + 2, 14, 10, 3);
	const s1 = fit('КОМПЬЮТЕРІМ', 790, 150);
	const s2 = fit('ДЕ ЖОҚ', 500, 120);
	const tOut = f > F(6.55) ? lerp(f, F(6.55), F(6.8), 0, 1, EIN) : 0;
	return (
		<AbsoluteFill style={{transform: `translate(${sh.x}px,${sh.y}px)`}}>
			<div style={{position: 'absolute', left: CX, top: SY + 800, perspective: 1500}}>
				<div style={{transformStyle: 'preserve-3d', transform: `translate(-50%,-50%) scale(1.15) translate3d(${out * 520}px,${out * -380}px,${out * -900}px) rotateX(${22 - out * 30}deg) rotateY(${-50 + e * 30 + f * 0.1 + out * 230}deg) rotateZ(${out * -25}deg) scale(${e * (1 - out * 0.6)})`, opacity: 1 - lerp(f, F(6.4), F(6.7), 0, 1)}}>
					<Laptop f={f} />
					<svg width={560} height={347} viewBox="0 0 560 347" style={{position: 'absolute', left: 0, top: 0, transform: 'translateZ(60px)', filter: `drop-shadow(0 0 24px ${LIME})`}}>
						<line x1={150} y1={50} x2={150 + 260 * c1} y2={50 + 250 * c1} stroke={LIME} strokeWidth={34} strokeLinecap="round" />
						<line x1={410} y1={50} x2={410 - 260 * c2} y2={50 + 250 * c2} stroke={LIME} strokeWidth={34} strokeLinecap="round" />
					</svg>
				</div>
			</div>
			<C x={CX} y={SY + 120} style={{opacity: 1 - tOut, transform: `translateY(${-tOut * 80}px)`}}>
				<Letters text="КОМПЬЮТЕРІМ" f={f} at={at} size={s1} mode="flip" stagger={1} />
			</C>
			<C x={CX} y={SY + 120 + s1 * 0.6 + s2 * 0.75} style={{opacity: 1 - tOut}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 20}}>
					<Letters text="ДЕ" f={f} at={F(5.3)} size={s2} mode="up" />
					<Hl f={f} at={xAt} size={s2}>ЖОҚ</Hl>
				</div>
			</C>
		</AbsoluteFill>
	);
};

// ======================= SCENE 4: КЕДЕРГІЛЕР + SHATTER =======================
const ALERTS = [
	{t: 6.78, x: CX - 215, y: SY + 210, w: 340, h: 160, a: '⚠ Қате!', b: 'Error 0x80070'},
	{t: 6.98, x: CX + 215, y: SY + 330, w: 310, h: 150, a: 'Access denied', b: 'Рұқсат жоқ'},
	{t: 7.18, x: CX - 220, y: CY + 330, w: 350, h: 170, a: 'Код жазу керек', b: '</> 2 400 жол'},
	{t: 7.38, x: CX + 225, y: CY + 430, w: 300, h: 150, a: 'English only', b: 'Language: EN'},
	{t: 7.58, x: CX - 10, y: SY + SH - 150, w: 380, h: 150, a: 'Ноутбук жоқ ✕', b: 'Device not found'},
	{t: 7.78, x: CX + 270, y: CY + 120, w: 240, h: 140, a: '???', b: 'help.exe'},
	{t: 7.98, x: CX - 285, y: CY + 110, w: 230, h: 140, a: '404', b: 'Not found'},
];
const AlertBox: React.FC<{a: string; b: string; w: number; h: number}> = ({a, b, w, h}) => (
	<div style={{width: w, height: h, borderRadius: 22, background: 'linear-gradient(150deg, rgba(60,80,200,0.85), rgba(14,22,70,0.92))', border: '2px solid rgba(255,255,255,0.3)', boxShadow: '0 30px 60px rgba(0,0,0,0.5)', overflow: 'hidden'}}>
		<div style={{height: 38, background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px'}}>
			{[0, 1, 2].map((i) => <div key={i} style={{width: 11, height: 11, borderRadius: 6, background: i === 0 ? LIME : 'rgba(255,255,255,0.4)'}} />)}
		</div>
		<div style={{padding: '14px 20px', fontFamily: FONT, fontWeight: 900, fontSize: 34, color: WHITE, whiteSpace: 'nowrap'}}>{a}</div>
		<div style={{padding: '0 20px', fontFamily: MONO, fontSize: 20, color: 'rgba(255,255,255,0.6)', whiteSpace: 'nowrap'}}>{b}</div>
	</div>
);

const S4: React.FC<{f: number}> = ({f}) => {
	const B = F(9.11); // break moment
	const push = lerp(f, F(6.7), B, 1, 1.1, EIO);
	const sh = f < B ? shake(f, F(8.4), 6, B - F(8.4), 7) : {x: 0, y: 0, r: 0};
	const tense = f < B ? lerp(f, F(8.2), B, 0, 1) : 0;
	const s1 = fit('МЕНІҢ ҚОЛЫМНАН', 700, 96);
	const s2 = fit('КЕЛМЕЙТІН ШЫҒАР…', 710, 96);
	const explode = (i: number, cx: number, cy: number) => {
		if (f < B) return null;
		const k = lerp(f, B, B + 22, 0, 1, EOUT);
		const dx = cx - CX, dy = cy - CY;
		const len = Math.hypot(dx, dy) || 1;
		return {k, x: (dx / len) * 1100 * k, y: (dy / len) * 1100 * k, r: (random('er' + i) - 0.5) * 360 * k};
	};
	return (
		<AbsoluteFill style={{transform: `scale(${push}) translate(${sh.x}px,${sh.y}px)`}}>
			{f < B && <QMarks f={f} cx={CX} cy={CY + 60} rx={420 - tense * 120} ry={520 - tense * 150} col={WHITE} />}
			{ALERTS.map((al, i) => {
				const s = pop(f, F(al.t));
				if (f < F(al.t)) return null;
				const g = lerp(f, F(al.t), B, 0, 0.12);
				const x = al.x + (CX - al.x) * g, y = al.y + (CY - al.y) * g;
				const ex = explode(i, x, y);
				if (ex) {
					// shards 3x2
					return (
						<React.Fragment key={i}>
							{[0, 1, 2, 3, 4, 5].map((j) => {
								const cx = (j % 3) / 3, cy = Math.floor(j / 3) / 2;
								const jx = (random('sj' + i + j) - 0.5) * 500 * ex.k, jy = (random('sk' + i + j) - 0.5) * 500 * ex.k;
								return (
									<div key={j} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) translate(${ex.x + jx}px,${ex.y + jy}px) rotate(${ex.r * (j % 2 ? 1 : -1)}deg) rotateX(${ex.r}deg) scale(${1 - ex.k * 0.4})`, opacity: 1 - ex.k,
										clipPath: `inset(${cy * 100}% ${(1 - cx - 1 / 3) * 100}% ${(1 - cy - 0.5) * 100}% ${cx * 100}%)`, filter: `blur(${ex.k * 8}px)`}}>
										<AlertBox {...al} />
									</div>
								);
							})}
						</React.Fragment>
					);
				}
				return (
					<div key={i} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(${(i % 2 ? 1 : -1) * (3 + Math.sin(f / 12 + i) * 2)}deg)`, opacity: Math.min(1, s * 2)}}>
						<AlertBox {...al} />
					</div>
				);
			})}
			{f < B + 22 && (() => {
				const k = f >= B ? lerp(f, B, B + 14, 0, 1, EOUT) : 0;
				return (
					<div style={{position: 'absolute', inset: 0, transform: `scale(${1 + k * 1.6})`, opacity: 1 - k, filter: `blur(${k * 20}px)`}}>
						<C x={CX} y={CY - 70}>
							<Letters text="МЕНІҢ ҚОЛЫМНАН" f={f} at={F(6.78)} size={s1} mode="blur" stagger={0.9} style={{letterSpacing: lerp(f, F(6.78), F(7.4), 30, 0)}} glow="0 6px 30px rgba(8,14,41,0.9)" />
						</C>
						<C x={CX} y={CY - 70 + s1 * 1.15}>
							<div style={{display: 'flex'}}>
								<Letters text="КЕЛМЕЙТІН " f={f} at={F(7.44)} size={s2} mode="up" stagger={0.8} glow="0 6px 30px rgba(8,14,41,0.9)" />
								<Letters text="ШЫҒАР…" f={f} at={F(7.88)} size={s2} mode="up" stagger={1.2} color={LIME} glow="0 6px 30px rgba(8,14,41,0.9)" />
							</div>
						</C>
					</div>
				);
			})()}
			{f < B && <AbsoluteFill style={{background: `radial-gradient(circle at ${CX}px ${CY}px, transparent 30%, rgba(0,0,0,${0.25 + tense * 0.45}) 100%)`}} />}
		</AbsoluteFill>
	);
};

// ======================= SCENE 5: КЕДЕРГІ ЕМЕС =======================
const S5: React.FC<{f: number}> = ({f}) => {
	const B = F(9.11), K = F(10.32);
	const flash = lerp(f, B, B + 6, 1, 0);
	const ant = f < K ? lerp(f, K - 8, K, 1, 0.94, EIN) : 1;
	const sh = shake(f, K + 2, 26, 16, 5);
	const ex = lerp(f, F(11.35), F(11.62), 0, 1, EIN);
	const s1 = fit('БҰЛАРДЫҢ ЕШҚАЙСЫСЫ', 790, 84);
	const s2 = fit('КЕДЕРГІ', 790, 220);
	const s3 = fit('ЕМЕС!', 520, 200);
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{transform: `translate(${sh.x}px,${sh.y}px) rotate(${sh.r}deg) scale(${ant * (1 + ex * 3)})`, opacity: 1 - ex, filter: `blur(${ex * 12}px)`}}>
				{f >= K && [0, 1, 2].map((i) => {
					const r = lerp(f, K + i * 4, K + i * 4 + 24, 0, 1, EOUT);
					return <div key={i} style={{position: 'absolute', left: CX, top: CY + 60, width: 1400 * r, height: 1400 * r, transform: 'translate(-50%,-50%)', borderRadius: '50%', border: `${14 * (1 - r) + 2}px solid ${NAVY}`, opacity: (1 - r) * 0.6}} />;
				})}
				{f >= K && Array.from({length: 22}).map((_, i) => {
					const a = (i / 22) * Math.PI * 2;
					const k = lerp(f, K, K + 14, 0, 1, EOUT);
					const r0 = 300 + k * 500;
					return <div key={i} style={{position: 'absolute', left: CX + Math.cos(a) * r0, top: CY + 60 + Math.sin(a) * r0, width: 160 * (1 - k) + 4, height: 8, background: NAVY, transform: `translate(-50%,-50%) rotate(${a}rad)`, opacity: 1 - k, borderRadius: 4}} />;
				})}
				<C x={CX} y={CY - 260}>
					<Words f={f} size={s1} color={NAVY} words={[{t: 'БҰЛАРДЫҢ', at: B + 1}, {t: 'ЕШҚАЙСЫСЫ', at: F(9.6)}]} />
				</C>
				<C x={CX} y={CY - 40}>
					<Letters text="КЕДЕРГІ" f={f} at={K} size={s2} color={NAVY} mode="slam" stagger={0.7} />
				</C>
				<C x={CX} y={CY - 40 + s2 * 0.55 + s3 * 0.7}>
					<div style={{transform: `scale(${pop(f, K + 5)}) rotate(${-3 + (1 - pop(f, K + 5)) * 10}deg)`, background: NAVY, borderRadius: 28, padding: `${s3 * 0.06}px ${s3 * 0.25}px`, boxShadow: '0 30px 60px rgba(8,14,41,0.35)'}}>
						<div style={{fontFamily: FONT, fontWeight: 900, fontSize: s3, color: LIME, lineHeight: 1.1}}>ЕМЕС!</div>
					</div>
				</C>
			</AbsoluteFill>
			<AbsoluteFill style={{background: WHITE, opacity: flash * 0.9}} />
		</AbsoluteFill>
	);
};

// ======================= SCENE 6: ПРОГРАММИСТ =======================
const PANELS = Array.from({length: 12}).map((_, i) => ({
	x: (random('px' + i) - 0.5) * 1100, y: (random('py' + i) - 0.5) * 1500, z0: -2600 + i * 230, w: 300 + random('pw' + i) * 180, h: 200 + random('ph' + i) * 120, kind: i % 3,
}));
const S6: React.FC<{f: number}> = ({f}) => {
	const A = F(11.45);
	const l = f - A;
	const M = F(14.55); // morph start
	const m = lerp(f, M, F(15.15), 0, 1, EIO);
	const P = F(13.34);
	const subOut = lerp(f, P - 6, P, 0, 1);
	const bigOut = lerp(f, F(15.0), F(15.3), 0, 1, EIN);
	const s1 = fit('ПРОГРАММИСТ БОЛУ', 790, 104);
	const s2 = fit('МІНДЕТТІ ЕМЕС', 700, 104);
	return (
		<AbsoluteFill>
			<div style={{position: 'absolute', left: CX, top: CY + 80, perspective: 1000, transformStyle: 'preserve-3d'}}>
				{PANELS.map((p, i) => {
					let z = p.z0 + l * 26;
					if (z > 600) z -= 2900;
					const k = m;
					const x = p.x * (1 - k), y = p.y * (1 - k), zz = z * (1 - k) - k * 0;
					const op = Math.min(1, (z + 2600) / 800) * (1 - lerp(f, F(14.95), F(15.2), 0, 1)) * (z > 350 ? Math.max(0, 1 - (z - 350) / 250) : 1);
					const w = p.w + (330 - p.w) * k, h = p.h + (686 - p.h) * k;
					return (
						<div key={i} style={{position: 'absolute', transform: `translate3d(${x - w / 2}px,${y - h / 2}px,${zz}px) rotateY(${(1 - k) * (p.x > 0 ? -18 : 18)}deg)`, opacity: op, filter: `blur(${Math.abs(z + 300) > 1200 ? 3 : 0}px)`}}>
							<Glass w={w} h={h} r={22 + k * 30} title={['app.tsx', 'server.py', 'build.sh'][p.kind]} tint={p.kind === 1 ? 'rgba(212,255,0,0.18)' : 'rgba(255,255,255,0.14)'}>
								<Code n={8} seed={'p' + i} w={w} f={f} speed={1} />
							</Glass>
						</div>
					);
				})}
			</div>
			<C x={CX} y={SY + 120} style={{opacity: 1 - subOut, transform: `translateY(${-subOut * 60}px)`}}>
				<Words f={f} size={64} weight={800} words={[{t: 'ЖАСАНДЫ', at: F(11.59)}, {t: 'ИНТЕЛЛЕКТПЕН', at: F(11.98)}, {t: 'ЖҰМЫС', at: F(12.46)}, {t: 'ІСТЕУ', at: F(12.7)}, {t: 'ҮШІН', at: F(12.95)}]} style={{width: 780}} wrap />
			</C>
			<div style={{position: 'absolute', inset: 0, opacity: 1 - bigOut, transform: `translateY(${-bigOut * 120}px)`, filter: `blur(${bigOut * 10}px)`}}>
				<C x={CX} y={SY + 110}>
					<Letters text="ПРОГРАММИСТ БОЛУ" f={f} at={P} size={s1} mode="flip" stagger={0.7} glow="0 10px 30px rgba(8,14,41,0.5)" />
				</C>
				<C x={CX} y={SY + 110 + s1 * 1.25}>
					<Hl f={f} at={F(14.14)} size={s2}>МІНДЕТТІ ЕМЕС</Hl>
				</C>
			</div>
		</AbsoluteFill>
	);
};

// ======================= PHONE RIG (S7 → S8b) =======================
type Pose = {t: number; x: number; y: number; s: number; ry: number; rx: number};
const POSES: Pose[] = [
	{t: 15.0, x: CX, y: CY + 80, s: 1.0, ry: -32, rx: 8},
	{t: 15.6, x: CX, y: CY + 80, s: 1.0, ry: 10, rx: 4},
	{t: 17.3, x: CX, y: CY + 60, s: 1.07, ry: -6, rx: 2},
	{t: 17.9, x: CX, y: SY + 900, s: 0.7, ry: -14, rx: 10},
	{t: 20.0, x: CX, y: SY + 900, s: 0.72, ry: 12, rx: 8},
	{t: 20.5, x: CX, y: CY + 110, s: 1.52, ry: 0, rx: 0},
	{t: 21.45, x: CX, y: CY + 110, s: 1.56, ry: -2, rx: 2},
];
const poseAt = (f: number): Pose => {
	const t = f / 30;
	if (t <= POSES[0].t) return POSES[0];
	for (let i = 0; i < POSES.length - 1; i++) {
		const a = POSES[i], b = POSES[i + 1];
		if (t <= b.t) {
			const k = EIO((t - a.t) / (b.t - a.t));
			const L = (p: keyof Pose) => (a[p] as number) + ((b[p] as number) - (a[p] as number)) * k;
			return {t, x: L('x'), y: L('y'), s: L('s'), ry: L('ry'), rx: L('rx')};
		}
	}
	return POSES[POSES.length - 1];
};

const Streaks: React.FC<{f: number; cx: number; cy: number}> = ({f, cx, cy}) => (
	<svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920}>
		{[0, 1, 2, 3].map((i) => {
			const rx = 300 + i * 60, ry = 120 + i * 40;
			const len = 2 * Math.PI * Math.sqrt((rx * rx + ry * ry) / 2);
			return (
				<ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={i % 2 ? WHITE : LIME} strokeWidth={i % 2 ? 2 : 4} strokeOpacity={0.7}
					strokeDasharray={`${len * 0.18} ${len * 0.82}`} strokeDashoffset={-f * (8 + i * 3)} transform={`rotate(${-20 + i * 14} ${cx} ${cy})`} strokeLinecap="round" style={{filter: `drop-shadow(0 0 8px ${i % 2 ? WHITE : LIME})`}} />
			);
		})}
	</svg>
);

const PhoneRig: React.FC<{f: number}> = ({f}) => {
	const IN = F(15.0);
	const p = poseAt(f);
	const app = lerp(f, IN, IN + 6, 0, 1);
	const SEND = F(21.32);
	const thr = lerp(f, F(21.55), F(21.85), 0, 1, EIN); // zoom-through
	const typedN = Math.floor(lerp(f, F(20.25), F(21.15), 0, PROMPT.length, (n) => n));
	const typing = f >= F(20.2);
	const sent = f >= SEND + 3;
	const bub = sp(f, SEND + 3, {damping: 14});
	const fl = Math.sin(f / 14) * 10;
	return (
		<AbsoluteFill style={{opacity: app * (1 - thr)}}>
			{f < F(17.6) && <Streaks f={f} cx={p.x} cy={p.y} />}
			<div style={{position: 'absolute', left: p.x, top: p.y + fl, perspective: 1600}}>
				<div style={{transform: `translate(-50%,-50%) rotateY(${p.ry}deg) rotateX(${p.rx}deg) scale(${p.s * (1 + thr * 2.5)})`, filter: `blur(${thr * 10}px)`}}>
					<div style={{position: 'relative', width: 330, height: 686}}>
						<Phone w={330}>
							<ChatUI w={330 * 0.93} f={f} typed={typing && !sent ? PROMPT.slice(0, typedN) : ''} caret={typing && !sent} sendAt={SEND} greet={!sent} />
							{sent && (
								<div style={{position: 'absolute', right: 14, top: 120 + (1 - bub) * 400, maxWidth: 230, padding: '12px 16px', borderRadius: '18px 18px 4px 18px', background: '#E9DFD3', fontFamily: FONT, fontWeight: 600, fontSize: 15, color: '#2b2118', opacity: bub}}>{PROMPT}</div>
							)}
							{sent && f > SEND + 8 && (
								<div style={{position: 'absolute', left: 16, top: 260, display: 'flex', gap: 8, alignItems: 'center'}}>
									<ClaudeMark size={26} spin={f * 3} />
									{[0, 1, 2].map((i) => <div key={i} style={{width: 9, height: 9, borderRadius: 5, background: '#D97757', opacity: 0.4 + 0.6 * Math.abs(Math.sin(f / 4 + i))}} />)}
								</div>
							)}
						</Phone>
					</div>
				</div>
			</div>
		</AbsoluteFill>
	);
};

// texts over phone sections
const S7Text: React.FC<{f: number}> = ({f}) => {
	const out = lerp(f, F(17.35), F(17.6), 0, 1, EIN);
	const s1 = fit('ТЕК ТЕЛЕФОН', 790, 140);
	const s2 = fit('+ ЖАСАНДЫ ИНТЕЛЛЕКТ', 720, 74);
	return (
		<AbsoluteFill style={{opacity: 1 - out, transform: `translateY(${-out * 100}px)`}}>
			<C x={CX} y={SY + 110}>
				<Letters text="ТЕК ТЕЛЕФОН" f={f} at={F(15.5)} size={s1} mode="scale" stagger={1.2} glow="0 10px 30px rgba(8,14,41,0.45)" />
			</C>
			<C x={CX} y={SY + SH - 90}>
				<Hl f={f} at={F(16.6)} size={s2}>+ ЖАСАНДЫ ИНТЕЛЛЕКТ</Hl>
			</C>
		</AbsoluteFill>
	);
};

// S8a: without programs / code
const APPS = [{n: 'VideoEditor Pro', i: '▶'}, {n: '3D Studio', i: '◆'}, {n: 'Motion FX', i: '✦'}];
const S8a: React.FC<{f: number}> = ({f}) => {
	const A = F(17.5);
	const t1out = lerp(f, F(18.85), F(19.05), 0, 1, EIN);
	const s1 = fit('КҮРДЕЛІ', 600, 110);
	const s2 = fit('БАҒДАРЛАМАЛАРСЫЗ', 790, 110);
	const s3 = fit('КОД ЖАЗБАЙ-АҚ', 790, 130);
	const gone = lerp(f, F(19.9), F(20.2), 0, 1, EIN);
	return (
		<AbsoluteFill style={{opacity: 1 - gone}}>
			<div style={{position: 'absolute', inset: 0, opacity: 1 - t1out, transform: `translateY(${-t1out * 90}px)`}}>
				<C x={CX} y={SY + 80}><Letters text="КҮРДЕЛІ" f={f} at={A + 1} size={s1} mode="up" stagger={1} /></C>
				<C x={CX} y={SY + 80 + s1 * 1.05}><Letters text="БАҒДАРЛАМАЛАРСЫЗ" f={f} at={F(17.9)} size={s2} mode="blur" stagger={0.6} color={LIME} /></C>
			</div>
			{APPS.map((a, i) => {
				const at = A + 4 + i * 3;
				const s = pop(f, at);
				const strike = lerp(f, F(18.25) + i * 6, F(18.25) + i * 6 + 6, 0, 1);
				const fall = lerp(f, F(18.6) + i * 5, F(19.3) + i * 5, 0, 1, EIN);
				const x = SX + 140 + i * 268;
				return (
					<div key={i} style={{position: 'absolute', left: x, top: SY + 430 + fall * 900, transform: `translate(-50%,-50%) scale(${s}) rotate(${(i - 1) * 5 + fall * (i - 1 || 1) * 60}deg)`, opacity: 1 - fall}}>
						<Glass w={240} h={180} title={a.n.split(' ')[0].toLowerCase()} tint="rgba(255,255,255,0.18)">
							<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 16, fontFamily: FONT, color: WHITE}}>
								<div style={{fontSize: 46}}>{a.i}</div>
								<div style={{fontWeight: 800, fontSize: 22}}>{a.n}</div>
							</div>
						</Glass>
						<div style={{position: 'absolute', left: -20, top: 86, width: 280 * strike, height: 14, background: LIME, borderRadius: 7, transform: 'rotate(-12deg)', boxShadow: `0 0 20px ${LIME}`}} />
					</div>
				);
			})}
			{f >= F(18.95) && (
				<>
					<C x={CX} y={SY + 120}><Letters text="КОД ЖАЗБАЙ-АҚ" f={f} at={F(19.0)} size={s3} mode="drop" stagger={0.8} /></C>
					{(() => {
						const s = pop(f, F(19.05));
						const strike = lerp(f, F(19.4), F(19.4) + 7, 0, 1);
						const crumble = lerp(f, F(19.6), F(20.0), 0, 1, EIN);
						return (
							<div style={{position: 'absolute', left: CX, top: SY + 420, transform: `translate(-50%,-50%) scale(${s * (1 - crumble * 0.5)}) rotateX(${crumble * 70}deg)`, opacity: 1 - crumble, filter: `blur(${crumble * 8}px)`}}>
								<Glass w={620} h={210} title="script.js" tint="rgba(8,14,41,0.5)" style={{position: 'relative'}}>
									<Code n={5} seed="kod" w={620} f={f} />
								</Glass>
								<div style={{position: 'absolute', left: -10, top: 100, width: 640 * strike, height: 16, background: LIME, borderRadius: 8, boxShadow: `0 0 24px ${LIME}`}} />
							</div>
						);
					})()}
				</>
			)}
		</AbsoluteFill>
	);
};

const S8bText: React.FC<{f: number}> = ({f}) => {
	const out = lerp(f, F(21.4), F(21.6), 0, 1);
	return (
		<AbsoluteFill style={{opacity: 1 - out}}>
			<C x={CX} y={SY + 20}>
				<div style={{display: 'flex', gap: 14, alignItems: 'center'}}>
					<Hl f={f} at={F(20.06)} size={54}>CLAUDE</Hl>
					<Letters text="+ ИДЕЯҢ" f={f} at={F(20.8)} size={54} mode="up" />
				</div>
			</C>
		</AbsoluteFill>
	);
};

// ======================= S8c: TIMELINE (монтаж) =======================
const VCard: React.FC<{src: string; w: number; style?: React.CSSProperties; label?: string}> = ({src, w, style, label}) => (
	<div style={{position: 'absolute', width: w, height: w * 16 / 9, borderRadius: 22, overflow: 'hidden', border: '3px solid rgba(255,255,255,0.5)', boxShadow: `0 40px 70px rgba(0,0,0,0.55), 0 0 40px ${BLUE}66`, background: '#000', ...style}}>
		<OffthreadVideo src={staticFile(src)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
		<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(120deg, rgba(255,255,255,0.25), transparent 35%)'}} />
		{label && <div style={{position: 'absolute', left: 10, top: 10, padding: '4px 10px', borderRadius: 8, background: LIME, color: NAVY, fontFamily: MONO, fontSize: 16, fontWeight: 700}}>{label}</div>}
	</div>
);

const S8c: React.FC<{f: number}> = ({f}) => {
	const A = F(21.55);
	const l = f - A;
	const e = sp(f, A, {damping: 16, stiffness: 120});
	const ex = lerp(f, F(22.95), F(23.2), 0, 1, EIN);
	const ph = lerp(l, 0, 50, 0.08, 0.92, (n) => n);
	const s1 = fit('ЕРЕКШЕ МОНТАЖ', 790, 116);
	const TW = 790;
	const tracks = [
		{n: 'V2', clips: [[0.05, 0.3], [0.42, 0.7]], c: '#8EA4FF'},
		{n: 'V1', clips: [[0, 0.45], [0.47, 1]], c: BLUE},
		{n: 'T', clips: [[0.1, 0.25], [0.3, 0.5], [0.55, 0.8]], c: LIME},
	];
	return (
		<AbsoluteFill style={{transform: `translateY(${-ex * 700}px) scale(${1 - ex * 0.3})`, opacity: 1 - ex, filter: `blur(${ex * 14}px)`}}>
			<Sequence from={A - 2} layout="none">
				<div style={{position: 'absolute', left: CX, top: SY + 470, perspective: 1400}}>
					<div style={{transform: `translate(-50%,-50%) scale(${0.4 + 0.6 * e}) rotateX(${(1 - e) * 50}deg)`, transformStyle: 'preserve-3d', position: 'relative', width: 0, height: 0}}>
						<VCard src="c_m3.mp4" w={220} style={{left: -330, top: -170, transform: `translateZ(-200px) rotateY(25deg)`, filter: 'blur(1.5px)', opacity: 0.85}} />
						<VCard src="c_m2.mp4" w={220} style={{left: 110, top: -170, transform: `translateZ(-200px) rotateY(-25deg)`, filter: 'blur(1.5px)', opacity: 0.85}} />
						<VCard src="c_m1.mp4" w={250} style={{left: -125, top: -222, transform: `rotateY(${Math.sin(l / 20) * 6}deg)`}} label="▶ PREVIEW" />
					</div>
				</div>
			</Sequence>
			<div style={{position: 'absolute', left: CX, top: SY + 1010, perspective: 1100}}>
				<div style={{transform: `translate(-50%,-50%) rotateX(${32 - e * 8}deg) translateY(${(1 - e) * 400}px)`, transformStyle: 'preserve-3d'}}>
					<div style={{position: 'relative', width: TW, height: 400, borderRadius: 24, background: 'linear-gradient(180deg, rgba(20,30,90,0.92), rgba(8,14,41,0.95))', border: '2px solid rgba(255,255,255,0.22)', boxShadow: `0 50px 80px rgba(0,0,0,0.6), 0 0 60px ${BLUE}55`, overflow: 'hidden'}}>
						<div style={{display: 'flex', gap: 0, height: 36, borderBottom: '1px solid rgba(255,255,255,0.15)', fontFamily: MONO, fontSize: 14, color: 'rgba(255,255,255,0.45)'}}>
							{Array.from({length: 10}).map((_, i) => <div key={i} style={{flex: 1, paddingLeft: 6, paddingTop: 10, borderLeft: '1px solid rgba(255,255,255,0.12)'}}>00:{String(i * 2).padStart(2, '0')}</div>)}
						</div>
						{tracks.map((t, ti) => (
							<div key={ti} style={{position: 'relative', height: 70, margin: '8px 0 0 54px'}}>
								<div style={{position: 'absolute', left: -44, top: 22, fontFamily: MONO, fontSize: 18, color: 'rgba(255,255,255,0.6)'}}>{t.n}</div>
								{t.clips.map(([a, b], ci) => {
									const g = lerp(l, 2 + ti * 3 + ci * 2, 12 + ti * 3 + ci * 2, 0, 1);
									return (
										<div key={ci} style={{position: 'absolute', left: `${a * 100}%`, width: `${(b - a) * 100 * g}%`, height: 60, borderRadius: 10, background: `linear-gradient(90deg, ${t.c}, ${t.c}AA)`, border: '2px solid rgba(255,255,255,0.35)', overflow: 'hidden'}}>
											{t.n === 'T' ? <div style={{padding: '16px 10px', fontFamily: FONT, fontWeight: 900, fontSize: 18, color: NAVY, whiteSpace: 'nowrap'}}>{['ЕРЕКШЕ', 'СУБТИТР', 'МОНТАЖ'][ci]}</div>
												: <div style={{display: 'flex', height: '100%'}}>{Array.from({length: 6}).map((_, k) => <div key={k} style={{flex: 1, borderRight: '2px solid rgba(8,14,41,0.35)', background: `linear-gradient(160deg, rgba(255,255,255,${0.1 + random('th' + ti + ci + k) * 0.3}), transparent)`}} />)}</div>}
											{t.n !== 'T' && [0.2, 0.6].map((kp, k) => <div key={k} style={{position: 'absolute', left: `${kp * 100}%`, bottom: 6, width: 14, height: 14, background: LIME, transform: `rotate(45deg) scale(${1 + 0.3 * Math.sin(f / 5 + k)})`}} />)}
										</div>
									);
								})}
							</div>
						))}
						<div style={{position: 'relative', height: 80, margin: '10px 0 0 54px', display: 'flex', alignItems: 'center', gap: 3}}>
							<div style={{position: 'absolute', left: -44, fontFamily: MONO, fontSize: 18, color: 'rgba(255,255,255,0.6)'}}>A1</div>
							{Array.from({length: 90}).map((_, i) => {
								const hgt = 10 + Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.23 + f / 6)) * 60 * (0.5 + random('wv' + i) * 0.5);
								return <div key={i} style={{width: 5, height: hgt, borderRadius: 3, background: i / 90 < ph ? LIME : 'rgba(212,255,0,0.35)'}} />;
							})}
						</div>
						<div style={{position: 'absolute', left: 54 + (TW - 54) * ph, top: 0, bottom: 0, width: 4, background: LIME, boxShadow: `0 0 20px ${LIME}`}}>
							<div style={{position: 'absolute', top: 0, left: -12, width: 28, height: 22, background: LIME, clipPath: 'polygon(0 0,100% 0,50% 100%)'}} />
						</div>
					</div>
				</div>
			</div>
			<C x={CX} y={SY + 50}>
				<div style={{display: 'flex', gap: 18, alignItems: 'center'}}>
					<Letters text="ЕРЕКШЕ" f={f} at={A + 1} size={s1} mode="flip" stagger={1} />
					<Hl f={f} at={A + 7} size={s1 * 0.92}>МОНТАЖ</Hl>
				</div>
			</C>
		</AbsoluteFill>
	);
};

// ======================= S8d: ANIMATION CARDS =======================
const MockAnim: React.FC<{f: number}> = ({f}) => (
	<div style={{position: 'absolute', inset: 0, background: `linear-gradient(160deg, ${BLUE}, ${NAVY})`, overflow: 'hidden'}}>
		{[0, 1, 2].map((i) => (
			<div key={i} style={{position: 'absolute', left: 40 + i * 60, top: 150 + Math.abs(Math.sin(f / 7 + i)) * -100 + 120, width: 46, height: 46, borderRadius: i === 1 ? 8 : 23, background: i === 1 ? WHITE : LIME, transform: `rotate(${f * 6}deg)`}} />
		))}
		<div style={{position: 'absolute', left: 30, right: 30, bottom: 60, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.3)'}} />
	</div>
);

const S8d: React.FC<{f: number}> = ({f}) => {
	const A = F(23.05);
	const l = f - A;
	const e = sp(f, A, {damping: 15, stiffness: 110});
	const ex = lerp(f, F(24.1), F(24.3), 0, 1, EIN);
	const s1 = fit('АНИМАЦИЯЛЫҚ', 790, 120);
	const s2 = fit('ВИДЕОЛАР', 600, 110);
	const cards = [{src: 'w_karta.mp4'}, {src: 'w_illyustr.mp4'}, {src: ''}];
	return (
		<AbsoluteFill style={{transform: `translateX(${-ex * 900}px)`, opacity: 1 - ex, filter: `blur(${ex * 14}px)`}}>
			<Sequence from={A - 2} layout="none">
				<div style={{position: 'absolute', left: CX, top: SY + 760, perspective: 1300}}>
					<div style={{transformStyle: 'preserve-3d', transform: `translateZ(${-200 + e * 150 + l * 3}px) rotateX(-6deg) rotateY(${(1 - e) * 150 - 25 + l * 0.7}deg)`}}>
						{cards.map((c, i) => {
							const a = (i / 3) * 360;
							return (
								<div key={i} style={{position: 'absolute', transform: `rotateY(${a}deg) translateZ(250px) translate(-130px,-231px)`, width: 260, height: 462}}>
									{c.src ? <VCard src={c.src} w={260} style={{left: 0, top: 0}} /> : (
										<div style={{position: 'absolute', width: 260, height: 462, borderRadius: 22, overflow: 'hidden', border: '3px solid rgba(255,255,255,0.5)', boxShadow: '0 40px 70px rgba(0,0,0,0.55)'}}><MockAnim f={f} /></div>
									)}
								</div>
							);
						})}
					</div>
				</div>
			</Sequence>
			<C x={CX} y={SY + 70}><Letters text="АНИМАЦИЯЛЫҚ" f={f} at={A + 1} size={s1} mode="up" stagger={0.8} color={LIME} glow={`0 0 30px ${LIME}66`} /></C>
			<C x={CX} y={SY + 70 + s1 * 1.08}><Letters text="ВИДЕОЛАР" f={f} at={A + 6} size={s2} mode="up" stagger={0.8} /></C>
		</AbsoluteFill>
	);
};

// ======================= S8e: САЙТ =======================
const Browser: React.FC<{f: number; w: number; h: number; scroll: number}> = ({w, h, scroll}) => (
	<div style={{position: 'relative', width: w, height: h, borderRadius: 22, overflow: 'hidden', background: '#fff', border: '2px solid rgba(255,255,255,0.5)', boxShadow: '0 50px 80px rgba(0,0,0,0.5)'}}>
		<div style={{height: 50, background: '#EEF0F8', display: 'flex', alignItems: 'center', gap: 8, padding: '0 16px'}}>
			{[0, 1, 2].map((i) => <div key={i} style={{width: 12, height: 12, borderRadius: 6, background: ['#ff5f57', '#febc2e', '#28c840'][i]}} />)}
			<div style={{marginLeft: 12, flex: 1, height: 30, borderRadius: 15, background: '#fff', fontFamily: MONO, fontSize: 15, color: '#55607a', display: 'flex', alignItems: 'center', paddingLeft: 14}}>nesibeli-kurs.claude-kurs.workers.dev</div>
		</div>
		<div style={{position: 'relative', height: h - 50, overflow: 'hidden'}}>
			<Img src={staticFile('site_d.jpg')} style={{width: w, transform: `translateY(${-scroll}px)`}} />
		</div>
	</div>
);

const S8e: React.FC<{f: number}> = ({f}) => {
	const A = F(24.15);
	const e = sp(f, A, {damping: 16, stiffness: 120});
	const e2 = sp(f, A + 6, {damping: 14, stiffness: 120});
	const M = F(26.2);
	const m = lerp(f, M, M + 14, 0, 1, EIO);
	const sc = lerp(f, A, F(26.3), 0, 1, EIO);
	const s1 = fit('САЙТ ЖАСАУ', 790, 150);
	const tOut = lerp(f, M - 4, M + 6, 0, 1, EIN);
	return (
		<AbsoluteFill>
			<div style={{position: 'absolute', left: CX - 60 - m * -60, top: SY + 640, perspective: 1500, opacity: 1 - m}}>
				<div style={{transform: `translate(-50%,-50%) translateX(${(1 - e) * 900}px) rotateY(${18 - e * 6 + m * -18}deg) rotateX(4deg) scale(${1 - m * 0.4})`}}>
					<Browser f={f} w={640} h={470} scroll={sc * 1300} />
				</div>
			</div>
			<div style={{position: 'absolute', left: CX + 250 - m * 250, top: SY + 920 - m * 200, perspective: 1500, opacity: 1 - m}}>
				<div style={{transform: `translate(-50%,-50%) translateY(${(1 - e2) * 900}px) rotateY(${-16 + Math.sin(f / 20) * 4}deg) rotateZ(${(1 - e2) * 20}deg) scale(${1 - m * 0.4})`}}>
					<div style={{position: 'relative', width: 240, height: 500}}>
						<Phone w={240} glow={LIME}>
							<Img src={staticFile('site_m.jpg')} style={{width: 223, transform: `translateY(${-sc * 1700}px)`}} />
						</Phone>
					</div>
				</div>
			</div>
			<C x={CX} y={SY + 100} style={{opacity: 1 - tOut}}>
				<Letters text="САЙТ ЖАСАУ" f={f} at={A + 2} size={s1} mode="slam" stagger={1} glow="0 12px 40px rgba(8,14,41,0.5)" />
			</C>
		</AbsoluteFill>
	);
};

// ======================= S9: КУРС + БАҒА =======================
const LESSONS = ['GitHub-қа тіркелу', 'Дайын шаблондар', 'AI Skills қолдану', 'Субтитр, анимация', 'Мәтіннен видео'];
export const Price: React.FC<{f: number; at: number; size: number; color?: string}> = ({f, at, size, color = LIME}) => (
	<div style={{display: 'flex', perspective: 900, fontFamily: FONT, fontWeight: 900, fontSize: size, color, lineHeight: 1, textShadow: color === LIME ? `0 0 ${size * 0.25}px ${LIME}99, 0 ${size * 0.06}px 0 #7F9900, 0 ${size * 0.12}px ${size * 0.2}px rgba(0,0,0,0.4)` : undefined}}>
		{[...'3 990 ₸'].map((ch, i) => {
			const s = pop(f, at + i * 2.2);
			return <span key={i} style={{display: 'inline-block', transform: `rotateX(${(1 - s) * -110}deg) translateZ(${(1 - s) * 200}px) scale(${0.4 + 0.6 * s})`, opacity: f < at + i * 2.2 ? 0 : Math.min(1, s * 2), whiteSpace: 'pre'}}>{ch === ' ' ? ' ' : ch}</span>;
		})}
	</div>
);

const S9: React.FC<{f: number}> = ({f}) => {
	const A = F(26.25);
	const e = sp(f, A + 4, {damping: 15, stiffness: 100});
	const PR = F(29.78);
	const rec = lerp(f, F(29.3), PR, 0, 1, EIO);
	const ex = lerp(f, F(31.75), F(32.15), 0, 1, EIO);
	const s1 = fit('ҚАЗАҚ ТІЛІНДЕ', 790, 124);
	const ps = fit('3 990 ₸', 760, 230);
	const flash = f >= PR + 4 ? lerp(f, PR + 4, PR + 14, 0.7, 0) : 0;
	const sh = shake(f, PR + 6, 16, 12, 9);
	return (
		<AbsoluteFill style={{transform: `translate(${sh.x}px,${sh.y}px)`}}>
			<div style={{position: 'absolute', left: CX, top: SY + 760 + rec * 260, perspective: 1300, opacity: (1 - rec * 0.75) * (1 - ex), filter: `blur(${rec * 7}px)`}}>
				<div style={{transform: `translate(-50%,-50%) rotateX(${(1 - e) * 60 + 10}deg) rotateY(${-8 + Math.sin(f / 30) * 4}deg) scale(${(0.35 + 0.65 * e) * (1 - rec * 0.25)})`}}>
					<Glass w={680} h={640} title="kurs · Claude арқылы видео" tint="rgba(255,255,255,0.18)" style={{position: 'relative'}}>
						<div style={{padding: '18px 26px'}}>
							<div style={{display: 'flex', gap: 12, alignItems: 'center', marginBottom: 14}}>
								<div style={{padding: '6px 14px', borderRadius: 10, background: LIME, color: NAVY, fontFamily: FONT, fontWeight: 900, fontSize: 20}}>ВИДЕОКУРС</div>
								<div style={{fontFamily: FONT, fontWeight: 700, fontSize: 20, color: 'rgba(255,255,255,0.8)'}}>телефон арқылы</div>
							</div>
							{LESSONS.map((t, i) => {
								const ck = pop(f, A + 14 + i * 6);
								return (
									<div key={i} style={{display: 'flex', alignItems: 'center', gap: 16, height: 74, margin: '8px 0', padding: '0 18px', borderRadius: 16, background: 'rgba(255,255,255,0.1)', transform: `translateX(${(1 - Math.min(1, ck)) * 60}px)`, opacity: Math.min(1, ck * 1.5)}}>
										<div style={{fontFamily: MONO, fontSize: 22, color: LIME, fontWeight: 700}}>0{i + 1}</div>
										<div style={{flex: 1, fontFamily: FONT, fontWeight: 800, fontSize: 28, color: WHITE}}>{t}</div>
										<div style={{width: 38, height: 38, borderRadius: 19, background: LIME, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${ck})`, color: NAVY, fontWeight: 900, fontSize: 24}}>✓</div>
									</div>
								);
							})}
							<div style={{marginTop: 16, height: 14, borderRadius: 7, background: 'rgba(255,255,255,0.15)'}}>
								<div style={{width: `${lerp(f, A + 14, A + 50, 0, 100)}%`, height: '100%', borderRadius: 7, background: LIME, boxShadow: `0 0 16px ${LIME}`}} />
							</div>
						</div>
					</Glass>
				</div>
			</div>
			<C x={CX} y={SY + 110 - rec * 0} style={{opacity: 1 - ex, transform: `scale(${1 - rec * 0.15})`}}>
				<Letters text="ҚАЗАҚ ТІЛІНДЕ" f={f} at={F(27.34)} size={s1} mode="up" stagger={1} glow="0 10px 30px rgba(8,14,41,0.5)" />
			</C>
			{f >= F(29.3) && (
				<div style={{position: 'absolute', inset: 0, opacity: 1 - lerp(f, F(31.85), F(32.0), 0, 1), transform: `scale(${1 - ex * 0.6}) translateY(${-ex * 700}px)`}}>
					{f >= PR && (
						<div style={{position: 'absolute', left: CX, top: CY + 40, width: 1400, height: 1400, transform: `translate(-50%,-50%) rotate(${f * 0.6}deg) scale(${pop(f, PR)})`, background: `repeating-conic-gradient(from 0deg, ${LIME}22 0deg 6deg, transparent 6deg 24deg)`, maskImage: 'radial-gradient(circle, black 15%, transparent 60%)', WebkitMaskImage: 'radial-gradient(circle, black 15%, transparent 60%)'}} />
					)}
					<C x={CX} y={CY - 140}><Letters text="НЕБӘРІ" f={f} at={F(29.36)} size={64} mode="up" weight={800} ls={8} /></C>
					<C x={CX} y={CY + 40}><Price f={f} at={PR} size={ps} /></C>
					{f >= PR + 4 && Array.from({length: 26}).map((_, i) => {
						const a = random('pa' + i) * Math.PI * 2;
						const k = lerp(f, PR + 4, PR + 34, 0, 1, EOUT);
						const r = 120 + k * (300 + random('pr' + i) * 300);
						return <div key={i} style={{position: 'absolute', left: CX + Math.cos(a) * r, top: CY + 40 + Math.sin(a) * r * 0.8, width: 10 + random('ps' + i) * 12, height: 10 + random('ps' + i) * 12, borderRadius: i % 3 ? 3 : 20, background: i % 2 ? LIME : WHITE, opacity: 1 - k, transform: `rotate(${k * 360}deg)`}} />;
					})}
				</div>
			)}
			<AbsoluteFill style={{background: `radial-gradient(circle at ${CX}px ${CY + 40}px, ${WHITE}, transparent 60%)`, opacity: flash}} />
		</AbsoluteFill>
	);
};

// ======================= S10: СЫЙЛЫҚ =======================
const Cover: React.FC<{w: number; h: number}> = ({w, h}) => (
	GUIDE_COVER ? <Img src={staticFile(GUIDE_COVER)} style={{width: w, height: h, objectFit: 'cover', display: 'block'}} /> : (
		<div style={{width: w, height: h, background: `linear-gradient(160deg, ${LIME}, #9CC000)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, color: NAVY, textAlign: 'center'}}>
			<div style={{fontWeight: 900, fontSize: w * 0.2}}>ГАЙД</div>
			<div style={{fontWeight: 700, fontSize: w * 0.065, padding: '0 10%'}}>мұқаба орны (сіздің файлыңыз)</div>
		</div>
	)
);
export const Book: React.FC<{w: number; h: number; d?: number}> = ({w, h, d = 36}) => (
	<div style={{position: 'relative', width: w, height: h, transformStyle: 'preserve-3d'}}>
		<div style={{position: 'absolute', inset: 0, transform: `translateZ(${d / 2}px)`, borderRadius: '4px 12px 12px 4px', overflow: 'hidden', boxShadow: '0 0 0 2px rgba(255,255,255,0.2)'}}>
			<Cover w={w} h={h} />
			<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(100deg, rgba(0,0,0,0.25) 0%, rgba(255,255,255,0.0) 8%, rgba(255,255,255,0.28) 30%, rgba(255,255,255,0) 50%)'}} />
		</div>
		<div style={{position: 'absolute', top: 0, left: w - d / 2, width: d, height: h, transform: 'rotateY(90deg)', background: 'repeating-linear-gradient(90deg,#fff 0 3px,#dde2f0 3px 5px)'}} />
		<div style={{position: 'absolute', top: 0, left: -d / 2, width: d, height: h, transform: 'rotateY(-90deg)', background: NAVY}} />
		<div style={{position: 'absolute', inset: 0, transform: `translateZ(${-d / 2}px)`, background: NAVY, borderRadius: 8}} />
	</div>
);

const GiftBox: React.FC<{f: number; size: number; open: number}> = ({size: S, open}) => {
	const face = (tr: string, rib = true) => (
		<div style={{position: 'absolute', width: S, height: S, transform: tr, background: `linear-gradient(150deg, #4D6DFF, ${BLUE} 50%, #1530B0)`, border: '2px solid rgba(255,255,255,0.25)', boxShadow: 'inset 0 0 60px rgba(8,14,41,0.35)'}}>
			{rib && <div style={{position: 'absolute', left: S / 2 - S * 0.09, width: S * 0.18, top: 0, bottom: 0, background: `linear-gradient(90deg, #A8CC00, ${LIME}, #A8CC00)`}} />}
		</div>
	);
	const L = S * 1.08, LH = S * 0.22;
	return (
		<div style={{position: 'relative', width: S, height: S, transformStyle: 'preserve-3d'}}>
			{face(`translateZ(${S / 2}px)`)}{face(`rotateY(180deg) translateZ(${S / 2}px)`)}{face(`rotateY(90deg) translateZ(${S / 2}px)`)}{face(`rotateY(-90deg) translateZ(${S / 2}px)`)}
			{face(`rotateX(90deg) translateZ(${-S / 2}px)`, false)}
			{/* inner glow */}
			<div style={{position: 'absolute', width: S, height: S, transform: `rotateX(90deg) translateZ(${S / 2 - 4}px)`, background: `radial-gradient(circle, ${LIME} 0%, ${LIME}55 40%, transparent 70%)`, opacity: open}} />
			{/* lid */}
			<div style={{position: 'absolute', left: (S - L) / 2, top: -LH / 2, width: L, height: L, transformStyle: 'preserve-3d', transform: `translateY(${-open * S * 1.2}px) translateX(${open * S * 0.6}px) rotateZ(${open * 35}deg) rotateX(${open * -30}deg)`, opacity: 1 - lerp(open, 0.6, 1, 0, 1)}}>
				{[0, 90, 180, 270].map((r) => (
					<div key={r} style={{position: 'absolute', left: 0, top: L / 2 - LH / 2 - L / 2 + LH / 2, width: L, height: LH, transform: `rotateY(${r}deg) translateZ(${L / 2}px)`, background: `linear-gradient(180deg,#5C7BFF,${BLUE})`, border: '2px solid rgba(255,255,255,0.3)'}}>
						<div style={{position: 'absolute', left: L / 2 - S * 0.1, width: S * 0.2, top: 0, bottom: 0, background: LIME}} />
					</div>
				))}
				<div style={{position: 'absolute', width: L, height: L, top: -L / 2, transformStyle: 'preserve-3d', transform: `rotateX(90deg) translateZ(${0}px)`, background: `linear-gradient(135deg,#6B88FF,${BLUE})`, border: '2px solid rgba(255,255,255,0.3)'}}>
					<div style={{position: 'absolute', left: L / 2 - S * 0.1, width: S * 0.2, top: 0, bottom: 0, background: LIME}} />
					<div style={{position: 'absolute', top: L / 2 - S * 0.1, height: S * 0.2, left: 0, right: 0, background: LIME}} />
					{[-1, 1].map((d) => (
						<div key={d} style={{position: 'absolute', left: L / 2 - S * 0.2, top: L / 2 - S * 0.26, width: S * 0.4, height: S * 0.26, transformOrigin: '50% 100%', transform: `rotateX(-90deg) translateX(${d * S * 0.17}px) rotateZ(${d * 22}deg)`, border: `${S * 0.06}px solid ${LIME}`, borderRadius: '50%', boxShadow: `0 0 20px ${LIME}88`}} />
					))}
				</div>

			</div>
		</div>
	);
};

const S10: React.FC<{f: number}> = ({f}) => {
	const A = F(31.85);
	const drop = sp(f, F(32.35), {damping: 10, stiffness: 120});
	const O = F(35.2);
	const open = lerp(f, O, O + 14, 0, 1, EOUT);
	const rise = sp(f, O + 6, {damping: 15, stiffness: 70});
	const SY2 = F(36.86);
	const ex = lerp(f, F(37.75), F(38.0), 0, 1, EIN);
	const badge = sp(f, A, {damping: 16});
	const s1 = fit('СЫЙЛЫҚҚА', 700, 150);
	const s2 = fit('AI АРҚЫЛЫ АҚША ТАБУ ТӘЖІРИБЕМ', 760, 46);
	const boxY = CY + 200 + rise * 330;
	const bookY = CY + 150 - rise * 420;
	const og = lerp(f, F(34.2), F(34.6), 0, 1);
	return (
		<AbsoluteFill style={{transform: `scale(${1 + ex * 0.5})`, opacity: 1 - ex, filter: `blur(${ex * 12}px)`}}>
			{/* course badge (price + guide in one composition) */}
			<div style={{position: 'absolute', left: CX, top: SY + 70, transform: `translate(-50%,-50%) scale(${badge})`, display: 'flex', alignItems: 'center', gap: 16, padding: '14px 26px', borderRadius: 24, background: 'rgba(255,255,255,0.1)', border: '2px solid rgba(255,255,255,0.3)'}}>
				<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 32, color: WHITE}}>КУРС</div>
				<div style={{fontFamily: FONT, fontWeight: 900, fontSize: 52, color: LIME, textShadow: `0 0 20px ${LIME}88`}}>3 990 ₸</div>
			</div>
			<C x={CX} y={SY + 175} style={{opacity: 1 - og}}>
				<Letters text="+ ОҒАН ҚОСА" f={f} at={F(31.87)} size={58} mode="up" weight={900} stagger={1} />
			</C>
			{/* light beams */}
			{open > 0 && (
				<div style={{position: 'absolute', left: CX, top: boxY - 120, width: 900, height: 900, transform: `translate(-50%,-75%) rotate(${f * 0.4}deg)`, background: `conic-gradient(from 150deg, transparent 0deg, ${LIME}55 20deg, transparent 40deg, ${WHITE}44 60deg, transparent 80deg)`, opacity: open * 0.9, maskImage: 'radial-gradient(circle at 50% 75%, black 10%, transparent 60%)', WebkitMaskImage: 'radial-gradient(circle at 50% 75%, black 10%, transparent 60%)'}} />
			)}
			<div style={{position: 'absolute', left: CX, top: boxY, perspective: 1400, opacity: 1 - lerp(rise, 0.5, 1, 0, 1)}}>
				<div style={{transformStyle: 'preserve-3d', transform: `translate(-50%,-50%) translateY(${(1 - drop) * -1300}px) rotateX(-18deg) rotateY(${30 + (f - A) * 0.5}deg) scale(${0.85 - rise * 0.12})`, width: 280, height: 280}}>
					<GiftBox f={f} size={280} open={open} />
				</div>
			</div>
			{/* guide book rising */}
			{f >= O + 4 && (
				<div style={{position: 'absolute', left: CX, top: bookY, perspective: 1400}}>
					<div style={{transformStyle: 'preserve-3d', transform: `translate(-50%,-50%) rotateY(${(1 - rise) * 540 - 14 + Math.sin(f / 18) * 6}deg) rotateX(${6}deg) scale(${0.3 + rise * 0.85 + lerp(f, SY2, SY2 + 30, 0, 0.08)})`}}>
						<Book w={260} h={410} />
					</div>
				</div>
			)}
			{/* ribbon / confetti */}
			{f >= O + 2 && Array.from({length: 30}).map((_, i) => {
				const k = lerp(f, O + 2, O + 50, 0, 1, EOUT);
				const a = -Math.PI / 2 + (random('ga' + i) - 0.5) * 2.4;
				const r = k * (300 + random('gr' + i) * 380);
				const g = k * k * 300;
				return <div key={i} style={{position: 'absolute', left: CX + Math.cos(a) * r, top: boxY - 100 + Math.sin(a) * r + g, width: 10, height: 26, borderRadius: 3, background: [LIME, WHITE, '#8EA4FF'][i % 3], transform: `rotate(${k * 720 + i * 20}deg) rotateX(${k * 540}deg)`, opacity: 1 - lerp(k, 0.7, 1, 0, 1)}} />;
			})}
			<Dust f={f} n={26} color={LIME} seed="g" speed={1.5} />
			<C x={CX} y={SY + SH - 220}>
				<Letters text="СЫЙЛЫҚҚА" f={f} at={SY2} size={s1} mode="slam" color={LIME} stagger={0.9} glow={`0 0 40px ${LIME}88`} />
			</C>
			<C x={CX} y={SY + SH - 85}>
				<Words f={f} size={s2} weight={800} words={[{t: 'AI', at: F(33.14), hl: true}, {t: 'АРҚЫЛЫ', at: F(33.44)}, {t: 'АҚША', at: F(34.88)}, {t: 'ТАБУ', at: F(35.08)}, {t: 'ТӘЖІРИБЕМ', at: F(35.5)}]} />
			</C>
		</AbsoluteFill>
	);
};

// ======================= S11: БІЛМЕУ → ҮЙРЕНБЕУ =======================
const KZ = 'АӘБВГҒДЕЖЗИЙКҚЛМНҢОӨПРСТУҰҮФХҺЦЧШЫІЭЮЯ';
const S11: React.FC<{f: number}> = ({f}) => {
	const A = F(37.9), M = F(40.13), K2 = F(40.82);
	const ex = lerp(f, F(41.95), F(42.15), 0, 1, EIN);
	const s1 = fit('ҮЙРЕНБЕУ —', 760, 150);
	const s2 = fit('КЕДЕРГІ ЕМЕС', 790, 140);
	const mk = lerp(f, M, M + 12, 0, 1, (n) => n);
	const from = 'БІЛМЕУ —', to = 'ҮЙРЕНБЕУ —';
	let line1 = from;
	if (f >= M) {
		const n = Math.max(from.length, to.length);
		line1 = Array.from({length: n}).map((_, i) => {
			const settle = (i / n) * 0.8 + 0.2;
			if (mk >= settle) return to[i] ?? '';
			return KZ[Math.floor(random('m' + i + f) * KZ.length)];
		}).join('');
	}
	const strike = lerp(f, M + 2, M + 9, 0, 1);
	const fall = lerp(f, M + 10, M + 22, 0, 1, EIN);
	const sh = shake(f, K2 + 1, 20, 12, 11);
	const kp = f >= K2 ? pop(f, K2) : 0;
	const ticker = (y: number, dir: number) => (
		<div style={{position: 'absolute', left: 0, top: y, whiteSpace: 'nowrap', fontFamily: FONT, fontWeight: 900, fontSize: 220, color: 'transparent', WebkitTextStroke: `3px ${NAVY}`, opacity: 0.12, transform: `translateX(${-600 + dir * (f - A) * 6}px)`}}>
			КЕДЕРГІ · ҮЙРЕН · КЕДЕРГІ · ҮЙРЕН · КЕДЕРГІ
		</div>
	);
	const l1in = sp(f, A + 2, {damping: 14});
	return (
		<AbsoluteFill style={{transform: `translate(${sh.x}px,${sh.y}px) scale(${1 + ex * 2})`, opacity: 1 - ex, filter: `blur(${ex * 12}px)`}}>
			{ticker(300, -1)}{ticker(1350, 1)}
			<C x={CX} y={CY - 150}>
				<div style={{fontFamily: FONT, fontWeight: 900, fontSize: s1, color: NAVY, whiteSpace: 'pre', transform: `translateY(${(1 - l1in) * 120}px) scale(${f >= M && f < M + 12 ? 1.04 : 1})`, opacity: f < A + 2 ? 0 : 1, clipPath: `inset(-20% ${(1 - Math.min(1, l1in)) * 100}% -20% 0)`}}>{line1}</div>
			</C>
			<C x={CX} y={CY + 40}>
				<div style={{display: 'flex', alignItems: 'center', gap: s2 * 0.25}}>
					<div style={{transform: `scale(${1 + kp * 0.0})`}}>
						{f < K2 ? (
							<Letters text="КЕДЕРГІ" f={f} at={F(38.54)} size={s2} color={NAVY} mode="up" stagger={1} />
						) : (
							<div style={{background: NAVY, borderRadius: 24, padding: `0 ${s2 * 0.18}px`, transform: `scale(${0.6 + 0.4 * kp}) rotate(${(1 - kp) * -6}deg)`, boxShadow: '0 30px 60px rgba(8,14,41,0.35)'}}>
								<div style={{fontFamily: FONT, fontWeight: 900, fontSize: s2 * 1.15, color: LIME, lineHeight: 1.15}}>КЕДЕРГІ</div>
							</div>
						)}
					</div>
					{fall < 1 && f < K2 + 2 && (
						<div style={{position: 'relative', transform: `translateY(${fall * 700}px) rotate(${fall * 40}deg)`, opacity: 1 - fall}}>
							<Letters text="ЕМЕС" f={f} at={F(39.0)} size={s2} color={NAVY} mode="up" stagger={1} />
							<div style={{position: 'absolute', left: -10, right: -10, top: '48%', height: s2 * 0.12, background: NAVY, transform: `scaleX(${strike})`, transformOrigin: 'left', borderRadius: 8}} />
						</div>
					)}
				</div>
			</C>
		</AbsoluteFill>
	);
};

// ======================= S12: CTA =======================
const S12: React.FC<{f: number}> = ({f}) => {
	const A = F(42.05);
	const e1 = sp(f, A + 2, {damping: 14}), e2 = sp(f, A + 8, {damping: 14});
	const ps = fit('3 990 ₸', 600, 190);
	const s3 = fit('ТОЛЫҚ АҚПАРАТ ТӨМЕНДЕ', 780, 70);
	const arr = pop(f, F(42.9));
	const bob = Math.sin((f - A) / 5) * 18;
	return (
		<AbsoluteFill>
			<Dust f={f} n={30} color={WHITE} seed="e" speed={1} />
			<C x={CX} y={SY + 120}><Price f={f} at={A} size={ps} /></C>
			<C x={CX} y={SY + 120 + ps * 0.78}>
				<Hl f={f} at={A + 7} size={66} bg={WHITE} fg={BLUE}>+ СЫЙЛЫҚ ГАЙД</Hl>
			</C>
			<div style={{position: 'absolute', left: CX - 175 - (1 - e1) * 600, top: SY + 640, perspective: 1400}}>
				<div style={{transform: `translate(-50%,-50%) rotateY(${22 + Math.sin(f / 20) * 4}deg) rotateZ(-4deg)`}}>
					<div style={{position: 'relative', width: 220, height: 458}}>
						<Phone w={220}><ChatUI w={220 * 0.93} f={f} /></Phone>
					</div>
				</div>
			</div>
			<div style={{position: 'absolute', left: CX + 170 + (1 - e2) * 600, top: SY + 650, perspective: 1400}}>
				<div style={{transformStyle: 'preserve-3d', transform: `translate(-50%,-50%) rotateY(${-24 + Math.sin(f / 22) * 5}deg) rotateZ(4deg)`}}>
					<Book w={225} h={355} />
				</div>
			</div>
			<C x={CX} y={SY + 990}>
				<Words f={f} size={s3} words={[{t: 'ТОЛЫҚ', at: F(42.12)}, {t: 'АҚПАРАТ', at: F(42.45)}, {t: 'ТӨМЕНДЕ', at: F(42.85), hl: true}]} />
			</C>
			<C x={CX} y={SY + 1135 + bob}>
				<svg width={110} height={110} viewBox="0 0 100 100" style={{transform: `scale(${arr})`, filter: `drop-shadow(0 0 18px ${LIME})`}}>
					<path d="M20 30 L50 60 L80 30" stroke={LIME} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
					<path d="M30 60 L50 80 L70 60" stroke={WHITE} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.7} />
				</svg>
			</C>
		</AbsoluteFill>
	);
};

// ======================= EXTRA FX =======================
// floating 3D objects (spheres, rings, cubes) with depth-of-field
const Floaters: React.FC<{f: number}> = ({f}) => {
	const bg = bgAt(f);
	const items = Array.from({length: 9}).map((_, i) => ({
		x: random('fx' + i) * 1080, y: random('fy' + i) * 1920, z: random('fz' + i), kind: i % 3, ph: random('fp' + i) * 6.28,
	}));
	return (
		<AbsoluteFill style={{perspective: 1200}}>
			{items.map((it, i) => {
				const sz = 40 + it.z * 110;
				const x = it.x + Math.sin(f / 60 + it.ph) * 60 * it.z;
				const y = ((it.y - f * (0.6 + it.z * 1.8)) % 2100 + 2100) % 2100 - 90;
				const blur = it.z > 0.75 ? 6 : it.z < 0.25 ? 4 : 0;
				const tr = `translate(${x}px,${y}px) rotateX(${f * 1.2 + i * 40}deg) rotateY(${f * 1.6 + i * 30}deg)`;
				const op = 0.35 + it.z * 0.4;
				const main = bg === LIME ? NAVY : i % 2 ? LIME : WHITE;
				if (it.kind === 0) return <div key={i} style={{position: 'absolute', width: sz, height: sz, borderRadius: '50%', transform: `translate(${x}px,${y}px)`, filter: `blur(${blur}px)`, opacity: op,
					background: bg === LIME ? `radial-gradient(circle at 30% 30%, #5C7BFF, ${NAVY})` : `radial-gradient(circle at 30% 28%, #ffffff, ${i % 2 ? LIME : '#8EA4FF'} 45%, ${BLUE} 100%)`, boxShadow: '0 20px 40px rgba(0,0,0,0.3)'}} />;
				if (it.kind === 1) return <div key={i} style={{position: 'absolute', width: sz * 1.4, height: sz * 1.4, borderRadius: '50%', border: `${4 + it.z * 8}px solid ${main}`, transform: tr, filter: `blur(${blur}px)`, opacity: op}} />;
				return (
					<div key={i} style={{position: 'absolute', width: sz, height: sz, transformStyle: 'preserve-3d', transform: tr, filter: `blur(${blur}px)`, opacity: op}}>
						{['translateZ', 'rotateY(180deg) translateZ', 'rotateY(90deg) translateZ', 'rotateY(-90deg) translateZ', 'rotateX(90deg) translateZ', 'rotateX(-90deg) translateZ'].map((t, k) => (
							<div key={k} style={{position: 'absolute', inset: 0, transform: `${t}(${sz / 2}px)`, border: `2px solid ${main}`, background: `${main}22`}} />
						))}
					</div>
				);
			})}
		</AbsoluteFill>
	);
};

// glitch slices at hard cuts
const GLITCH = [2.9, 4.78, 6.68, 9.08, 21.5, 37.85].map(F);
const Glitch: React.FC<{f: number}> = ({f}) => {
	const g = GLITCH.find((t) => f >= t && f < t + 6);
	if (g === undefined) return null;
	return (
		<AbsoluteFill style={{mixBlendMode: 'screen'}}>
			{Array.from({length: 7}).map((_, i) => {
				const y = random('gy' + i + f) * 1920, h = 8 + random('gh' + i + f) * 60;
				return <div key={i} style={{position: 'absolute', left: (random('gx' + i + f) - 0.5) * 300, top: y, width: 1300, height: h, background: i % 2 ? `${LIME}99` : `${BLUE}cc`}} />;
			})}
		</AbsoluteFill>
	);
};

// lens flare streak over prices
const Flare: React.FC<{f: number; at: number; y: number}> = ({f, at, y}) => {
	if (f < at || f > at + 26) return null;
	const k = lerp(f, at, at + 26, 0, 1, EIO);
	return (
		<AbsoluteFill style={{mixBlendMode: 'screen', pointerEvents: 'none'}}>
			<div style={{position: 'absolute', left: -400 + k * 1700, top: y - 260, width: 120, height: 520, transform: 'rotate(20deg)', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.75), transparent)', filter: 'blur(8px)'}} />
			<div style={{position: 'absolute', left: 0, right: 0, top: y - 3, height: 6, background: `linear-gradient(90deg, transparent, ${WHITE}, transparent)`, opacity: Math.sin(k * Math.PI), filter: 'blur(2px)'}} />
		</AbsoluteFill>
	);
};

// ======================= ROOT =======================
const FONTS: [string, string, string][] = [
	['Mont', 'Montserrat-Medium.ttf', '500'], ['Mont', 'Montserrat-Bold.ttf', '700'], ['Mont', 'Montserrat-ExtraBold.ttf', '800'], ['Mont', 'Montserrat-Black.ttf', '900'], ['JBMono', 'JetBrainsMono.ttf', '400 800'],
];

export const Ad: React.FC<{guide?: boolean}> = () => {
	const f = useCurrentFrame();
	const [handle] = useState(() => delayRender('fonts'));
	const [ok, setOk] = useState(false);
	useEffect(() => {
		Promise.all(FONTS.map(([fam, file, w]) => new FontFace(fam, `url(${staticFile(file)})`, {weight: w}).load().then((ff) => (document.fonts as any).add(ff)))).then(() => setOk(true));
	}, []);
	useEffect(() => { if (ok) continueRender(handle); }, [ok, handle]);
	if (!ok) return null;
	const R = (a: number, b: number) => f >= F(a) && f < F(b);
	return (
		<AbsoluteFill style={{background: NAVY, overflow: 'hidden'}}>
			<Background f={f} />
			<Floaters f={f} />
			<Dust f={f} n={34} color={bgAt(f) === LIME ? NAVY : WHITE} seed="g0" speed={0.6} />
			{R(0, 3.25) && <S1 f={f} />}
			{R(2.75, 5.0) && <S2 f={f} />}
			{R(4.75, 6.85) && <S3 f={f} />}
			{R(6.7, 10.2) && <S4 f={f} />}
			{R(9.05, 11.7) && <S5 f={f} />}
			{R(11.4, 15.4) && <S6 f={f} />}
			{R(14.95, 21.9) && <PhoneRig f={f} />}
			{R(15.0, 17.7) && <S7Text f={f} />}
			{R(17.45, 20.3) && <S8a f={f} />}
			{R(20.0, 21.7) && <S8bText f={f} />}
			{R(21.5, 23.25) && <S8c f={f} />}
			{R(23.0, 24.35) && <S8d f={f} />}
			{R(24.1, 26.8) && <S8e f={f} />}
			{R(26.2, 32.2) && <S9 f={f} />}
			{R(31.8, 38.05) && <S10 f={f} />}
			{R(37.85, 42.2) && <S11 f={f} />}
			{R(42.0, 45) && <S12 f={f} />}
			<Flare f={f} at={F(29.95)} y={CY + 40} />
			<Flare f={f} at={F(42.3)} y={SY + 120} />
			<Glitch f={f} />
			<Hud f={f} />
		</AbsoluteFill>
	);
};
