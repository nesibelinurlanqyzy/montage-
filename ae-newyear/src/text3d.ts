import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import type { Font } from "opentype.js";
import { gold, goldSide, U } from "./materials";
import { clamp, inCubic, lerp, outExpo, prog, spring } from "./ease";

export const shapesFromPath = (d: string) => {
  const p = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths;
  return p.flatMap((x) => SVGLoader.createShapes(x));
};

type Style = { size: number; depth?: number; bevel?: number; mat?: THREE.Material; side?: THREE.Material; track?: number; max?: number };
export type AnimIn = "flip" | "rise" | "slam" | "zoom";

/** Көлемді мәтін: әр әріп — бөлек 3D нысан */
export class Text3D extends THREE.Group {
  letters: THREE.Group[] = [];
  width = 0; mats: THREE.Material[]; cap: number;
  constructor(font: Font, text: string, st: Style) {
    super();
    // Safe Zone: мәтін st.max енінен аспайды — керек болса өлшемі кішірейеді
    const w0 = font.getAdvanceWidth(text, st.size) + (st.track ?? 0) * (text.length - 1), fit = st.max && w0 > st.max ? st.max / w0 : 1;
    const size = st.size * fit, { depth = size * 0.22, bevel = size * 0.022, track = 0 } = st;
    this.cap = size * 0.727;
    const face = st.mat ?? gold({}, -this.cap / 2, this.cap / 2);
    const side = st.side ?? goldSide();
    this.mats = [face, side];
    const k = size / font.unitsPerEm;
    let x = 0;
    const glyphs = font.stringToGlyphs(text);
    glyphs.forEach((g, i) => {
      const adv = (g.advanceWidth ?? 0) * k;
      const kern = i < glyphs.length - 1 ? font.getKerningValue(g, glyphs[i + 1]) * k : 0;
      const d = g.getPath(0, 0, 100).toPathData(3);
      if (d.length > 3) {
        const geo = new THREE.ExtrudeGeometry(shapesFromPath(d), {
          depth: (depth / size) * 100, bevelEnabled: true, bevelSize: (bevel / size) * 100, bevelThickness: (bevel / size) * 130, bevelSegments: 3, curveSegments: 10,
        });
        const s = size / 100;
        geo.scale(s, -s, s);
        // айналдырудан кейін бағытты түзету (y аударылды)
        const ix = geo.index; if (!ix) flip(geo);
        geo.translate(-adv / 2, -this.cap / 2, -depth);
        geo.computeVertexNormals();
        const holder = new THREE.Group();
        holder.add(new THREE.Mesh(geo, [face, side]));
        holder.userData.x = x + adv / 2;
        this.add(holder); this.letters.push(holder);
      }
      x += adv + kern + track;
    });
    this.width = x - track;
    this.letters.forEach((l) => { l.userData.x -= this.width / 2; l.position.x = l.userData.x; });
  }
  setSweep(x: number, i = 3) { this.mats.forEach((m) => { const u = U(m); if (u) { u.uSweep.value = x; u.uSweepI.value = i; } }); }
  /** Шығу және кету анимациясы; t — абсолют уақыт */
  animate(t: number, a: number, out: number, mode: AnimIn, stagger = 0.03) {
    this.visible = t > a && t < out + 0.5;
    if (!this.visible) return;
    const n = this.letters.length;
    this.letters.forEach((l, i) => {
      const lt = t - a - i * stagger;
      const s = spring(lt, 1.7, 0.62), e = outExpo(clamp(lt / 0.6));
      const o = inCubic(prog(t, out + (n - i) * 0.006, 0.32));
      let y = 0, z = 0, rx = 0, ry = 0, sc = 1;
      if (mode === "flip") { ry = lerp(-Math.PI * 0.9, 0, s); y = lerp(-0.9, 0, s); z = lerp(-5, 0, e); sc = clamp(lt * 7); }
      if (mode === "rise") { rx = lerp(1.7, 0, s); y = lerp(-1.6, 0, s); sc = clamp(lt * 7); }
      if (mode === "slam") { z = lerp(16, 0, e); rx = lerp(-0.7, 0, s); sc = clamp(lt * 9); }
      if (mode === "zoom") { sc = Math.max(0, s); z = lerp(3, 0, e); ry = lerp(0.9, 0, s); }
      // үздіксіз жеңіл қозғалыс
      ry += Math.sin(t * 1.5 + i * 0.35) * 0.05; y += Math.sin(t * 1.9 + i * 0.4) * 0.018;
      l.position.set(l.userData.x * (1 + o * 0.5), y + o * 1.5, z + o * 12);
      l.rotation.set(rx, ry + o * 1.4, 0);
      l.scale.setScalar(Math.max(0.0001, sc * (1 - o)));
    });
  }
}
/** Үшбұрыштардың бағытын аудару */
export const flip = (geo: THREE.BufferGeometry) => {
  for (const key of Object.keys(geo.attributes)) {
    const at = geo.attributes[key] as THREE.BufferAttribute, n = at.itemSize, a = at.array;
    for (let i = 0; i < at.count; i += 3) for (let k = 0; k < n; k++) { const p = (i + 1) * n + k, q = (i + 2) * n + k, v = a[p]; a[p] = a[q]; a[q] = v; }
  }
};
