import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, Audio, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import opentype from "opentype.js";
import { Stage } from "./Stage";

export type AdProps = { blur: number; cover?: boolean; sound?: boolean };
/** Баяу кадрларға motion blur керек емес — рендер жылдамырақ */
const CALM = [[2.45, 2.7], [3.95, 5.7], [8.95, 9.65], [12.95, 13.65], [16.95, 17.65], [20.75, 21.6], [24.35, 25]];
const samples = (t: number, n: number) => (CALM.some(([a, b]) => t > a && t < b) ? Math.min(n, 2) : n);
const label = () => {
  const c = document.createElement("canvas"); c.width = 1160; c.height = 368; const g = c.getContext("2d")!;
  g.fillStyle = "#16130d"; g.fillRect(0, 0, 1160, 368); g.strokeStyle = "#d9a441"; g.lineWidth = 8; g.strokeRect(18, 18, 1124, 332);
  g.fillStyle = "#f0c565"; g.font = "800 150px InterD"; g.fillText("TONER", 70, 235); for (let i = 0; i < 34; i++) g.fillRect(740 + i * 10.5, 90, i % 3 ? 3 : 7, 190);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
export const Ad: React.FC<AdProps> = ({ blur, cover, sound }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), cv = useRef<HTMLCanvasElement>(null);
  const [st, setSt] = useState<Stage | null>(null), [h] = useState(() => delayRender("3D сахна", { timeoutInMilliseconds: 240000 }));
  useEffect(() => {
    (async () => {
      const url = staticFile("InterDisplay-ExtraBold.otf"); const buf = await (await fetch(url)).arrayBuffer();
      const ff = new FontFace("InterD", buf.slice(0), { weight: "800" }); await ff.load(); document.fonts.add(ff);
      const logo = await (await fetch(staticFile("logo.json"))).json();
      const face = await new THREE.TextureLoader().loadAsync(staticFile("logo_face.png")); face.colorSpace = THREE.SRGBColorSpace; face.anisotropy = 8;
      setSt(new Stage(cv.current!, { font: opentype.parse(buf), logo, face, label: label() }));
    })().catch(cancelRender);
  }, []);
  useLayoutEffect(() => { if (!st) return; try { cover ? st.cover() : st.render(f / fps, fps, samples(f / fps, blur)); } catch (e) { cancelRender(e); } continueRender(h); }, [st, f, fps, blur, cover, h]);
  return <AbsoluteFill style={{ background: "#000" }}><canvas ref={cv} width={1080} height={1920} style={{ width: 1080, height: 1920 }} />{sound && <Audio src={staticFile("sfx.wav")} />}</AbsoluteFill>;
};
