// Local development without Docker or Neon: an in-process Postgres (PGlite + pgvector)
// served on 127.0.0.1:5433, migrations applied, then `next dev`. Extra args go to next dev.
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { vector } from "@electric-sql/pglite-pgvector";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

mkdirSync(".data", { recursive: true });
const db = await PGlite.create({ dataDir: ".data/pglite", extensions: { vector } });
const server = new PGLiteSocketServer({ db, host: "127.0.0.1", port: 5433, maxConnections: 10 });
await server.start();
console.log("Local Postgres (PGlite + pgvector) on 127.0.0.1:5433");

// Must not block: this same process is serving the database.
const run = (cmd, args) => new Promise((resolve, reject) => spawn(cmd, args, { stdio: "inherit" }).on("exit", (c) => (c === 0 ? resolve() : reject(new Error(`${cmd} ${args.join(" ")} failed`)))));
await run("npx", ["prisma", "migrate", "deploy"]);
const next = spawn("npx", ["next", "dev", "-H", "127.0.0.1", ...process.argv.slice(2)], { stdio: "inherit" });

let stopping = false;
async function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  next.kill("SIGTERM");
  await server.stop();
  await db.close();
  process.exit(code);
}
process.on("SIGINT", () => stop());
process.on("SIGTERM", () => stop());
next.on("exit", (code) => stop(code ?? 0));
