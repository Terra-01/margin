// The demo's gate-2 stills: frames of margin-demo-silent to refs/demo/<id>.png (src/demo/stills.json), and
// refs/demo/board.png (every still, small, with its time, title and the line said over it; drawn by board.py).
//   node demo-stills.mjs                 every still and the board
//   node demo-stills.mjs 03-after 07-fail   some of them (the board is redrawn from what is in refs/demo)
//   node demo-stills.mjs --at 45.2 51       frames at those seconds, to refs/demo/t<sec>.png
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
// Remotion's own file server, off the ports this machine's dev servers use (3000 to 3300).
const PORT = Number(process.env.PORT ?? 3417);
const out = path.join(here, "refs/demo");
mkdirSync(out, { recursive: true });
const args = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.join(here, "src/index.ts"), publicDir: path.join(here, "public") });
const composition = await selectComposition({ serveUrl, id: "margin-demo-silent", port: PORT });
const shot = async (s, file) => {
  await renderStill({ composition, serveUrl, output: path.join(out, file), frame: Math.round(s * 60), imageFormat: "png", port: PORT });
  console.log(file);
};
if (args[0] === "--at") {
  for (const s of args.slice(1)) await shot(Number(s), `t${s}.png`);
} else {
  const DEMO_STILLS = JSON.parse(readFileSync(path.join(here, "src/demo/stills.json"), "utf8"));
  for (const st of DEMO_STILLS.filter((x) => !args.length || args.includes(x.id))) await shot(st.s, `${st.id}.png`);
  execFileSync("python3", [path.join(here, "board.py"), out], { stdio: "inherit" });
}
