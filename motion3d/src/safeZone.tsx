import { AbsoluteFill } from "remotion";

export const REELS = { width: 1080, height: 1920, fps: 30 };
// Instagram Reels интерфейсі жабатын аймақтар (1080x1920 үшін, px)
export const SAFE = { top: 250, bottom: 420, left: 60, right: 140 };
// Мәтін тек осы тіктөртбұрыштың ішінде: x 60..940, y 250..1500

export const SafeZoneGuide = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: SAFE.top, background: "rgba(255,0,0,.35)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: SAFE.bottom, background: "rgba(255,0,0,.35)" }} />
    <div style={{ position: "absolute", right: 0, top: SAFE.top, bottom: SAFE.bottom, width: SAFE.right, background: "rgba(255,120,0,.35)" }} />
    <div style={{ position: "absolute", left: SAFE.left, right: SAFE.right, top: SAFE.top, bottom: SAFE.bottom, border: "4px dashed #0f0" }} />
  </AbsoluteFill>
);
