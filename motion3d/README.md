# motion3d — 3D Motion Design / 2D кейіпкер / түсіндірме видео

Remotion 4.0.550 · React 19.2.3 · Three.js 0.187 · @react-three/fiber 9.8.2 · @react-three/drei 10.7.9 · @remotion/three 4.0.550 · GSAP 3.15.1
Python 3.13 · Node 22 · FFmpeg 6.1 · Whisper (openai-whisper 20250625, torch CPU)

## Формат (Instagram Reels)
- 9:16, 1080×1920, 30 FPS (`src/Root.tsx`)
- 4K: сол композиция `--scale=2` → 2160×3840
- Safe Zone (`src/safeZone.tsx`): жоғарғы 250 px, төменгі 420 px, оң жақ 140 px, сол жақ 60 px бос.
  Тексеру үшін `TestCitySafeZone` композициясы қызыл/жасыл белгілермен шығады.

## Құрылым
- `src/City.tsx` — қала (InstancedMesh ғимараттар, терезе жарығы), жол, шамдар, қар бөлшектері, кейіпкер (жүру циклі), камера, аспан/жарық/көлеңке
- `src/TestCity.tsx` — GSAP мәтіндер, инфографика, субтитр, дауыс
- `whisper_subs.py` — Whisper → `src/subs.json` (сөз уақыттары)

## Командалар
```
npm install                       # жаңа сессияда бір рет
npm run render:fhd                # → ../Дайын/3d-test-FullHD.mp4
npm run render:4k                 # → ../Дайын/3d-test-4K.mp4
npx remotion still src/index.ts TestCitySafeZone out/f.png --frame=120
python3 whisper_subs.py public/audio/voice.wav src/subs.json small --text "дұрыс мәтін"
```
Ереже: анимация тек `useCurrentFrame()` арқылы (useFrame емес), кездейсоқтық тек `random("seed")` — әйтпесе кадрлар жыпылықтайды.
GSAP — `paused` timeline + `tl.seek(frame/fps)`.
