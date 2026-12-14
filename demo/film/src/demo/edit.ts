// The edit, timed to narration take 1 (src/demo/voice-cues.json, from sound/demo_sound.py): the recordings cut so each
// beat lands on the line that describes it, the camera on each clip (take time, boxes measured by record.mjs) and the
// labels. Waits are cut down here, not on camera: a pending answer keeps half a second of its named steps.
import cues from "./voice-cues.json";
import { TAKES, clickAt, mk, type Clip } from "./rec";

/** Where a line of the narration starts speaking in the film, found by its first words. */
export const says = (start: string) => {
  const l = cues.lines.find((x) => x.text.startsWith(start));
  if (!l) throw new Error(`no line "${start}"`);
  return l.speaks[0];
};
const LAST = cues.lines[cues.lines.length - 1].speaks[1];

export const BEATS = {
  open: 0,
  walk: says("Let me show you"), // the landing page, then the reports added ("I add them")
  summary: 29.6, // the summary card, pushed onto by "a short summary"
  ask: says("Now I ask"),
  notFound: says("If the reports"),
  newer: says("Documents get updated"),
  privacy: says("Your documents stay private"),
  decision: says("The choice I care about") - 0.1,
  end: LAST + 0.1,
};
export const TOTAL = BEATS.end + 4.5; // the end card is the tail after the last line

/** A clip from `from` to `to` of a take, laid from `at`, lasting `len` seconds (so its rate is (to - from) / len). */
const C = (take: string, from: number, to: number, at: number, len: number, cam?: Clip["cam"], cursor = true): Clip & { fill?: number } =>
  len < 0 ? { take, from, to, at, rate: 1, cam, cursor, fill: -len } : { take, from, to, at, rate: (to - from) / len, cam, cursor };
/** As a clip's length: last until `s` on the timeline, wherever the clips before it end. */
const until = (s: number) => -s;
const FULL = (t: number) => ({ t, scale: 1 });
const COMPOSER: [number, number] = [1088, 300];
const DIALOG: [number, number] = [960, 540];

const m = mk;
const end = (take: string) => TAKES[take].duration;
const typed0 = (take: string) => TAKES[take].typing[0][0];
let at = 0;
const next = (c: Clip) => { at = c.at + (c.to - c.from) / (c.rate ?? 1); return c; };

export const CLIPS: Clip[] = [];
/** Lays clips end to end from `at`, in order (each C() is built before add() runs, so add() places them). */
const add = (...cs: (Clip & { fill?: number })[]) => cs.forEach((c) => {
  c.at = at;
  if (c.fill !== undefined) c.rate = (c.to - c.from) / (c.fill - at);
  CLIPS.push(next(c));
});

