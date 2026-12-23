import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../Safiya';
import {FONT} from '../lib';
import {useFonts} from '../Main';
import {LOOKS, Person} from '../sadaqa/rig';
import {Glow} from '../sadaqa/world';
import {Moon, NAVY, NightSky, Pillow, Star} from './world';

export const UiqyCover: React.FC = () => {
	useFonts();
	return (
		<AbsoluteFill>
			<svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute'}}>
				<defs><linearGradient id="cv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#14174A" /><stop offset="0.6" stopColor="#43398C" /><stop offset="1" stopColor="#7A5BA8" /></linearGradient></defs>
				<rect width={1080} height={1920} fill="url(#cv)" />
				<g transform="translate(540 900)"><NightSky t={1.3} w={1080} h={1800} n={90} seed={3} /></g>
				<g transform="translate(870 900)"><Moon r={84} t={1} /></g>
				<Glow x={520} y={1100} r={520} o={0.55} c="#FFDF8E" />
				<ellipse cx={540} cy={1600} rx={470} ry={70} fill="#FFF7E8" opacity={0.18} />
				<Person who={LOOKS.pajama} x={540} gy={1590} s={1.14} t={0.5} headTilt={-4} rh={{x: -26, y: 120}} lh={{x: 150, y: 40}} lOpen front={<g transform="translate(-62 150) rotate(-10) scale(0.95)"><Pillow /></g>} />
				{[[170, 900, 40], [250, 1180, 26], [905, 1190, 34], [140, 1420, 22]].map(([x, y, r], i) => <g key={i} transform={`translate(${x} ${y})`}><Star r={r} fill="#FFDF8E" /></g>)}
			</svg>
			<div style={{position: 'absolute', top: 330, left: 30, right: 30, textAlign: 'center', fontFamily: FONT, fontWeight: 900, color: '#FFF', WebkitTextStroke: `14px ${NAVY}`, paintOrder: 'stroke fill', lineHeight: 1.06}}>
				<div style={{fontSize: 72}}>ҰЙЫҚТАР АЛДЫНДАҒЫ</div>
				<div style={{fontSize: 172, whiteSpace: 'nowrap', color: '#FFD45C', textShadow: '0 0 40px rgba(255,210,110,.8)'}}>6 СҮННЕТ</div>
			</div>
			<div style={{position: 'absolute', top: 1640, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}><div style={{fontFamily: FONT, fontWeight: 900, fontSize: 48, color: NAVY, background: '#FFD45C', border: '4px solid #FFF7E0', borderRadius: 24, padding: '14px 36px'}}>Біреуін білмеуіңіз мүмкін</div></div>
		</AbsoluteFill>
	);
};
void C;
