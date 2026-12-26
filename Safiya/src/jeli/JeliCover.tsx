import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FONT} from '../lib';
import {useFonts} from '../Main';
import {LOOKS, Person} from '../sadaqa/rig';
import {Glow} from '../sadaqa/world';
import {Badge, GOLD, GREEN, HandPhone, IconId, RED, Room, Soft} from './world';

// Обложка: Сафия телефонмен, айналасында 5 қызыл белгі
export const JeliCover: React.FC = () => {
	useFonts();
	const ic: [IconId, number, number, number][] = [['laugh', 160, 900, 88], ['whisper', 915, 880, 88], ['q', 130, 1180, 78], ['thought', 950, 1170, 78], ['eye', 175, 1440, 74]];
	const line = (size: number, color = '#FFF'): React.CSSProperties => ({fontSize: size, color, whiteSpace: 'nowrap'});
	return (
		<AbsoluteFill>
			<svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute'}}>
				<Soft t={1} id="cv" a="#E58F92" b="#FFF1E4" />
				<g transform="translate(0 270)"><Room t={1} id="cv1" cam={0} /></g>
				<Glow x={540} y={1080} r={560} o={0.7} c="#FFFFFF" />
				<Person who={LOOKS.pink} x={540} gy={1690} s={1.32} t={0.6} expr="surprised" mouth={0.35} headTilt={-4} rh={{x: -44, y: 160}} lh={{x: 150, y: 62}} lOpen front={<g transform="translate(-14 140) rotate(-6)"><HandPhone s={1} /></g>} />
				{ic.map(([id, x, y, r]) => <g key={id} transform={`translate(${x} ${y})`}><Badge id={id} r={r} c={RED} /></g>)}
			</svg>
			<div style={{position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 900, WebkitTextStroke: `18px ${GREEN}`, paintOrder: 'stroke fill', lineHeight: 1.08}}>
				<div style={line(112)}>ӘЛЕУМЕТТІК</div>
				<div style={line(112)}>ЖЕЛІДЕГІ</div>
				<div style={line(97, GOLD)}>5 КҮНӘЛІ ӘРЕКЕТ</div>
			</div>
		</AbsoluteFill>
	);
};
