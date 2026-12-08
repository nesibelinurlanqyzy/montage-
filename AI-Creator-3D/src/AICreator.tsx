import React, {useEffect, useRef} from 'react';
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from 'remotion';
import {getInputProps} from 'remotion';
import {World} from './three/world';

// ---------- fonts (local files, no network needed) ----------
const fontHandle = delayRender('fonts');
Promise.all([
  new FontFace('Montserrat', `url(${staticFile('fonts/Montserrat_500Medium.ttf')})`, {weight: '500'}).load(),
  new FontFace('Montserrat', `url(${staticFile('fonts/Montserrat_600SemiBold.ttf')})`, {weight: '600'}).load(),
  new FontFace('Unbounded', `url(${staticFile('fonts/Unbounded_700Bold.ttf')})`, {weight: '700'}).load(),
])
  .then((faces) => {
    faces.forEach((f) => document.fonts.add(f));
    continueRender(fontHandle);
  })
  .catch((e) => {
    console.error(e);
    continueRender(fontHandle);
  });

// ---------- 3D stage ----------
const ThreeStage: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const worldRef = useRef<World | null>(null);
  const frameRef = useRef(frame);
  frameRef.current = frame;

  useEffect(() => {
    const handle = delayRender('three init');
    let disposed = false;
    const world = new World(canvasRef.current!, width, height);
    document.fonts.ready
      .then(() => world.init(staticFile('fonts/Unbounded_700Bold.ttf')))
      .then(() => {
        if (disposed) return;
        worldRef.current = world;
        world.debug = (getInputProps() as any).debug || '';
        world.render(frameRef.current / fps);
        continueRender(handle);
      })
      .catch((e) => {
        console.error(e);
        continueRender(handle);
      });
    return () => {
      disposed = true;
      world.dispose();
    };
  }, [fps, width, height]);

  useEffect(() => {
    if (!worldRef.current) return;
    const handle = delayRender(`frame ${frame}`);
    worldRef.current.render(frame / fps);
    continueRender(handle);
  }, [frame, fps]);

  return <canvas ref={canvasRef} width={width} height={height} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />;
};

// ---------- typography ----------
type Word = {w: string; accent?: boolean};
type Line = Word[];

const ACCENT = '#c18cff';

const Caption: React.FC<{
  lines: Line[];
  from: number;
  to: number;
  top: number;
  align?: 'center' | 'left';
  left?: number;
  size?: number;
}> = ({lines, from, to, top, align = 'center', left = 0, size = 74}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  if (t < from - 0.1 || t > to + 0.1) return null;
  const outP = interpolate(t, [to - 0.45, to], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)});
  let idx = 0;
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: align === 'center' ? 0 : left,
        right: align === 'center' ? 0 : undefined,
        textAlign: align,
        fontFamily: 'Montserrat',
        fontWeight: 600,
        fontSize: size,
        lineHeight: 1.18,
        letterSpacing: '-0.01em',
        color: '#f4f2f8',
        opacity: 1 - outP,
        filter: `blur(${outP * 10}px)`,
        transform: `translateY(${-outP * 18}px)`,
      }}
    >
      {lines.map((line, li) => (
        <div key={li} style={{whiteSpace: 'nowrap'}}>
          {line.map((word, wi) => {
            const delay = from + idx++ * 0.09;
            const p = interpolate(t, [delay, delay + 0.7], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: Easing.out(Easing.cubic),
            });
            const glow = word.accent ? interpolate(t, [delay + 0.2, delay + 0.9, delay + 1.8], [0, 1, 0.75], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
            return (
              <span
                key={wi}
                style={{
                  display: 'inline-block',
                  marginRight: wi < line.length - 1 ? '0.26em' : 0,
                  opacity: p,
                  filter: `blur(${(1 - p) * 14}px)`,
                  transform: `translateY(${(1 - p) * 34}px)`,
                  color: word.accent ? ACCENT : undefined,
                  textShadow: word.accent
                    ? `0 0 ${18 * glow}px rgba(170,90,255,${0.85 * glow}), 0 0 ${48 * glow}px rgba(140,60,255,${0.5 * glow})`
                    : '0 2px 18px rgba(0,0,0,0.55)',
                }}
              >
                {word.w}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

const Subtitle: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const p = interpolate(t, [17.5, 18.7], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const line = interpolate(t, [17.3, 18.5], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  if (t < 17.2) return null;
  return (
    <div style={{position: 'absolute', top: 640, left: 0, right: 0, textAlign: 'center'}}>
      <div
        style={{
          margin: '0 auto 30px',
          width: 520 * line,
          height: 2,
          background: 'linear-gradient(90deg, rgba(190,130,255,0), rgba(225,200,255,1), rgba(190,130,255,0))',
          boxShadow: '0 0 14px rgba(180,110,255,0.9)',
        }}
      />
      <div
        style={{
          fontFamily: 'Montserrat',
          fontWeight: 500,
          fontSize: 40,
          letterSpacing: `${lerp(0.42, 0.16, p)}em`,
          color: '#efe8ff',
          opacity: p,
          filter: `blur(${(1 - p) * 8}px)`,
          textShadow: '0 0 22px rgba(160,90,255,0.75), 0 2px 10px rgba(0,0,0,0.6)',
          whiteSpace: 'nowrap',
        }}
      >
        Болашаққа бүгін қадам бас.
      </div>
    </div>
  );
};
const lerp = (a: number, b: number, x: number) => a + (b - a) * x;

// soft dark shade behind the captions so they read on any background
const TopShade: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const o = interpolate(t, [0, 1, 15.5, 16.5], [0.85, 0.7, 0.7, 0.25], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill
      style={{background: `linear-gradient(180deg, rgba(0,0,0,${o * 0.75}) 0%, rgba(0,0,0,${o * 0.35}) 22%, rgba(0,0,0,0) 38%)`}}
    />
  );
};

export const AICreator: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <ThreeStage />
      <TopShade />
      <Caption from={0.5} to={3.8} top={250} lines={[[{w: 'Көпшілік'}], [{w: 'таныс', accent: true}, {w: 'жолды', accent: true}, {w: 'таңдайды.'}]]} />
      <Caption from={4.4} to={7.85} top={250} lines={[[{w: 'Бірақ'}, {w: 'таңдау', accent: true}], [{w: 'әрқашан'}, {w: 'бар.'}]]} />
      <Caption
        from={8.45}
        to={11.85}
        top={250}
        lines={[[{w: 'Өзгеріс'}], [{w: 'бір', accent: true}, {w: 'шешімнен', accent: true}], [{w: 'басталады.'}]]}
      />
      <Caption from={12.45} to={15.75} top={250} lines={[[{w: 'Жаңа'}, {w: 'дағды.'}], [{w: 'Жаңа'}, {w: 'мүмкіндік.', accent: true}]]} />
      <Subtitle />
      <Audio src={staticFile('music.wav')} />
    </AbsoluteFill>
  );
};
