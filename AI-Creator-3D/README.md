# AI CREATOR — cinematic 3D motion video (Remotion + Three.js)

Vertical 1080×1920, 30 fps, 20 s. A fully procedural 3D world: no stock footage and no image slides.
Everything is generated in code and rendered frame by frame.

| Time | Scene | Caption |
|---|---|---|
| 0–4 s | A crowd of matte-white 3D figures walks along a gray road; the camera glides above them | «Көпшілік таныс жолды таңдайды.» |
| 4–8 s | The road splits, a purple neon path grows to the right, and the hero slows, stops and looks at it | «Бірақ таңдау әрқашан бар.» |
| 8–12 s | The hero turns and walks onto the neon path while the crowd fades into darkness | «Өзгеріс бір шешімнен басталады.» |
| 12–16 s | The AI world: holographic screens (video, image generation, web/code, audio, AI chip) and the purple city light up | «Жаңа дағды. Жаңа мүмкіндік.» |
| 16–20 s | Crane reveal of the purple city at sunset, with metallic 3D **AI CREATOR** and a glowing sweep | «Болашаққа бүгін қадам бас.» |

## How it works
- `src/timeline.ts`: the choreography. It holds the road curves, the hero's speed profile (walk → stop → turn → walk → stand), crowd paths and camera keyframes (Hermite spline). Everything is a pure function of time, so every frame is deterministic.
- `src/three/rig.ts`: a procedural mannequin rig with a walk cycle (hips, knees, ankles, arm swing, torso counter-rotation, bob). The whole crowd is drawn with instanced meshes.
- `src/three/world.ts`: the scene. It contains:
  - a wet mirror ground (`Reflector`), the gray road and the animated neon path (custom shader)
  - procedural city windows
  - a sky shader (night that turns into a purple sunset with clouds)
  - hologram screens (canvas-drawn UI with scanline and wipe shaders)
  - 3D extruded metallic title (TTF → `TextGeometry`, PMREM env reflections)
  - shadows, fog, bloom, and a film pass (vignette, grain, light chromatic aberration)
- `src/AICreator.tsx`: the Remotion composition. It renders the Three.js world for each frame and adds the Kazakh typography (word-by-word blur/rise reveals, purple accent words) and the music.
- `scripts/make_music.py`: a procedural cinematic electronic score at 120 BPM, with its sections, risers and impacts timed to the 4-second scene changes. It writes `public/music.wav`.
- Fonts (local, so no network is needed): Montserrat for captions (full Kazakh Cyrillic support) and Unbounded for the 3D title.

## Render
```bash
npm install
python3 scripts/make_music.py          # optional, music.wav is already included (needs numpy + scipy)
npx remotion studio src/index.ts       # live preview in the browser
npx remotion render src/index.ts AICreator out/AI-Creator.mp4
```
`remotion.config.ts` uses software WebGL (`swangle`), so it renders on any machine, even without a GPU.
On a machine with a GPU, switch it to `angle` for faster renders.
To use a specific Chrome build, set `CHROME_PATH=/path/to/chrome-headless-shell`.

Preview stills of selected frames: `node scripts/stills.mjs 0 150 300 450 599` (output goes to `out/stills`).
