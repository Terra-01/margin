// Night versions of Margin's illustrations: `node scripts/art-dark.mjs`.
// For each public/art/*.png it first checks for haze: a faint glow or box (alpha under 60 away from any edge) over more
// than HAZE_LIMIT of the picture, as home-start.png had. That is cleared and the original written back, so a transparent
// ground is really transparent. Then it writes public/art/dark/<name>.png.
// Only the low-saturation neutrals move: near-black ink becomes the dark theme's ink and cream paper becomes a dark
// warm panel, along one line, so the grain and the soft edges between them carry over. Sage, dusty blue and the yellow
// highlight stay as drawn (sage and blue a touch deeper, so they don't glare on a dark ground). Alpha is kept.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const DIR = path.join(import.meta.dirname, "..", "public", "art");
const OUT = path.join(DIR, "dark");

const HAZE_ALPHA = 60; // below this, a pixel with nothing solid near it is haze
const EDGE_RADIUS = 3; // a pixel this close to a solid one is an anti-aliased edge and stays
const HAZE_LIMIT = 0.02; // less than this is soft detail the picture means (a fade, a blur), and stays

const toLin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toSrgb = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

function oklab(r, g, b) {
  r = toLin(r / 255); g = toLin(g / 255); b = toLin(b / 255);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
function srgb([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((c) => Math.round(clamp(toSrgb(clamp(c))) * 255));
}
const hex = (h) => oklab(...[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));

const DAY_INK = 0.24; // OKLab lightness of the drawn ink (#1C1A15 with grain)
const DAY_PAPER = 0.95; // and of the cream paper
const NIGHT_INK = hex("#ECE9E3"); // the dark theme's ink
const NIGHT_PAPER = hex("#2A2823"); // a dark warm panel, a step above the dark card (#1D1C19)
const WARM = [0.004, 0.018]; // the warm tint the neutrals carry (a, b)

/** How much a pixel is a colour (sage, blue, yellow) rather than a warm neutral, 0..1. Green leans count extra, since
 *  sage sits closest to the cream; warm leans count less, since shaded paper is tan and the yellow is far out. */
function colourness(a, b) {
  let da = a - WARM[0];
  let db = b - WARM[1];
  if (da < 0) da *= 1.8;
  if (db > 0) db *= 0.5;
  return smoothstep(0.024, 0.04, Math.hypot(da, db));
}

function night(r, g, b) {
  const [L, a, bb] = oklab(r, g, b);
  const t = clamp((L - DAY_INK) / (DAY_PAPER - DAY_INK));
  const neutral = [0, 1, 2].map((i) => NIGHT_INK[i] + (NIGHT_PAPER[i] - NIGHT_INK[i]) * t);
  // Sage and blue a little deeper so they sit on the night ground; the yellow keeps its full light, so it still glows.
  const colour = [L * (0.9 + 0.1 * smoothstep(0.08, 0.14, bb)), a, bb];
  const w = colourness(a, bb);
  return srgb([0, 1, 2].map((i) => neutral[i] + (colour[i] - neutral[i]) * w));
}

/** Alpha under HAZE_ALPHA with nothing solid within EDGE_RADIUS goes to 0. Returns how many pixels changed. */
function clearHaze(data, width, height) {
  const solid = new Uint8Array(width * height);
  for (let i = 0; i < solid.length; i++) solid[i] = data[i * 4 + 3] >= 200 ? 1 : 0;
  let changed = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const alpha = data[i * 4 + 3];
      if (alpha === 0 || alpha >= HAZE_ALPHA) continue;
      let edge = false;
      for (let dy = -EDGE_RADIUS; dy <= EDGE_RADIUS && !edge; dy++) {
        const yy = y + dy;
        if (yy < 0 || yy >= height) continue;
        for (let dx = -EDGE_RADIUS; dx <= EDGE_RADIUS; dx++) {
          const xx = x + dx;
          if (xx >= 0 && xx < width && solid[yy * width + xx]) { edge = true; break; }
        }
      }
      if (!edge) { data[i * 4 + 3] = 0; changed++; }
    }
  }
  return changed;
}

fs.mkdirSync(OUT, { recursive: true });
for (const file of fs.readdirSync(DIR).filter((f) => f.endsWith(".png"))) {
  const src = path.join(DIR, file);
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const raw = { raw: { width, height, channels: 4 } };

  const before = Buffer.from(data);
  let cleared = clearHaze(data, width, height);
  if (cleared / (width * height) <= HAZE_LIMIT) { before.copy(data); cleared = 0; }
  if (cleared) await sharp(data, raw).png({ compressionLevel: 9 }).toFile(src + ".tmp").then(() => fs.renameSync(src + ".tmp", src));

  const out = Buffer.from(data);
  for (let i = 0; i < width * height; i++) {
    if (out[i * 4 + 3] === 0) continue;
    const [r, g, b] = night(out[i * 4], out[i * 4 + 1], out[i * 4 + 2]);
    out[i * 4] = r; out[i * 4 + 1] = g; out[i * 4 + 2] = b;
  }
  await sharp(out, raw).png({ compressionLevel: 9 }).toFile(path.join(OUT, file));
  console.log(`${file}: ${cleared ? `cleared ${(cleared / (width * height) * 100).toFixed(1)}% haze, ` : ""}dark version written`);
}
