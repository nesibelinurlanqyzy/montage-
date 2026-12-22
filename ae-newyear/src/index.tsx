import { Composition, registerRoot } from "remotion";
import { Ad } from "./Ad";
import { DURATION, FPS } from "./timeline";
registerRoot(() => <><Composition id="AENewYear" component={Ad} width={1080} height={1920} fps={FPS} durationInFrames={FPS * DURATION} defaultProps={{ blur: 1 }} />
  <Composition id="Cover" component={Ad} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{ blur: 1, cover: true }} /></>);
