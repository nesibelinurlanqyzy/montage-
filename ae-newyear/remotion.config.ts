import { Config } from "@remotion/cli/config";
Config.setEntryPoint("src/index.tsx"); Config.setChromiumOpenGlRenderer("swangle"); Config.setDelayRenderTimeoutInMilliseconds(240000);
Config.setBrowserExecutable("/opt/pw-browsers/chromium_headless_shell");
