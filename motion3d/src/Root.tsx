import { Composition } from "remotion";
import { TestCity } from "./TestCity";
import { REELS } from "./safeZone";

export const Root = () => (
  <>
    {/* Instagram Reels: 9:16, 1080x1920, 30 FPS. 4K = --scale=2 (2160x3840) */}
    <Composition id="TestCity" component={TestCity} durationInFrames={240}
      fps={REELS.fps} width={REELS.width} height={REELS.height} defaultProps={{ showSafeZone: false }} />
    <Composition id="TestCitySafeZone" component={TestCity} durationInFrames={240}
      fps={REELS.fps} width={REELS.width} height={REELS.height} defaultProps={{ showSafeZone: true }} />
  </>
);
