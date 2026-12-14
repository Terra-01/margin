// The demo's mix, measured: renders margin-demo-voice and margin-demo-music (sound only, exactly as the film plays
// them) to out/demo-voice.wav and out/demo-music.wav.   node stems.mjs
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import path from "node:path";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
// Remotion's own file server, off the ports this machine's dev servers use (3000 to 3300).
const PORT = Number(process.env.PORT ?? 3417);
const serveUrl = await bundle({ entryPoint: path.join(here, "src/index.ts"), publicDir: path.join(here, "public") });
for (const [id, name] of [["margin-demo-voice", "demo-voice"], ["margin-demo-music", "demo-music"]]) {
  const composition = await selectComposition({ serveUrl, id, port: PORT });
  const outputLocation = path.join(here, "out", `${name}.wav`);
  await renderMedia({ composition, serveUrl, codec: "wav", outputLocation, port: PORT });
  console.log(outputLocation);
}
