import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FONT} from '../lib';
import {useFonts} from '../Main';
import {LOOKS, Person, neckY} from '../sadaqa/rig';
import {Glow} from '../sadaqa/world';
import {Calm, Embers, Fumes, GOLD, INK, Living} from './world';

// Обложка: сол жағы ашу, оң жағы сабыр
export const AshuCover: React.FC = () => {
	useFonts();
	const gy = 1600, s = 1.2, y = neckY(LOOKS.blue, gy, s);
	const cut = 'M 560 -10 L 520 1930';
	return (
		<AbsoluteFill>
			<svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute'}}>
				<clipPath id="ca"><path d="M -10 -10 H 560 L 520 1930 H -10 Z" /></clipPath><clipPath id="cb"><path d="M 560 -10 H 1090 V 1930 H 520 Z" /></clipPath>
				<g clipPath="url(#ca)"><g transform="translate(0 270)"><Living t={1} heat={1} id="c1" /></g><Embers t={1.4} o={1} /><Person who={LOOKS.blue} x={540} gy={gy} s={s} t={0.6} mad={1} expr="calm" mouth={0} rh={{x: -92, y: 206}} /><Fumes t={0.55} x={540} y={y - 125} k={1} s={1.12} /></g>
				<g clipPath="url(#cb)"><g transform="translate(0 270)"><Living t={1} heat={0} id="c2" /></g><Glow x={700} y={1000} r={520} o={0.6} c="#FFFFFF" /><Calm t={2} n={22} /><Person who={LOOKS.blue} x={540} gy={gy} s={s} t={0.6} expr="smile" lh={{x: 150, y: 40}} lOpen /></g>
				<path d={cut} stroke="#FFF" strokeWidth={14} />
			</svg>
			<div style={{position: 'absolute', top: 330, left: 20, right: 20, textAlign: 'center', fontFamily: FONT, fontWeight: 900, color: '#FFF', WebkitTextStroke: `16px ${INK}`, paintOrder: 'stroke fill', lineHeight: 1.08}}>
				<div style={{fontSize: 104}}>АШУЛАНҒАНДА</div>
				<div style={{fontSize: 98, color: GOLD}}>НЕ ІСТЕУ КЕРЕК?</div>
			</div>
			<div style={{position: 'absolute', top: 1640, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}><div style={{fontFamily: FONT, fontWeight: 900, fontSize: 50, color: INK, background: GOLD, border: '4px solid #FFF7E0', borderRadius: 24, padding: '14px 36px'}}>Ашуды жеңудің 4 жолы</div></div>
		</AbsoluteFill>
	);
};
