import {Config} from '@remotion/cli/config';

// Software WebGL (SwiftShader) works on any machine, also without a GPU.
// On a machine with a GPU you can switch to 'angle' for much faster renders.
Config.setChromiumOpenGlRenderer('swangle');
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setCodec('h264');
Config.setCrf(16);
Config.setPixelFormat('yuv420p');
Config.setConcurrency(2);
Config.setDelayRenderTimeoutInMilliseconds(120000);
if (process.env.CHROME_PATH) {
  Config.setBrowserExecutable(process.env.CHROME_PATH);
}
