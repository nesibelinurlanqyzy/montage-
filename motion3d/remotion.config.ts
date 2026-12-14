import { Config } from "@remotion/cli/config";
// Бұлтта GPU жоқ — WebGL бағдарламалық режимде (swangle)
Config.setChromiumOpenGlRenderer("swangle");
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
Config.setPixelFormat("yuv420p");
// Бұлттағы дайын Chromium (Remotion өз браузерін жүктемеуі үшін)
import { existsSync } from "fs";
const PW = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
if (existsSync(PW)) Config.setBrowserExecutable(PW);
