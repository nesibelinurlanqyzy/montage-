import "./fonts";
import { useMemo } from "react";
import gsap from "gsap";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Buildings, CameraRig, Character, Ground, Snow, SkyAndLights } from "./City";
import { SAFE, SafeZoneGuide } from "./safeZone";
import { FONT } from "./fonts";
import subs from "./subs.json";

const VOICE_AT = 45; // дауыс 1.5 с-тан басталады
const TITLE = "ҚЫСҚЫ ҚАЛА";
const BARS = [["Дс", 12], ["Сс", 18], ["Ср", 9], ["Бс", 24], ["Жм", 31]] as const;

// GSAP: паузадағы timeline-ды әр кадрда seek жасаймыз → детерминистік анимация
const useGsap = (t: number) => {
  const st = useMemo(() => {
    const s = {
      letters: TITLE.split("").map(() => ({ y: 120, o: 0, r: -25 })),
      kicker: { o: 0, x: -60 },
      card: { o: 0, y: 80, s: 0.9 }, bars: BARS.map(() => ({ h: 0 })), temp: { v: 0 },
      done: { o: 0, s: 0.4 },
    };
    const tl = gsap.timeline({ paused: true });
    tl.to(s.letters, { y: 0, o: 1, r: 0, duration: 0.7, ease: "back.out(2)", stagger: 0.06 }, 0.2)
      .to(s.kicker, { o: 1, x: 0, duration: 0.6, ease: "power3.out" }, 0.6)
      .to(s.card, { o: 1, y: 0, s: 1, duration: 0.7, ease: "power3.out" }, 2.6)
      .to(s.bars, { h: 1, duration: 0.9, ease: "elastic.out(1,0.6)", stagger: 0.12 }, 2.9)
      .to(s.temp, { v: -12, duration: 1.4, ease: "power2.out" }, 2.9)
      .to(s.card, { o: 0, y: -40, duration: 0.5, ease: "power2.in" }, 6.3)
      .to(s.kicker, { o: 0, x: 60, duration: 0.4, ease: "power2.in" }, 6.4)
      .to(s.letters, { o: 0.0, y: -60, duration: 0.4, stagger: 0.03, ease: "power2.in" }, 6.4)
      .to(s.done, { o: 1, s: 1, duration: 0.6, ease: "back.out(2.5)" }, 6.8);
    return { s, tl };
  }, []);
  st.tl.seek(t, false);
  return st.s;
};

const Subtitles = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = (frame - VOICE_AT) / fps;
  // 3 сөзден топтап көрсету
  const groups: (typeof subs)[] = [];
  subs.forEach((w, i) => (i % 3 === 0 ? groups.push([w]) : groups[groups.length - 1].push(w)));
  const g = groups.find((g) => t >= g[0].s - 0.05 && t < (groups[groups.indexOf(g) + 1]?.[0].s ?? g[g.length - 1].e + 0.6));
  if (!g) return null;
  return (
    <div style={{ position: "absolute", left: SAFE.left, right: SAFE.right, bottom: SAFE.bottom + 90, textAlign: "center" }}>
      <span style={{ display: "inline-block", padding: "14px 28px", borderRadius: 24, background: "rgba(10,16,32,.55)", backdropFilter: "blur(8px)" }}>
        {g.map((w) => {
          const on = t >= w.s && t < w.e;
          return (
            <span key={w.s + w.w} style={{ fontFamily: FONT, fontWeight: 900, fontSize: 62, margin: "0 16px", textTransform: "uppercase",
              color: on ? "#ffd23f" : "#fff", display: "inline-block", transform: `scale(${on ? 1.08 : 1})`, textShadow: "0 4px 12px rgba(0,0,0,.5)" }}>{w.w}</span>
          );
        })}
      </span>
    </div>
  );
};

export const TestCity = ({ showSafeZone }: { showSafeZone: boolean }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const s = useGsap(frame / fps);
  const lightOn = interpolate(frame, [20, 110], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: "#0b1020" }}>
      <ThreeCanvas width={width} height={height} shadows dpr={1} gl={{ antialias: true, preserveDrawingBuffer: true }}
        camera={{ fov: 50, near: 0.1, far: 400, position: [30, 40, 40] }}>
        <SkyAndLights lightOn={lightOn} />
        <CameraRig />
        <Ground lightOn={lightOn} />
        <Buildings lightOn={lightOn} />
        <Character />
        <Snow />
      </ThreeCanvas>

      {/* Виньетка — мәтін оқылуы үшін */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,10,25,.55) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 60%, rgba(5,10,25,.6) 100%)" }} />

      {/* Тақырып (GSAP, әріптер stagger) */}
      <div style={{ position: "absolute", top: SAFE.top + 20, left: SAFE.left, right: SAFE.right, textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 34, letterSpacing: 8, color: "#9fd3ff", opacity: s.kicker.o, transform: `translateX(${s.kicker.x}px)` }}>
          3D ТЕСТ • REMOTION + THREE.JS
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 104, color: "#fff", lineHeight: 1.1, whiteSpace: "nowrap", textShadow: "0 8px 30px rgba(0,40,120,.6)" }}>
          {TITLE.split("").map((ch, i) => (
            <span key={i} style={{ display: "inline-block", whiteSpace: "pre", opacity: s.letters[i].o, transform: `translateY(${s.letters[i].y}px) rotate(${s.letters[i].r}deg)` }}>{ch}</span>
          ))}
        </div>
      </div>

      {/* Инфографика */}
      <div style={{ position: "absolute", top: 560, left: SAFE.left + 20, width: 520, padding: 32, borderRadius: 36, opacity: s.card.o,
        transform: `translateY(${s.card.y}px) scale(${s.card.s})`, transformOrigin: "left top",
        background: "rgba(255,255,255,.14)", border: "2px solid rgba(255,255,255,.35)", backdropFilter: "blur(14px)", fontFamily: FONT, color: "#fff" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <div style={{ fontWeight: 700, fontSize: 30 }}>Қар қалыңдығы, см</div>
          <div style={{ fontWeight: 900, fontSize: 54, color: "#9fd3ff" }}>{Math.round(s.temp.v)}°C</div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 22, height: 220, marginTop: 18 }}>
          {BARS.map(([d, v], i) => (
            <div key={d} style={{ flex: 1, textAlign: "center" }}>
              <div style={{ fontWeight: 900, fontSize: 28 }}>{Math.round(v * Math.min(s.bars[i].h, 1))}</div>
              <div style={{ height: v * 5.5 * s.bars[i].h, borderRadius: 12, background: "linear-gradient(180deg,#ffffff,#7cc4ff)" }} />
              <div style={{ fontWeight: 700, fontSize: 24, marginTop: 8, opacity: 0.85 }}>{d}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Финал */}
      <div style={{ position: "absolute", top: SAFE.top + 60, left: SAFE.left, right: SAFE.right, display: "flex", justifyContent: "center" }}>
        <div style={{ opacity: s.done.o, transform: `scale(${s.done.s})`, padding: "22px 44px", borderRadius: 999, background: "#ffd23f",
          fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "#0b1020" }}>ТЕСТ СӘТТІ ✓</div>
      </div>

      <Subtitles />
      <Sequence from={VOICE_AT}><Audio src={staticFile("audio/voice.wav")} /></Sequence>
      {showSafeZone && <SafeZoneGuide />}
    </AbsoluteFill>
  );
};
