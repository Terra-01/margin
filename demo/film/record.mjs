// Records the demo walkthrough from the REAL app: a local Margin with the real AI
// (MARGIN_REAL_AI=1 npm run dev:local -- -p 3400, from the repo root), driven by Playwright at 1920 x 1080.
// After Calwyn's recorder: Playwright only records.
// Chrome's own screencast gives every painted frame (about 60 a second) with its time; the script logs where the
// mouse was, when it clicked, named moments and the boxes of what the voice names. Remotion draws the pointer and
// moves the camera from that log (src/demo/timeline.json); nothing positional is typed by eye.
//   node record.mjs            wipes local data, then records every take to public/rec/<take>.mp4
//   node record.mjs --assemble only rebuilds the mp4s from .cache/rec
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const BASE = process.env.BASE ?? "http://127.0.0.1:3400";
const PDFS = path.join(here, "../pdfs");
const CACHE = path.join(here, ".cache/rec");
const OUT = path.join(here, "public/rec");
const TIMELINE = path.join(here, "src/demo/timeline.json");
const W = 1920, H = 1080;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const now = () => Date.now() / 1000;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const r1 = (n) => Math.round(n * 1000) / 1000;

/** One take: frames from the screencast plus the log, every time in seconds from its first frame. */
class Rec {
  constructor(page, cdp) {
    this.page = page; this.cdp = cdp; this.at = [W / 2, H / 2]; this.seg = null; this.takes = {};
    cdp.on("Page.screencastFrame", (f) => {
      cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
      const s = this.seg;
      if (!s) return;
      const ts = f.metadata.timestamp;
      // While thinned, a skipped frame is kept aside: if nothing paints after it, it is the last word on screen.
      if (s.thin && s.frames.length && ts - s.frames.at(-1) < s.thin) { s.pending = { ts, data: f.data }; return; }
      this.write(s, ts, f.data);
    });
  }
  write(s, ts, data) {
    s.pending = null;
    writeFileSync(path.join(s.dir, `f${String(s.frames.length).padStart(5, "0")}.jpg`), Buffer.from(data, "base64"));
    s.frames.push(ts);
  }
  flush() { const s = this.seg; if (s?.pending) this.write(s, s.pending.ts, s.pending.data); }
  t() { return now() - this.seg.wall0; }
  async start(name) {
    const dir = path.join(CACHE, name);
    rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
    this.seg = { name, dir, frames: [], wall0: now(), cursor: [], clicks: [], marks: {}, boxes: {}, typing: [], thin: 0 };
    this.seg.cursor.push([0, ...this.at.map(Math.round)]);
    await this.cdp.send("Page.startScreencast", { format: "jpeg", quality: 95, maxWidth: W, maxHeight: H });
    await sleep(250);
    console.log("take", name);
  }
  async end() {
    await sleep(120);
    await this.cdp.send("Page.stopScreencast");
    this.flush();
    const s = this.seg; this.seg = null;
    const end = now();
    // The log's clock is the wall clock; the frames carry the compositor's (also seconds since the epoch).
    const t0 = s.frames[0] ?? s.wall0;
    const shift = (t) => r1(t + s.wall0 - t0);
    const take = {
      frames: s.frames.length, duration: r1(end - t0),
      cursor: s.cursor.map(([t, x, y]) => [shift(t), x, y]), clicks: s.clicks.map(shift),
      marks: Object.fromEntries(Object.entries(s.marks).map(([k, v]) => [k, shift(v)])), boxes: s.boxes,
      typing: s.typing.map(([a, b]) => [shift(a), shift(b)]),
    };
    writeFileSync(path.join(s.dir, "times.json"), JSON.stringify({ t0, end, frames: s.frames }));
    this.takes[s.name] = take;
    const all = existsSync(TIMELINE) ? JSON.parse(readFileSync(TIMELINE, "utf8")) : {};
    all[s.name] = take;
    writeFileSync(TIMELINE, JSON.stringify(all, null, 1));
    console.log("  ", s.name, take.duration, "s,", take.frames, "frames");
  }
  mark(name) { if (this.seg) this.seg.marks[name] = this.t(); }
  async box(name, loc) {
    const b = await loc.first().boundingBox({ timeout: 3000 }).catch(() => null);
    if (b && this.seg) this.seg.boxes[name] = { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), t: r1(this.t()) };
    return b;
  }
  /** Travel like a hand: eased at both ends, a slight arc, sampled at 60 a second. */
  async move(to, sec = 0.7) {
    const from = this.at, n = Math.max(2, Math.round(sec * 60));
    const bow = Math.min(60, Math.hypot(to[0] - from[0], to[1] - from[1]) * 0.08);
    const t0 = now();
    for (let i = 1; i <= n; i++) {
      const p = ease(i / n);
      const x = from[0] + (to[0] - from[0]) * p, y = from[1] + (to[1] - from[1]) * p - Math.sin(Math.PI * p) * bow;
      await this.page.mouse.move(x, y);
      this.at = [x, y];
      if (this.seg) this.seg.cursor.push([this.t(), Math.round(x), Math.round(y)]);
      const due = t0 + (i * sec) / n - now();
      if (due > 0) await sleep(due * 1000);
    }
  }
  async to(loc, sec = 0.7, dx = 0, dy = 0) {
    await loc.waitFor({ state: "visible", timeout: 30000 });
    const b = await loc.boundingBox();
    await this.move([b.x + b.width / 2 + dx, b.y + b.height / 2 + dy], sec);
    return b;
  }
  async click(hold = 0.35) {
    if (this.seg) this.seg.clicks.push(this.t());
    await this.page.mouse.down(); await sleep(70); await this.page.mouse.up();
    await sleep(hold * 1000);
  }
  async type(text) {
    const a = this.seg ? this.t() : 0;
    for (const ch of text) {
      await this.page.keyboard.type(ch);
      await sleep(ch === " " ? 95 + Math.random() * 60 : 55 + Math.random() * 55);
    }
    if (this.seg) this.seg.typing.push([a, this.t()]);
  }
  async hold(sec) { await sleep(sec * 1000); }
  /** Keep filming until `done()`, at 30 frames a second (the edit cuts the wait down), then `after` seconds more. */
  async until(done, cap = 240, after = 1) {
    if (this.seg) this.seg.thin = 1 / 31;
    const t0 = now();
    while (!(await done().catch(() => false))) {
      if (now() - t0 > cap) throw new Error("until: hit the cap");
      await sleep(250);
    }
    if (this.seg) { this.seg.thin = 0; this.flush(); }
    await this.hold(after);
  }
}

