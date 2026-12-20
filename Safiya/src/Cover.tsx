import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Safiya, C} from './Safiya';
import {useFonts} from './Main';
import {BeigeBg, Plate, Bread, Cup, Dastarkhan, FONT} from './lib';

const Hero: React.FC<React.ComponentProps<typeof Safiya>> = (p) => (
	<g transform="scale(1.15)">
		<Safiya {...p} kid />
	</g>
);

export const Cover: React.FC = () => {
	useFonts();
	return (
	<AbsoluteFill>
		<svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute'}}>
			<BeigeBg t={0} warm={1} />
			<circle cx={540} cy={1000} r={420} fill="#FFE6A0" opacity={0.45} />
			<g transform="translate(540 900)"><Hero t={0.5} right={{sh: 30, el: -60, open: true}} left={{sh: -30, el: 60, open: true}} expr="smile" /></g>
			<g transform="translate(540 1220)"><Dastarkhan w={880} /></g>
			<rect x={30} y={1590} width={1020} height={330} fill="#8E4A36" />
			<g transform="translate(540 1290)"><Plate food="plov" r={130} /></g>
			<g transform="translate(270 1285)"><Bread /></g>
			<g transform="translate(800 1270)"><Cup /></g>
		</svg>
		<div style={{position: 'absolute', top: 230, left: 40, right: 40, textAlign: 'center', fontFamily: FONT, fontWeight: 900, color: '#FFF', WebkitTextStroke: '13px #24412F', paintOrder: 'stroke fill', lineHeight: 1.05}}>
			<div style={{fontSize: 92}}>ТАМАҚТАНУДЫҢ</div>
			<div style={{fontSize: 190, color: '#FFE7A3', textShadow: '0 0 40px rgba(255,210,110,0.9)'}}>7 ӘДЕБІ</div>
		</div>
		<div style={{position: 'absolute', top: 1560, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
			<div style={{fontFamily: FONT, fontWeight: 900, fontSize: 48, color: '#FFF', background: C.dressDeep, border: `4px solid ${C.gold}`, borderRadius: 24, padding: '14px 36px'}}>Нешеуін орындайсыз?</div>
		</div>
	</AbsoluteFill>
);
};
