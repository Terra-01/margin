// Captures every screen and state at desktop and phone sizes, light and dark, into .data/shots.
// Run with the local stack up (npm run dev:local -- -p 3300). Wipes the local dev user's data first.
import { mkdirSync, readFileSync } from "node:fs";
import { chromium, devices } from "@playwright/test";

const BASE = process.env.BASE ?? "http://localhost:3300";
const OUT = ".data/shots";
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const api = await (await browser.newContext({ baseURL: BASE })).request;

const PDF = "application/pdf", DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
async function upload(file, kind, extra = {}) {
  const r = await api.post("/api/documents", { multipart: { file: { name: file, mimeType: file.endsWith(".docx") ? DOCX : PDF, buffer: readFileSync(`tests/fixtures/${file}`) }, kind, ...extra } });
  const { documentId } = await r.json();
  for (let i = 0; i < 60; i++) {
    const s = await (await api.get(`/api/documents/${documentId}`)).json();
    if (s.versions.every((v) => v.status !== "processing")) break;
    await new Promise((r) => setTimeout(r, 500));
  }
  return documentId;
}
const question = async (q) => (await (await api.post("/api/questions", { data: { question: q } })).json()).id;

await api.delete("/api/account", { data: { confirm: "delete everything" } });
const shotsEmpty = [["01-welcome", "/"], ["02-documents-empty", "/documents"], ["03-ask-empty", "/ask"]];
const policy = await upload("Business insurance policy.pdf", "insurance", { title: "Business insurance policy" });
const lease = await upload("Shop lease 14 Mill Street.pdf", "lease", { title: "Shop lease — 14 Mill Street, with a long name to test wrapping" });
await upload("Shop lease side letter.pdf", "lease", { documentId: lease, role: "amendment", label: "Notice period" });
await upload("Staff handbook.docx", "handbook", { title: "Staff handbook" });
const oven = await upload("Oven warranty scan.pdf", "other", { title: "Oven warranty" });
const answered = await question("Am I covered if a power cut spoils refrigerated stock?");
const notFound = await question("Is my delivery van covered?");

const pages = [
  ["04-documents", "/documents"], ["05-doc-overview", `/documents/${policy}`], ["06-doc-versions", `/documents/${lease}?tab=versions`],
  ["07-doc-unreadable", `/documents/${oven}`], ["08-ask", "/ask"], ["09-answer", `/ask/${answered}`], ["10-not-found", `/ask/${notFound}`], ["11-your-data", "/data"],
];
const overlays = [
  ["12-add-dialog", "/documents?add=1", async (p) => p.locator("#file-input").setInputFiles("tests/fixtures/Business insurance policy.pdf").then(() => p.waitForTimeout(800))],
  ["13-source-panel", `/ask/${answered}`, async (p) => { await p.getByRole("button", { name: /^Source:/ }).first().click(); await p.waitForTimeout(900); }],
  ["14-doc-menu", `/documents/${lease}`, async (p) => { await p.getByRole("button", { name: "More actions" }).click(); await p.waitForTimeout(300); }],
  ["15-delete-dialog", `/documents/${lease}`, async (p) => { await p.getByRole("button", { name: "More actions" }).click(); await p.getByRole("menuitem", { name: "Delete…" }).click(); await p.waitForTimeout(400); }],
];

for (const [device, opts] of [["desktop", { viewport: { width: 1280, height: 1300 } }], ["phone", { ...devices["Pixel 7"], viewport: { width: 412, height: 1500 } }]]) {
  for (const scheme of ["light", "dark"]) {
    const ctx = await browser.newContext({ ...opts, baseURL: BASE, colorScheme: scheme });
    const p = await ctx.newPage();
    for (const [name, url, act] of [...pages, ...overlays]) {
      await p.goto(url, { waitUntil: "networkidle" });
      if (act) await act(p);
      await p.screenshot({ path: `${OUT}/${name}-${device}-${scheme}.png` });
    }
    await ctx.close();
  }
}
// empty states, captured after wiping again
await api.delete("/api/account", { data: { confirm: "delete everything" } });
for (const [device, opts] of [["desktop", { viewport: { width: 1280, height: 1000 } }], ["phone", { ...devices["Pixel 7"], viewport: { width: 412, height: 1000 } }]]) {
  const ctx = await browser.newContext({ ...opts, baseURL: BASE, colorScheme: "light" });
  const p = await ctx.newPage();
  for (const [name, url] of shotsEmpty) {
    await p.goto(url, { waitUntil: "networkidle" });
    await p.screenshot({ path: `${OUT}/${name}-${device}-light.png` });
  }
  await ctx.close();
}
await browser.close();
console.log("done");
