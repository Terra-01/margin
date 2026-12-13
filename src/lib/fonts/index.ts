// Margin's two faces, as Calwyn's calm look sets them (Calwyn src/lib/fonts/calm.ts): Onest for the working interface
// and every figure, Sentient for titles only. Both are served from these files; nothing asks Google for anything.
import localFont from "next/font/local";

import onest from "./onest.module.css";

// Sentient's official web files from the Fontshare kit, served as they are: the FFL forbids modifying or
// converting them (./sentient/LICENSE-FFL.txt).
const sentient = localFont({
  variable: "--font-sentient",
  display: "swap",
  preload: false,
  src: [
    { path: "./sentient/Sentient-Light.woff2", weight: "300", style: "normal" },
    { path: "./sentient/Sentient-Regular.woff2", weight: "400", style: "normal" },
    { path: "./sentient/Sentient-Medium.woff2", weight: "500", style: "normal" },
  ],
  fallback: ["Iowan Old Style", "Georgia", "serif"],
  adjustFontFallback: "Times New Roman",
});

/** The two font variables (`--font-onest`, `--font-sentient`), for <html>. */
export const FONTS = `${onest.onest} ${sentient.variable}`;