const json = async (r) => { const t = await r.text(); try { return JSON.parse(t); } catch { throw new Error(`${r.status} ${t.slice(0, 200)}`); } };
async function allReady(id) {
  const { versions } = await json(await fetch(`${BASE}/api/documents/${id}`));
  return versions.every((v) => v.status !== "processing");
}

function assemble(name) {
  const dir = path.join(CACHE, name);
  const { t0, end, frames } = JSON.parse(readFileSync(path.join(dir, "times.json"), "utf8"));
  const lines = ["ffconcat version 1.0"];
  frames.forEach((ts, i) => {
    lines.push(`file f${String(i).padStart(5, "0")}.jpg`, `duration ${((frames[i + 1] ?? end) - ts).toFixed(5)}`);
  });
  lines.push(`file f${String(frames.length - 1).padStart(5, "0")}.jpg`);
  writeFileSync(path.join(dir, "list.ffconcat"), lines.join("\n"));
  mkdirSync(OUT, { recursive: true });
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", path.join(dir, "list.ffconcat"),
    "-fps_mode", "cfr", "-r", "60", "-c:v", "libx264", "-preset", "slow", "-crf", "12", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
    path.join(OUT, `${name}.mp4`)]);
  console.log("  mp4", name, (end - t0).toFixed(1), "s");
}

if (process.argv.includes("--assemble")) {
  const all = JSON.parse(readFileSync(TIMELINE, "utf8"));
  for (const name of Object.keys(all)) assemble(name);
  process.exit(0);
}

