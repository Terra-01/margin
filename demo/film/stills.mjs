// Stills, bundling once. Remotion's own headless Chrome, in this project's node_modules/.remotion
// (`npx remotion browser ensure`); nothing outside demo/film is read.
//   node stills.mjs                       gate 2: every reference frame and the board, to refs/<id>.png
//   node stills.mjs 03-after              some of them
//   node stills.mjs --film gate3 1102 1150   frames of margin-film-silent (60 fps), to refs/<dir>/f<frame>.png
import { bundle } from "@remotion/bundler";
import { getCompositions, renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.join(here, "src/index.ts"), publicDir: path.join(here, "public") });
if (args[0] === "--film") {
  const [, dir, ...frames] = args;
  const composition = await selectComposition({ serveUrl, id: "margin-film-silent" });
  mkdirSync(path.join(here, "refs", dir), { recursive: true });
  for (const f of frames) {
    const output = path.join(here, "refs", dir, `f${String(f).padStart(4, "0")}.png`);
    await renderStill({ composition, serveUrl, output, frame: Number(f), imageFormat: "png" });
    console.log(output);
  }
} else {
  const all = (await getCompositions(serveUrl)).filter((c) => c.id.startsWith("ref-") && (!args.length || args.includes(c.id.slice(4))));
  for (const composition of all) {
    const output = path.join(here, "refs", `${composition.id.slice(4)}.png`);
    await renderStill({ composition, serveUrl, output, frame: 0, imageFormat: "png" });
    console.log(output);
  }
}
