// Renders margin-film-silent, or a frame range of it, to out/<name>.mp4 (1920 x 1080, 60 fps, h264, crf 16, muted),
// as film 4's frames/render.mjs did. Video is never committed.
// One tab (concurrency 1) by default: the slow pushes are composited layers, and frames shared across several tabs are
// rastered slightly differently in each, which made text shimmer about 0.25 px frame to frame. CONC=4 for quick drafts.
//   node render.mjs gate3-point03 1080 1690     frames 1080 to 1690 inclusive
//   node render.mjs v1                          the whole film
//   COMP=margin-film-music node render.mjs margin-film-v1-mix    with its sound (AAC 320k, mastered after by master.sh)
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
// Remotion's own file server, off the ports this machine's dev servers use (3000 to 3300).
const PORT = Number(process.env.PORT ?? 3417);
const [name = "v1", from, to] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.join(here, "src/index.ts"), publicDir: path.join(here, "public") });
const id = process.env.COMP ?? "margin-film-silent";
const composition = await selectComposition({ serveUrl, id, port: PORT });
const outputLocation = path.join(here, "out", `${name}.mp4`);
await renderMedia({ composition, serveUrl, port: PORT, codec: "h264", crf: 16, concurrency: Number(process.env.CONC ?? 1), muted: id.endsWith("silent"), audioBitrate: "320k", outputLocation,
  frameRange: from !== undefined ? [Number(from), Number(to ?? composition.durationInFrames - 1)] : undefined });
console.log(outputLocation);