// ── The run ─────────────────────────────────────────────────────────────────────────────────────────────────────
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, colorScheme: "light", reducedMotion: "no-preference" });
// Next's dev badge is not the product: hidden in every page.
await context.addInitScript(() => {
  const css = "nextjs-portal{display:none!important}";
  const add = () => { const s = document.createElement("style"); s.textContent = css; document.head.append(s); };
  if (document.head) add(); else document.addEventListener("DOMContentLoaded", add);
});
const page = await context.newPage();
const cdp = await context.newCDPSession(page);
const rec = new Rec(page, cdp);
const go = async (p) => { await page.goto(BASE + p, { waitUntil: "networkidle" }); await sleep(400); };
const text = (s) => page.getByText(s, { exact: false });
const only = process.argv.find((a) => a.startsWith("--only="))?.slice(7).split(",");
const want = (n) => !only || only.includes(n);
const ids = existsSync(path.join(CACHE, "ids.json")) ? JSON.parse(readFileSync(path.join(CACHE, "ids.json"), "utf8")) : {};
const saveIds = () => writeFileSync(path.join(CACHE, "ids.json"), JSON.stringify(ids, null, 1));
mkdirSync(CACHE, { recursive: true });
if (!only) rmSync(TIMELINE, { force: true });
mkdirSync(path.dirname(TIMELINE), { recursive: true });

// Warm every route off camera (next dev compiles on first visit), then start from nothing.
for (const p of ["/", "/documents", "/ask", "/data"]) await go(p);
if (!only) {
  await json(await fetch(`${BASE}/api/account`, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ confirm: "delete everything" }) }));
  console.log("wiped");
}

/** The add flow through the dialog, for a new document. */
async function addNew(file, title) {
  await rec.to(page.getByRole("button", { name: "Add a document" }).first(), 0.8);
  await rec.click(0.5);
  rec.mark("dialog");
  const choose = page.getByText("Choose a file", { exact: true });
  await rec.to(choose, 0.7);
  const chooser = page.waitForEvent("filechooser");
  await rec.click(0.1);
  await (await chooser).setFiles(path.join(PDFS, file));
  rec.mark("file");
  await page.getByRole("button", { name: /^(Continue|Yes)$/ }).last().waitFor({ timeout: 20000 });
  rec.mark("kind");
  await rec.hold(0.6);
  await rec.to(page.getByRole("button", { name: /^(Continue|Yes)$/ }).last(), 0.6);
  await rec.click(0.3);
  const name = page.getByLabel("Name");
  await name.waitFor();
  rec.mark("name");
  await rec.to(name, 0.5, 120);
  await rec.click(0.15);
  await page.keyboard.press("ControlOrMeta+A");
  await rec.hold(0.2);
  await rec.type(title);
  rec.mark("typed");
  await rec.hold(0.4);
  await rec.to(page.getByRole("button", { name: "Add this document" }), 0.6);
  await rec.click(0.1);
  rec.mark("submit");
  await page.waitForURL(/\/documents\/[0-9a-f-]{36}/, { timeout: 30000 });
  rec.mark("docPage");
  return page.url().match(/documents\/([0-9a-f-]{36})/)[1];
}

/** Ask on Home at a human pace and wait for Margin's real answer. */
async function ask(q) {
  const box = page.getByPlaceholder("Ask about your documents");
  await rec.to(box, 0.8, -120);
  await rec.click(0.25);
  rec.mark("typing");
  await rec.type(q);
  await rec.hold(0.35);
  await rec.to(page.getByRole("button", { name: "Ask", exact: true }), 0.5);
  await rec.click(0.05);
  rec.mark("asked");
  await rec.until(async () => /\/ask\/[a-z0-9]{10,}/.test(page.url()) && (await page.getByText(/From your documents|I couldn.t find this in your documents/).first().isVisible()), 120, 0.2);
  rec.mark("answer");
  await sleep(300);
  const id = page.url().match(/ask\/([a-z0-9]+)/)[1];
  const lead = page.getByText("From your documents", { exact: true }).locator("xpath=following-sibling::*[1]");
  if (await lead.count()) { await rec.box("lead", lead); await rec.box("leadCard", page.getByText("From your documents", { exact: true }).locator("xpath=..")); }
  return id;
}

