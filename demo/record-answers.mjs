// Records Margin's real answers for the demo film: adds the three government reports to a local Margin
// (MARGIN_REAL_AI=1 npm run dev:local -- -p 3400), asks the film's questions, and saves what Margin said.
import { readFileSync, writeFileSync } from "node:fs";
import pg from "pg";

const BASE = process.env.BASE ?? "http://127.0.0.1:3400";
const DOCS = [
  { file: "crs-data-centers-and-water.pdf", title: "Data Centers and Water", kind: "other" },
  { file: "crs-data-centers-energy.pdf", title: "Data Centers and Their Energy Use", kind: "other" },
  { file: "doe-data-center-best-practices.pdf", title: "Energy-Efficient Data Center Design", kind: "other" },
];
const QUESTIONS = process.argv.slice(2).length ? process.argv.slice(2) : [
  "How much water do US data centers use?",
  "Why does AI make data centers use more water?",
  "Which places are most at risk?",
  "What can data centers do to use less water?",
  "How much water does one ChatGPT question use?",
];

const json = async (r) => { const t = await r.text(); try { return JSON.parse(t); } catch { throw new Error(`${r.status} ${t.slice(0, 200)}`); } };
for (let i = 0; i < 90; i++) { try { if ((await fetch(BASE)).ok) break; } catch {} await new Promise((r) => setTimeout(r, 1000)); }

if (!process.argv.slice(2).length) {
  await json(await fetch(`${BASE}/api/account`, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ confirm: "delete everything" }) }));
  for (const d of DOCS) {
    const form = new FormData();
    form.set("file", new Blob([readFileSync(new URL(`pdfs/${d.file}`, import.meta.url))], { type: "application/pdf" }), d.file);
    form.set("kind", d.kind); form.set("title", d.title);
    const { documentId, error } = await json(await fetch(`${BASE}/api/documents`, { method: "POST", body: form }));
    if (!documentId) throw new Error(error);
    for (;;) {
      const { versions } = await json(await fetch(`${BASE}/api/documents/${documentId}`));
      if (versions.every((v) => v.status !== "processing")) { console.log(d.title, versions.map((v) => v.status)); break; }
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
}
const ids = [];
for (const question of QUESTIONS) {
  const r = await json(await fetch(`${BASE}/api/questions`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question }) }));
  console.log(question, "->", r.id ?? r.error);
  if (r.id) ids.push(r.id);
}
const db = new pg.Client({ connectionString: "postgresql://postgres:postgres@127.0.0.1:5433/postgres?sslmode=disable" });
await db.connect();
const docs = (await db.query(`select d.id, d.title, v."pageCount", v.overview from "Document" d join "DocumentVersion" v on v."documentId" = d.id order by d."createdAt"`)).rows;
const answers = (await db.query(`select id, question, status, answer from "Question" where id = any($1) order by "createdAt"`, [ids])).rows;
await db.end();
const out = new URL("answers.json", import.meta.url);
const prev = (() => { try { return JSON.parse(readFileSync(out, "utf8")); } catch { return { answers: [] }; } })();
writeFileSync(out, JSON.stringify({ recordedAt: new Date().toISOString(), docs, answers: [...(process.argv.slice(2).length ? prev.answers : []), ...answers] }, null, 2));
console.log("saved", answers.length, "answers");
