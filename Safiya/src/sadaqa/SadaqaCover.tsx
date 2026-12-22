import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../Safiya';
import {FONT} from '../lib';
import {useFonts} from '../Main';
import {LOOKS, Person} from './rig';
import {Coin, Glow, HeartShape, Rise, Wallet, WarmBg} from './world';

export const SadaqaCover: React.FC = () => {
	useFonts();
	return (
		<AbsoluteFill>
			<svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute'}}>
				<WarmBg t={1} rays={1} cy={1050} />
				<Glow x={540} y={1050} r={560} o={1} />
				<Rise t={3} at={0} x={540} y={1050} w={900} n={16} />
				<Person who={LOOKS.safiya} x={540} gy={1580} s={1.14} t={0.5} expr="smile" headTilt={-3} rh={{x: -150, y: 70}} rOpen lh={{x: 150, y: 70}} lOpen />
				<g transform="translate(255 900) scale(2.1) rotate(-8)"><HeartShape /></g>
				<g transform="translate(830 890) rotate(8) scale(0.95)"><Wallet open={1} /></g>
				<g transform="translate(880 1120) scale(1.1)"><Coin flip={0.8} /><path d="M -56 56 L 56 -56" stroke="#FFF" strokeWidth={22} strokeLinecap="round" /><path d="M -56 56 L 56 -56" stroke="#C8553D" strokeWidth={13} strokeLinecap="round" /></g>
			</svg>
			<div style={{position: 'absolute', top: 285, left: 30, right: 30, textAlign: 'center', fontFamily: FONT, fontWeight: 900, color: '#FFF', WebkitTextStroke: '14px #24412F', paintOrder: 'stroke fill', lineHeight: 1.06}}>
				<div style={{fontSize: 112}}>АҚШАСЫЗ ДА</div>
				<div style={{fontSize: 178, color: '#FFD45C', textShadow: '0 0 40px rgba(255,210,110,0.9)'}}>САДАҚА</div>
				<div style={{fontSize: 92}}>БЕРУГЕ БОЛАДЫ!</div>
			</div>
			<div style={{position: 'absolute', top: 1625, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
				<div style={{fontFamily: FONT, fontWeight: 900, fontSize: 50, color: '#FFF', background: '#5A1F28', border: `4px solid ${C.gold}`, borderRadius: 24, padding: '14px 36px'}}>6 оңай жолы</div>
			</div>
		</AbsoluteFill>
	);
};