/** Open a citation chip and bring its yellow words into the middle of the sheet, as a reader would scroll. */
async function openChip(chip) {
  await rec.box("chip", chip);
  await rec.to(chip, 0.8);
  await rec.click(0.2);
  rec.mark("sheet");
  const mark = page.locator("[role=dialog] mark.quote").first();
  await mark.waitFor({ timeout: 20000 });
  await rec.hold(0.7);
  await rec.move([1890, 960], 0.6);
  const sel = "[role=dialog] .overflow-y-auto";
  const top = await page.locator(sel).first().evaluate((el) => {
    const m = el.querySelector("mark.quote");
    return m.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop - el.clientHeight * 0.36;
  });
  rec.mark("scroll");
  await scroll(sel, top, 1.2);
  await rec.hold(0.15);
  rec.mark("marked");
  await rec.box("mark", mark);
  await rec.box("sheetCard", page.locator("[role=dialog]").first());
}

const B = (s) => page.getByRole("button", { name: s, exact: true });
/** A reader's scroll, eased over `sec` (window when `sel` is null). Chrome's own smooth scroll is a third of a second. */
async function scroll(sel, top, sec) {
  await page.evaluate(([sel, top, ms]) => new Promise((done) => {
    const el = sel ? document.querySelector(sel) : document.scrollingElement;
    const from = el.scrollTop, to = Math.max(0, Math.min(top, el.scrollHeight - el.clientHeight)), t0 = performance.now();
    const e = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
    const step = (now) => { const p = Math.min(1, (now - t0) / ms); el.scrollTop = from + (to - from) * e(p); p < 1 ? requestAnimationFrame(step) : done(); };
    requestAnimationFrame(step);
  }), [sel, top, sec * 1000]);
}

