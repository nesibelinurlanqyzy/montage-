import { continueRender, delayRender, staticFile } from "remotion";

const h = delayRender("Montserrat");
Promise.all([
  new FontFace("Montserrat", `url(${staticFile("fonts/Montserrat-Black.ttf")})`, { weight: "900" }),
  new FontFace("Montserrat", `url(${staticFile("fonts/Montserrat-Bold.ttf")})`, { weight: "700" }),
].map((f) => f.load().then((ff) => document.fonts.add(ff)))).then(() => continueRender(h));

export const FONT = "Montserrat, sans-serif";
