// The film's kit: fonts, Margin's colours, easing, text measuring and layout. Copied and trimmed from Calwyn film 4's
// kit: the font loading
// (FontFace + delayRender), measure() on a canvas, expoOut / inOut, prog() and mix(). Calwyn's and Kestrel's palettes,
// Geist and the shape hooks are dropped; Margin's tokens (src/app/globals.css) and its two faces are added.
// Time: every shot is a pure function of t, frames at 30 a second on the 60 fps timeline (t = frame / 2).
import { continueRender, delayRender, Easing, interpolate, staticFile } from "remotion";

/** One beat at 112 BPM, in t. */
export const BEAT = (30 * 60) / 112;
export const W = 1920;
export const H = 1080;

// ── Margin's tokens (src/app/globals.css, light theme), as the browser takes them: oklch ─────────────────────────
export const M = {
  bg: "oklch(0.985 0.005 95.1)", // #FBFAF6 the one cream ground
  panel: "oklch(0.967 0.006 91)", // #F5F4F0 a card
  wash: "oklch(0.948 0.009 91.5)",
  deep: "oklch(0.934 0.012 91.5)", // #ECE9E0 tracks, selected
  raised: "oklch(0.995 0.002 95)", // white: fields, sheets
  hair: "oklch(0.218 0.01 88.8 / 0.075)",
  edge: "oklch(0.913 0.003 93)",
  ph: "oklch(0.54 0.016 88.7)", // a field's example words
  fill: "oklch(0.218 0.01 88.8 / 0.075)",
  fill2: "oklch(0.218 0.01 88.8 / 0.115)",
  overlay: "oklch(0.218 0.01 88.8 / 0.3)",
  ink: "oklch(0.218 0.01 88.8)", // #1C1A15
  inkHover: "oklch(0.293 0.011 91.7)",
  inkSoft: "oklch(0.44 0.014 84.6)", // body text
  muted: "oklch(0.515 0.015 86.9)", // metadata
  ghost: "oklch(0.728 0.013 91.6)",
  onInk: "oklch(0.995 0.002 95)",
  blue: "oklch(0.597 0.221 258)",
  highlight: "oklch(0.92 0.115 97)", // mark.quote
  tint: {
    grey: ["oklch(0.955 0.006 90)", "oklch(0.5 0.01 90)"],
    green: ["oklch(0.95 0.04 150)", "oklch(0.45 0.1 150)"],
    blue: ["oklch(0.95 0.03 260)", "oklch(0.45 0.09 260)"],
    amber: ["oklch(0.955 0.045 78)", "oklch(0.5 0.11 70)"],
    violet: ["oklch(0.95 0.03 300)", "oklch(0.45 0.09 300)"],
  },
  /** The points' floods: Margin's group tints (--c-tint-*), same hues, taken a step deeper (lightness 0.95 to about
   *  0.91, a little more chroma) so a join reads in motion; ink stays at about 13:1 on each. */
  flood: {
    blue: "oklch(0.91 0.05 258)",
    green: "oklch(0.91 0.065 152)",
    amber: "oklch(0.915 0.075 78)",
    violet: "oklch(0.905 0.055 300)",
  },
  shSm: "0 1px 2px oklch(0.218 0.01 88.8 / 0.05)",
  shMd: "0 8px 24px -8px oklch(0.218 0.01 88.8 / 0.16), 0 1px 3px -1px oklch(0.218 0.01 88.8 / 0.06)",
  shLg: "0 28px 70px -24px oklch(0.218 0.01 88.8 / 0.3), 0 8px 20px -10px oklch(0.218 0.01 88.8 / 0.12)",
} as const;

// ── Fonts: Sentient for titles, Onest for everything else (src/lib/fonts), copied unmodified into public/fonts ──────
const FACES: [string, string, string][] = [
  ["Sentient", "fonts/Sentient-Light.woff2", "300"],
  ["Sentient", "fonts/Sentient-Medium.woff2", "500"],
  ["Onest", "fonts/Onest-latin.woff2", "100 900"],
];
export const SANS = "Onest";
export const SERIF = "Sentient";

let fontsLoaded = false;
if (typeof document !== "undefined") {
  const handle = delayRender("fonts");
  Promise.all(
    FACES.map(([family, file, weight]) => {
      const face = new FontFace(family, `url(${staticFile(file)})`, { weight });
      document.fonts.add(face);
      return face.load();
    }),
  )
    .then(() => {
      fontsLoaded = true;
      continueRender(handle);
    })
    .catch((err) => {
      console.error(err);
      continueRender(handle);
    });
}

const cache = new Map<string, number>();
let ctx: CanvasRenderingContext2D | null = null;

/** Width of `text` in a CSS font shorthand, e.g. "300 34px Sentient". Exact once the fonts are loaded. */
export function measure(text: string, font: string, letterSpacingPx = 0): number {
  const key = `${font}|${letterSpacingPx}|${text}`;
  const hit = cache.get(key);
  if (hit !== undefined) return hit;
  if (!ctx) ctx = document.createElement("canvas").getContext("2d");
  ctx!.font = font;
  const w = ctx!.measureText(text).width + letterSpacingPx * text.length;
  if (fontsLoaded) cache.set(key, w);
  return w;
}

/** A paragraph broken into lines as the browser would at `width`, each line with its start offset in `text`. */
export function wrap(text: string, font: string, width: number): { text: string; start: number }[] {
  const lines: { text: string; start: number }[] = [];
  let line = "";
  let start = 0;
  let i = 0;
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && measure(next, font) > width) {
      lines.push({ text: line, start });
      start = i;
      line = word;
    } else line = next;
    i += word.length + 1;
  }
  if (line) lines.push({ text: line, start });
  return lines;
}

export const expoOut = Easing.bezier(0.16, 1, 0.3, 1);
export const inOut = Easing.bezier(0.77, 0, 0.175, 1);
/** Margin's own curves (globals.css): --c-ease-out and the sheet's drawer curve. */
export const easeOut = Easing.bezier(0.23, 1, 0.32, 1);
export const drawer = Easing.bezier(0.32, 0.72, 0, 1);
export const linear = (x: number) => x;

/** 0 to 1 between t = a and t = b, eased. */
export function prog(t: number, a: number, b: number, ease: (x: number) => number = expoOut): number {
  return interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
}

export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

/** Typed text: `cps` characters a frame (at 30) from `at`. */
export const typed = (s: string, t: number, at: number, cps = 1.6) => s.slice(0, Math.max(0, Math.min(s.length, Math.floor((t - at) * cps))));

/** Rises from below at `at` (film 4's 14 t). */
export const rise = (t: number, at: number, d = 14) => prog(t, at, at + d, expoOut);

/** A press: down over 3 t, held, up over 3 t (film 4's Btn: 2 px down and 3% smaller; the cursor 0.86). */
export const press = (t: number, at: number, hold = 2) => prog(t, at, at + 3, inOut) - prog(t, at + 3 + hold, at + 6 + hold, inOut);