try {
  // Beat 1: the landing page, into an empty Documents, and three reports added through the dialog.
  // The landing page exactly as Margin renders it locally (Clerk is off, so its button reads "Continue (local
  // development)"), then its click. A take of its own, so it can be filmed again without adding a document.
  if (want("welcome")) {
    await go("/");
    await rec.move([1180, 760], 0.01);
    await rec.start("welcome");
    await rec.hold(1.0);
    await rec.box("hero", page.getByRole("heading", { level: 1 }));
    await rec.to(page.getByRole("link", { name: "Continue (local development)" }), 1.0);
    await rec.hold(0.15);
    await rec.click(0.1);
    rec.mark("go");
    await page.waitForURL(/\/documents/);
    await sleep(500);
    await rec.end();
  }
  if (want("landing")) {
    await go("/documents");
    await rec.move([1180, 160], 0.01);
    await rec.start("landing");
    rec.mark("docs");
    await rec.hold(0.8);
    ids.energy = await addNew("crs-data-centers-energy-2025-08.pdf", "Data Centers and Their Energy Use");
    await rec.hold(2.0);
    await rec.end();
    saveIds();
  }
  if (want("add2")) {
    await go("/documents");
    await rec.start("add2");
    await rec.hold(0.4);
    ids.water = await addNew("crs-data-centers-and-water.pdf", "Data Centers and Water");
    await rec.hold(1.2);
    await rec.end();
    saveIds();
  }
  if (want("add3")) {
    await go("/documents");
    await rec.start("add3");
    await rec.hold(0.4);
    ids.guide = await addNew("doe-data-center-best-practices.pdf", "Energy-Efficient Data Center Design");
    await rec.hold(1.2);
    await rec.end();
    saveIds();
  }
  if (want("list")) {
    await go("/documents");
    await rec.move([1300, 700], 0.01);
    await rec.start("list");
    await rec.box("rows", page.locator("main ul, main ol").first());
    const ready = {};
    await rec.until(async () => {
      for (const [k, id] of Object.entries(ids)) if (!ready[k] && (await allReady(id))) { ready[k] = true; rec.mark(`ready-${k}`); }
      return Object.keys(ready).length === Object.keys(ids).length && (await page.getByText(/Reading it/).count()) === 0;
    }, 600, 2.5);
    rec.mark("allReady");
    await rec.end();
  }

  // Beat 2: the water report's summary.
  if (want("summary")) {
    await go(`/documents/${ids.water}`);
    await rec.move([1500, 640], 0.01);
    await rec.start("summary");
    const lead = page.locator("main").getByText(/^The report/).first();
    await rec.box("lead", lead);
    await rec.hold(1.0);
    await rec.to(lead, 1.0, 200, 10);
    await rec.hold(1.8);
    rec.mark("scroll");
    await scroll(null, 9999, 1.4);
    await rec.hold(0.4);
    rec.mark("bottom");
    await rec.box("terms", page.getByText("Words worth knowing", { exact: true }).locator("xpath=.."));
    const qs = page.getByText(/Questions to start with|Try asking|Questions/).last();
    await rec.box("questions", qs.locator("xpath=.."));
    await rec.hold(2.2);
    await rec.end();
    await page.screenshot({ path: path.join(CACHE, "summary-full.png"), fullPage: true });
  }

  // Beat 3: a cited answer, its page with the words marked; then a table.
  if (want("ask1")) {
    await go("/ask");
    await rec.move([1500, 700], 0.01);
    await rec.start("ask1");
    await rec.hold(0.6);
    ids.q1 = await ask("How much water do US data centers use?");
    await rec.hold(1.6);
    await openChip(page.getByRole("button", { name: /^Source: .*Page 7/ }).first());
    await rec.hold(2.6);
    await rec.end();
    saveIds();
  }
  if (want("ask2")) {
    await go("/ask");
    await rec.move([1500, 700], 0.01);
    await rec.start("ask2");
    await rec.hold(0.4);
    ids.q2 = await ask("Which bill offers a tax credit for water recycling at data centers?");
    await rec.hold(1.4);
    await openChip(page.getByRole("button", { name: /^Source: .*Page 32/ }).first());
    await rec.hold(2.6);
    await rec.end();
    saveIds();
  }

  // Beat 4: a question the reports don't answer.
  if (want("ask3")) {
    await go("/ask");
    await rec.move([1500, 700], 0.01);
    await rec.start("ask3");
    await rec.hold(0.4);
    ids.q3 = await ask("How much water does one ChatGPT question use?");
    await rec.box("notFound", page.getByText(/I couldn.t find this in your documents/).first().locator("xpath=.."));
    await rec.hold(1.8);
    rec.mark("scroll");
    await rec.move([1500, 760], 0.6);
    await scroll(null, await page.evaluate(() => { const h = [...document.querySelectorAll("h2")].find((x) => x.textContent === "What I searched"); return h.getBoundingClientRect().top + scrollY - 300; }), 1.2);
    await rec.hold(0.2);
    await rec.box("searched", page.getByText("What I searched", { exact: true }).locator("xpath=.."));
    await rec.box("notFound2", page.getByText(/I couldn.t find this in your documents/).first().locator("xpath=.."));
    await rec.hold(2.0);
    await rec.end();
    saveIds();
  }

  // Beat 5: the old copy answers 12%; a newer copy goes in; the same question; the copies.
  if (want("ask4")) {
    await go("/ask");
    await rec.move([1500, 700], 0.01);
    await rec.start("ask4");
    await rec.hold(0.4);
    ids.q4 = await ask("What share of U.S. electricity could data centers use by 2028?");
    await rec.hold(1.0);
    await rec.box("chip", page.getByRole("button", { name: /^Source:/ }).first());
    await rec.box("where", page.getByText(/Where this came from/).first());
    await rec.hold(2.4);
    await rec.end();
    saveIds();
  }
  if (want("newcopy")) {
    await go(`/documents/${ids.energy}`);
    await rec.move([1500, 640], 0.01);
    await rec.start("newcopy");
    await rec.hold(0.6);
    await rec.to(B("More actions"), 0.9);
    await rec.click(0.5);
    rec.mark("menu");
    await rec.to(page.getByRole("menuitem", { name: "Add a newer copy or change" }), 0.6);
    await rec.click(0.5);
    rec.mark("dialog");
    await rec.to(page.getByText("Choose a file", { exact: true }), 0.7);
    const chooser = page.waitForEvent("filechooser");
    await rec.click(0.1);
    await (await chooser).setFiles(path.join(PDFS, "crs-data-centers-energy.pdf"));
    rec.mark("file");
    const newer = page.getByText("A newer copy", { exact: true });
    await newer.waitFor();
    await rec.hold(0.6);
    await rec.to(newer, 0.6);
    await rec.click(0.5);
    rec.mark("picked");
    await rec.box("fit", page.getByRole("radiogroup"));
    await rec.to(B("Add this copy"), 0.6);
    await rec.click(0.1);
    rec.mark("submit");
    await page.waitForURL(/tab=versions/, { timeout: 30000 });
    await sleep(600);
    rec.mark("versions");
    await rec.box("copies", page.getByRole("region", { name: "Copies and changes" }));
    await rec.until(() => allReady(ids.energy), 600, 0.4);
    await page.reload({ waitUntil: "networkidle" });
    await sleep(500);
    rec.mark("ready");
    await rec.box("copies", page.getByRole("region", { name: "Copies and changes" }));
    await rec.hold(2.0);
    await rec.end();
  }
  if (want("ask5")) {
    await go("/ask");
    await rec.move([1500, 700], 0.01);
    await rec.start("ask5");
    await rec.hold(0.4);
    ids.q5 = await ask("What share of U.S. electricity could data centers use by 2028?");
    await rec.box("notFound", page.getByText(/I couldn.t find this in your documents/).first().locator("xpath=.."));
    await rec.hold(2.6);
    await rec.end();
    saveIds();
  }
  if (want("copies")) {
    await go(`/documents/${ids.energy}?tab=versions`);
    await rec.move([1500, 700], 0.01);
    await rec.start("copies");
    await rec.box("copies", page.getByRole("region", { name: "Copies and changes" }).locator("ol"));
    await rec.hold(0.8);
    const items = page.getByRole("region", { name: "Copies and changes" }).locator("ol > li");
    await rec.box("newest", items.first());
    await rec.box("older", items.last());
    await rec.to(items.first(), 0.9, 260);
    await rec.hold(1.4);
    await rec.to(items.last(), 0.7, 260);
    await rec.hold(2.0);
    await rec.end();
  }

  // Beat 6: Your data, then delete the water report and read its receipt.
  if (want("data")) {
    await go("/data");
    await rec.move([1500, 700], 0.01);
    await rec.start("data");
    await rec.box("send", page.getByText("What I send to answer you", { exact: true }).locator("xpath=.."));
    await rec.hold(0.6);
    await rec.to(page.getByText("What I send to answer you", { exact: true }), 0.9, 140);
    await rec.hold(2.4);
    await rec.end();
  }
  if (want("delete")) {
    await go(`/documents/${ids.water}`);
    await rec.move([1500, 640], 0.01);
    await rec.start("delete");
    await rec.hold(0.5);
    await rec.to(B("More actions"), 0.9);
    await rec.click(0.5);
    rec.mark("menu");
    await rec.to(page.getByRole("menuitem", { name: /^Delete this/ }), 0.7);
    await rec.click(0.6);
    rec.mark("dialog");
    await rec.box("confirm", page.getByRole("dialog"));
    await rec.hold(1.0);
    await rec.to(page.getByRole("dialog").getByRole("button", { name: /^Delete this/ }), 0.7);
    await rec.click(0.1);
    rec.mark("deleting");
    const view = B("View receipt");
    await view.waitFor({ timeout: 30000 });
    await sleep(300);
    rec.mark("deleted");
    await rec.box("banner", page.getByText(/was deleted\./).first().locator("xpath=../.."));
    await rec.hold(1.2);
    await rec.to(view, 0.8);
    await rec.click(0.2);
    await page.getByText(/is gone\./).first().waitFor({ timeout: 30000 });
    await sleep(700);
    rec.mark("receipt");
    await rec.box("receipt", page.getByRole("dialog"));
    await rec.box("gone", page.getByText(/is gone\./).first());
    await rec.move([1240, 760], 1.0);
    await rec.hold(3.0);
    await rec.end();
  }
} catch (e) {
  console.error(e);
  await page.screenshot({ path: path.join(CACHE, "error.png") }).catch(() => {});
  if (rec.seg) await rec.end().catch(() => {});
  process.exitCode = 1;
} finally {
  saveIds();
  await browser.close();
}

for (const name of Object.keys(rec.takes)) assemble(name);