// ── 1 · the landing page (as it runs locally), then the reports added on "I add them", reading to ready ──
at = BEATS.walk;
{
  const go = clickAt("welcome", 0), docs = m("landing", "docs"), name = m("landing", "name"), submit = clickAt("landing", -1), page = m("landing", "docPage");
  add(
    C("welcome", 0.3, Math.min(go + 0.3, end("welcome") - 0.02), at, 2.5, [FULL(0.3), { t: go, at: [960, 330], scale: 1.12 }]),
    C("landing", docs, name + 0.25, at, 3.3, [FULL(docs), FULL(m("landing", "dialog") - 0.3), { t: m("landing", "dialog") + 0.4, at: DIALOG, scale: 1.4 }]),
    C("landing", typed0("landing") - 0.1, submit - 0.05, at, until(says("I add them")), [{ t: 0, at: DIALOG, scale: 1.4 }]),
    C("landing", submit - 0.05, page + 0.75, at, 0.8, [{ t: 0, at: DIALOG, scale: 1.4 }, { t: page - 0.1, at: DIALOG, scale: 1.4 }, FULL(page + 0.6)]),
  );
  for (const k of ["add2", "add3"]) {
    const p = m(k, "docPage");
    add(C(k, clickAt(k, -1) - 0.5, p + 0.4, at, 0.95, [{ t: 0, at: DIALOG, scale: 1.4 }, { t: p - 0.1, at: DIALOG, scale: 1.4 }, FULL(p + 0.4)]));
  }
  const done = m("list", "allReady") - 2.5; // the moment the last "Reading it…" went
  add(
    C("list", 0.3, 1.6, at, 1.3, [FULL(0.3), { t: 1.6, at: "rows", scale: 1.2, dy: 40 }], false),
    C("list", done - 1.0, done + 1.2, at, until(BEATS.summary), [{ t: 0, at: "rows", scale: 1.28, dy: 40 }], false),
  );
}
// ── 2 · the summary card on "a short summary", its questions on "a few questions worth asking" ──
{
  const sc = m("summary", "scroll"), bottom = m("summary", "bottom");
  add(
    C("summary", 0, 2.2, at, 2.2, [FULL(0), FULL(0.3), { t: 1.5, at: [928, 330], scale: 1.5 }]),
    C("summary", sc - 0.1, bottom + 0.3, at, 1.6, [{ t: sc - 0.1, at: [928, 330], scale: 1.5 }, { t: bottom, at: [928, 800], scale: 1.3 }]),
    C("summary", bottom + 0.3, end("summary") - 0.02, at, until(BEATS.ask), [{ t: 0, at: [928, 800], scale: 1.3 }, { t: end("summary"), at: [928, 800], scale: 1.34 }]),
  );
}
// ── 3 · "how much water" typed; the answer and its page; "the exact sentence is highlighted"; "tables too" ──
{
  const k = "ask1", asked = m(k, "asked"), chip = clickAt(k, -1), marked = m(k, "marked");
  add(
    C(k, 0, typed0(k), at, until(says("How much water")), [FULL(0), FULL(typed0(k) - 0.9), { t: typed0(k), at: COMPOSER, scale: 1.4 }]),
    C(k, typed0(k), asked + 0.1, at, 2.9, [{ t: 0, at: COMPOSER, scale: 1.4 }]),
    C(k, asked + 0.2, asked + 0.9, at, until(says("The answer shows")), [{ t: 0, at: [928, 260], scale: 1.4 }]),
    C(k, m(k, "answer") - 0.1, chip + 0.05, at, until(says("Open it")), [{ t: 0, at: "leadCard", scale: 1.5 }]),
    C(k, chip + 0.05, marked + 0.1, at, 1.9, [FULL(m(k, "sheet") + 0.2), FULL(marked - 0.7), { t: marked + 0.1, at: "mark", scale: 1.7 }]),
    C(k, marked + 0.1, Math.min(marked + 2.6, end(k) - 0.02), at, until(says("It works with tables")), [{ t: 0, at: "mark", scale: 1.7 }, { t: 40, at: "mark", scale: 1.76 }]),
  );
  const j = "ask2", a2 = m(j, "answer"), m2 = m(j, "marked");
  add(
    C(j, a2 - 0.1, a2 + 0.6, at, 0.6, [{ t: 0, at: "leadCard", scale: 1.45 }]),
    C(j, m(j, "sheet") - 0.25, m2 + 0.8, at, until(BEATS.notFound), [FULL(m(j, "sheet")), FULL(m2 - 0.6), { t: m2 + 0.1, at: "mark", scale: 1.7 }]),
  );
}
// ── 4 · a question the reports can't answer: "Margin says so, instead of guessing" ──
{
  const k = "ask3", a = m(k, "answer");
  add(
    C(k, typed0(k) + 1.0, m(k, "asked") + 0.1, at, 2.2, [{ t: 0, at: COMPOSER, scale: 1.4 }]),
    C(k, a - 0.15, Math.min(m(k, "scroll") + 2.0, end(k) - 0.05), at, until(BEATS.newer), [{ t: 0, at: "notFound", scale: 1.5 }, { t: m(k, "scroll"), at: "notFound", scale: 1.5 }, { t: m(k, "scroll") + 1.8, at: "searched", scale: 1.35 }]),
  );
}
// ── 5 · the old copy's 12% on "up to 12%"; the newer copy goes in; the copies; "neither does Margin" ──
{
  const k = "ask4", n = (x: string) => m("newcopy", x);
  add(
    C(k, typed0(k) - 0.3, m(k, "asked") + 0.05, at, until(says("The older edition") + 1.4), [{ t: 0, at: COMPOSER, scale: 1.4 }]),
    C(k, m(k, "asked") + 0.2, m(k, "asked") + 0.8, at, until(says("The older edition") + 1.95), [{ t: 0, at: [928, 260], scale: 1.4 }]),
    C(k, m(k, "answer") - 0.1, end(k) - 0.02, at, until(says("Once I upload")), [{ t: 0, at: "leadCard", scale: 1.6 }, { t: 40, at: "leadCard", scale: 1.7 }]),
    C("newcopy", n("menu") - 0.7, clickAt("newcopy", -1) + 0.2, at, 3.0, [{ t: 0, at: [1100, 200], scale: 1.45 }, { t: n("dialog") - 0.2, at: DIALOG, scale: 1.3 },
      { t: n("file") + 0.9, at: "fit", scale: 1.55 }]),
    C("newcopy", n("ready") + 0.07, end("newcopy") - 0.04, at, until(says("And since it doesn")), [{ t: 0, at: "copies", scale: 1.5 }, { t: 40, at: "copies", scale: 1.58 }], false),
  );
  const j = "ask5", a = m(j, "answer");
  add(
    C(j, m(j, "asked") - 0.9, m(j, "asked") + 0.1, at, 0.8, [{ t: 0, at: COMPOSER, scale: 1.4 }]),
    C(j, a - 0.15, end(j) - 0.05, at, until(BEATS.privacy), [{ t: 0, at: "notFound", scale: 1.5 }, { t: 40, at: "notFound", scale: 1.6 }]),
  );
}
// ── 6 · private; delete, "really gone", and the receipt on "you get a receipt" ──
{
  const d = (x: string) => m("delete", x);
  add(
    C("data", 0, end("data") - 0.02, at, until(says("When you delete") - 0.35), [FULL(0), { t: 1.6, at: "send", scale: 1.45 }]),
    C("delete", 1.0, d("receipt"), at, until(says("And you get a receipt") + 0.6), [FULL(1.0), { t: d("menu") - 0.5, at: [1100, 200], scale: 1.4 }, { t: d("dialog") + 0.1, at: "confirm", scale: 1.55 },
      { t: d("deleting"), at: "confirm", scale: 1.55 }, { t: d("deleted") + 0.2, at: [1088, 160], scale: 1.45 }, { t: d("receipt") - 0.6, at: [1088, 160], scale: 1.45 }, FULL(d("receipt"))]),
    C("delete", d("receipt"), end("delete") - 0.1, at, until(BEATS.decision), [FULL(d("receipt")), { t: d("receipt") + 0.6, at: "receipt", scale: 1.5 }]),
  );
}

/** Labels naming the need, each over the start of its beat (where the frame's lower left is the app's quiet corner). */
export const LABELS = [
  { at: BEATS.walk + 2.7, len: 4.4, text: "Add your documents" },
  { at: BEATS.summary + 0.3, len: 4.2, text: "A short summary first" },
  { at: BEATS.ask + 0.3, len: 4.6, text: "See where every answer came from" },
  { at: says("It works with tables"), len: 2.0, text: "Tables, too" },
  { at: BEATS.notFound + 0.2, len: 4.0, text: "Never guesses" },
  { at: says("Once I upload") + 0.1, len: 4.2, text: "Newer versions win" },
  { at: BEATS.privacy + 0.2, len: 4.6, text: "Private, and delete means gone" },
];
