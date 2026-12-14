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

// Fully offline, whatever .env.local holds (except MARGIN_REAL_AI=1, below): set values win over env files, and empty ones turn a service off.
// MARGIN_REAL_AI=1 keeps the OpenAI key from .env.local, for recording real answers locally (it costs a little).
const off = ["NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "CLERK_SECRET_KEY", ...(process.env.MARGIN_REAL_AI === "1" ? [] : ["OPENAI_API_KEY"]), "R2_ACCOUNT_ID", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "R2_BUCKET"];
const env = { ...process.env, ...Object.fromEntries(off.map((k) => [k, ""])), DATABASE_URL: "postgresql://postgres:postgres@127.0.0.1:5433/postgres?sslmode=disable" };

// Must not block: this same process is serving the database.
const run = (cmd, args) => new Promise((resolve, reject) => spawn(cmd, args, { stdio: "inherit", env }).on("exit", (c) => (c === 0 ? resolve() : reject(new Error(`${cmd} ${args.join(" ")} failed`)))));
await run("npx", ["prisma", "migrate", "deploy"]);
const next = spawn("npx", ["next", "dev", "-H", "127.0.0.1", ...process.argv.slice(2)], { stdio: "inherit", env });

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
