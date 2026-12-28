import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FONT} from '../lib';
import {useFonts} from '../Main';
import {LOOKS, Person} from '../sadaqa/rig';
import {Msg, Home, INK, Kitchen, Laugh} from './world';
import {Bub, Txt} from '../ashu/world';
import {HandPhone} from '../ashu/scenes';

// Обложка: Сафия телефонда, анасы жауап күтіп тұр
export const AtaCover: React.FC = () => {
	useFonts();
	return (
		<AbsoluteFill>
			<svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute'}}>
				<clipPath id="oa"><path d="M -10 -10 H 580 L 500 1930 H -10 Z" /></clipPath><clipPath id="ob"><path d="M 580 -10 H 1090 V 1930 H 500 Z" /></clipPath>
				<g clipPath="url(#oa)"><g transform="translate(0 270)"><Home t={1} id="o1" /></g><Person who={LOOKS.safiya} x={262} gy={1600} s={1.16} t={0.6} expr="smile" headTilt={4} rh={{x: -36, y: 156}} lh={{x: 40, y: 156}} front={<g transform="translate(3 132)"><HandPhone /></g>} />
					<g transform="translate(150 700)"><Msg w={190} h={80}><Txt size={38} fill={INK}>Хаха</Txt></Msg></g><g transform="translate(420 640)"><Msg w={104} h={84} mine><Laugh r={30} /></Msg></g></g>
				<g clipPath="url(#ob)"><g transform="translate(0 270)"><Kitchen t={1} back id="o2" /></g><Person who={LOOKS.ana} x={808} gy={1610} s={1.12} t={0.6} mood={-1} headTilt={7} rh={{x: -34, y: 168}} lh={{x: 40, y: 172}} front={<g transform="translate(4 146)"><HandPhone s={0.9} /></g>} />
					<g transform="translate(850 690)"><Bub w={330} h={100} fill="#FFFDF6"><Txt size={34} fill="#C0453B">Жауап жоқ…</Txt></Bub></g><rect x={480} width={600} height={1920} fill="#2B3A66" opacity={0.14} /></g>
				<path d="M 580 -10 L 500 1930" stroke="#FFF" strokeWidth={14} />
			</svg>
			<div style={{position: 'absolute', top: 320, left: 10, right: 10, textAlign: 'center', fontFamily: FONT, fontWeight: 900, color: '#FFF', WebkitTextStroke: `16px ${INK}`, paintOrder: 'stroke fill', lineHeight: 1.1}}>
				<div style={{fontSize: 102}}>АТА-АНАҢЫЗҒА</div>
				<div style={{fontSize: 70, color: '#FFD45C'}}>БҮГІН НЕ АЙТТЫҢЫЗ?</div>
			</div>
		</AbsoluteFill>
	);
};
