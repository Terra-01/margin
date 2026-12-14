// Records Margin's real answers for the demo walkthrough, in story order, against a local Margin with the real AI
// (MARGIN_REAL_AI=1 npm run dev:local -- -p 3400). Saves everything to demo/demo-answers.json.
import { readFileSync, writeFileSync } from "node:fs";
import pg from "pg";

const BASE = process.env.BASE ?? "http://127.0.0.1:3400";
const json = async (r) => { const t = await r.text(); try { return JSON.parse(t); } catch { throw new Error(`${r.status} ${t.slice(0, 200)}`); } };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
for (let i = 0; i < 120; i++) { try { if ((await fetch(BASE)).ok) break; } catch {} await wait(1000); }

async function add(file, title, extra = {}) {
  const form = new FormData();
  form.set("file", new Blob([readFileSync(new URL(`pdfs/${file}`, import.meta.url))], { type: "application/pdf" }), file);
  form.set("kind", "other");
  if (title) form.set("title", title);
  for (const [k, v] of Object.entries(extra)) form.set(k, v);
  const { documentId, error } = await json(await fetch(`${BASE}/api/documents`, { method: "POST", body: form }));
  if (!documentId) throw new Error(error);
  for (;;) {
    const { versions } = await json(await fetch(`${BASE}/api/documents/${documentId}`));
    if (versions.every((v) => v.status !== "processing")) { console.log("added", file, versions.map((v) => v.status)); return documentId; }
    await wait(2000);
  }
}
const asked = [];
async function ask(step, question) {
  const r = await json(await fetch(`${BASE}/api/questions`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question }) }));
  console.log(step, question, "->", r.id ?? r.error);
  if (r.id) asked.push({ step, id: r.id });
}

await json(await fetch(`${BASE}/api/account`, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ confirm: "delete everything" }) }));
const energy = await add("crs-data-centers-energy-2025-08.pdf", "Data Centers and Their Energy Use");
const water = await add("crs-data-centers-and-water.pdf", "Data Centers and Water");
const guide = await add("doe-data-center-best-practices.pdf", "Energy-Efficient Data Center Design");
await ask("cited", "How much water do US data centers use?");
await ask("table", "What temperature should the server inlet air be?");
await ask("not-found", "How much water does one ChatGPT question use?");
await ask("old-copy", "What share of U.S. electricity could data centers use by 2028?");
await add("crs-data-centers-energy.pdf", null, { documentId: energy, role: "replacement" });
await ask("new-copy", "What share of U.S. electricity could data centers use by 2028?");

const db = new pg.Client({ connectionString: "postgresql://postgres:postgres@127.0.0.1:5433/postgres?sslmode=disable" });
await db.connect();
const docs = (await db.query(`select d.id, d.title, v.id as "versionId", v.number, v.role, v.active, v."fileName", v."pageCount", v.overview from "Document" d join "DocumentVersion" v on v."documentId" = d.id order by d."createdAt", v.number`)).rows;
const rows = (await db.query(`select id, question, status, answer from "Question" where id = any($1)`, [asked.map((a) => a.id)])).rows;
await db.end();
const answers = asked.map((a) => ({ step: a.step, ...rows.find((r) => r.id === a.id) }));
writeFileSync(new URL("demo-answers.json", import.meta.url), JSON.stringify({ recordedAt: new Date().toISOString(), ids: { energy, water, guide }, docs, answers }, null, 2));
console.log("saved", answers.length, "answers");
