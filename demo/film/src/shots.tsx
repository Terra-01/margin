// The film's shots, each a pure function of t (frames at 30, local to the shot), as film 4's were. script-v1.md's beat
// sheet is the brief. The look: Margin's cream ground for the open, the close and the end; each point on one of
// Margin's own tints, its numeral and heading at the top left, the app below it in a window that bleeds off the frame.
// No cards, tags, toasts or chat threads beyond what Margin itself draws.
// Every slow push is its own composited layer (will-change: transform), so the page moves as one picture: without it
// Chrome snaps each line of text to whole pixels while boxes move smoothly, and text visibly jumps 1 px inside its
// pills and cards (the gate 4 v1 vibration).
import React from "react";
import { AbsoluteFill, Easing, Img, staticFile } from "remotion";
import { BEAT, M, SANS, SERIF, drawer, easeOut, expoOut, inOut, linear, measure, mix, press, prog, rise, typed } from "./kit";
import {
  ASK, AnswerScreen, AppWindow, COST_1, COST_2, Composer, DocumentScreen, DocumentsScreen, HomeScreen, LEAD, NotFoundScreen, PendingScreen, Q1, Q2,
  QUOTE, ROW, Sheet, SHEET_HEAD, SHEET_W, VW, WIN, chipAt, sheetLayout, sweepAt, toFrame,
} from "./screens";
import { Cursor, Mark } from "./ui";

type T = { t: number };

// ── The point's heading: the numeral beside it, one word in Sentient italic, underlined as it lands ─────────────────
export const NUM_FONT = `300 84px ${SERIF}`;
export const NX = 90, NY = 40;
export const Head: React.FC<{ t: number; at: number; before: string; em: string; x: number; y: number; size?: number }> = ({ t, at, before, em, x, y, size = 64 }) => {
  const p = rise(t, at);
  const u = prog(t, at + 10, at + 22, inOut);
  return (
    <div style={{ position: "absolute", left: x, top: y, overflow: "hidden", paddingBottom: 14, paddingRight: size * 0.3 }}>
      <div style={{ transform: `translateY(${(1 - p) * 110}%)`, font: `600 ${size}px ${SANS}`, color: M.ink, letterSpacing: -size * 0.03, whiteSpace: "nowrap" }}>
        {before}
        <span style={{ position: "relative", font: `italic 300 ${size * 1.1}px ${SERIF}`, letterSpacing: -1 }}>
          {em}<span style={{ position: "absolute", left: 0, bottom: 2, height: size / 15, borderRadius: 3, background: M.ink, width: `${u * 100}%` }} />
        </span>
      </div>
    </div>
  );
};

/** A point on its colour: numeral and heading, then the app (its children) rising in, a slow push under the hold. */
export const Chapter: React.FC<T & { ground: string; num: string; head: [string, string]; origin?: string; push?: number; children: React.ReactNode; over?: React.ReactNode }> = ({
  t, ground, num, head, origin = "960px 560px", push = 0.07, children, over }) => {
  const hx = NX + measure(num, NUM_FONT, -2) + 30;
  return (
    <AbsoluteFill style={{ background: ground }}>
      <div style={{ position: "absolute", left: NX, top: NY, font: NUM_FONT, color: M.ink, letterSpacing: -2, lineHeight: 1.2, opacity: t >= 0 ? 1 : 0 }}>{num}</div>
      <Head t={t} at={-2} before={head[0]} em={head[1]} x={hx} y={NY + 6} />
      {t >= 0 && (
        <AbsoluteFill style={{ opacity: prog(t, 0, 6), transform: `translateY(${(1 - prog(t, 0, 12, expoOut)) * 60}px) scale(${1 + push * Math.min(1, Math.max(0, t) / 210)})`, transformOrigin: origin, willChange: "transform" }}>
          {children}
        </AbsoluteFill>
      )}
      {over}
    </AbsoluteFill>
  );
};

/** The cursor gliding in from (dx, dy) away to its target, by t from a to b. */
const glide = (t: number, a: number, b: number, [x, y]: [number, number], dx = 360, dy = 220): [number, number] => {
  const g = prog(t, a, b, expoOut);
  return [x + (1 - g) * dx, y + (1 - g) * dy];
};

/** Beat n (112 BPM) in t. */
const B = (n: number) => n * BEAT;
/** How far through each curve it is 99.5% home (measured): a move of `d` t is started this much before its beat. */
const HOME = { expoOut: 0.688, inOut: 0.905, drawer: 0.793, easeOut: 0.7, cubic: 0.9 };
/** The start of a move of `d` t on curve `k` that lands (99.5% home) on beat `n`. */
const lands = (n: number, d: number, k: keyof typeof HOME = "expoOut") => B(n) - HOME[k] * d;
const cubic = Easing.bezier(0.65, 0, 0.35, 1);

// ── 0 · "Three government reports on AI and water. A hundred and ten pages." ─────────────────────────────────────────
const COVERS = [
  { src: "pdf/water-p1.png", pages: 42, x: 380, rot: -6, beat: 1 },
  { src: "pdf/energy-p1.png", pages: 20, x: 620, rot: 0, beat: 2 },
  { src: "pdf/doe-p1.png", pages: 48, x: 860, rot: 6, beat: 3 },
];
const CW = 320, CH = CW * (1210 / 935);
export const Open: React.FC<T> = ({ t }) => {
  // beats (v3, 12 beats, fitted to the read): the reports land on 1, 2 and 3; the pages count up from 6.5, as "A hundred"
  // is said, and land on 110 on 9 with "pages" (floor, so 110 shows on that very frame); "Margin" lands on 10.5, as the
  // line ends; the covers drift the whole time
  const n = Math.floor(110 * prog(t, B(6.5), B(9), (x) => 1 - Math.pow(1 - x, 2.2)));
  const count = rise(t, lands(6.5, 12), 12);
  const name = rise(t, lands(10.5, 14));
  const NAME = 136;
  const nx = 1120, ny = 414;
  return (
    <AbsoluteFill style={{ background: M.bg, transform: `scale(${1 + 0.05 * prog(t, 0, B(12) + 12, linear)})`, transformOrigin: "960px 540px", willChange: "transform" }}>
      {[0, 2, 1].map((i) => {
        const c = COVERS[i];
        const p = prog(t, lands(c.beat, 16), lands(c.beat, 16) + 16, expoOut);
        const drift = Math.sin((t + i * 40) / 30) * 9;
        return (
          <div key={c.src} style={{ position: "absolute", left: c.x - CW / 2, top: 482 - CH / 2 + (i === 1 ? -14 : 10) + (1 - p) * 760 + drift, width: CW, height: CH,
            transform: `rotate(${c.rot * p + 1.1 * Math.sin((t + i * 25) / 34)}deg)`, borderRadius: 4, overflow: "hidden", background: "#fff",
            boxShadow: `0 0 0 1px ${M.hair}, ${M.shMd}` }}>
            <Img src={staticFile(c.src)} style={{ width: CW, height: CH, display: "block" }} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 620 - 300, width: 600, top: 764, textAlign: "center", font: `500 52px ${SANS}`, color: M.ink, letterSpacing: -1.2,
        opacity: count, transform: `translateY(${(1 - count) * 20}px)` }}>
        {/* the figure right-aligned in the width "110" takes, so the line never shifts as it counts */}
        <span style={{ display: "inline-block", width: measure("110", `500 52px ${SANS}`, -1.2) + 2, textAlign: "right" }}>{n}</span>{" "}
        <span style={{ font: `400 52px ${SANS}`, color: M.inkSoft }}>pages</span>
      </div>
      <div style={{ position: "absolute", left: nx, top: ny, overflow: "hidden", paddingBottom: 30, paddingRight: 30, display: "flex", alignItems: "center", gap: 34 }}>
        <div style={{ transform: `translateY(${(1 - name) * 120}%)`, display: "flex", alignItems: "center", gap: 34 }}>
          <Mark size={104} />
          <span style={{ font: `500 ${NAME}px ${SERIF}`, letterSpacing: "-0.02em", color: M.ink, lineHeight: 1.1 }}>Margin</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ── 1 · "It reads every page, and writes you the short version." ────────────────────────────────────────────────────
export const Point01: React.FC<T & { ground: string }> = ({ t, ground }) => {
  // beats: the rows tick ready on 1, 1.5 and 2; the press on 2.5; the page in on 3, where the lead starts typing;
  // its "Page 8" on 5; "In short" on 6.5
  const rows = [0, 1, 2].map((i) => ({ in: rise(t, i * 3, 12), done: prog(t, lands(1 + i / 2, 8, "inOut"), lands(1 + i / 2, 8, "inOut") + 8, inOut) }));
  const row0: [number, number] = toFrame(260, ROW.top + ROW.h / 2);
  const [cx, cy] = glide(t, B(1.4), B(2.2), row0);
  const down = press(t, B(2.5) - 3);
  const out = prog(t, B(2.5) + 2, B(2.5) + 9, inOut);
  const pageIn = prog(t, lands(3, 8), lands(3, 8) + 8, expoOut);
  const lead = Math.max(0, Math.floor((t - B(3)) * 4));
  return (
    <Chapter t={t} ground={ground} num="01" head={["Reads it ", "for you"]} origin="700px 500px"
      over={t > B(1.4) - 2 && t < B(3) && <Cursor x={cx} y={cy} press={down} opacity={prog(t, B(1.4) - 2, B(1.4) + 2) * (1 - prog(t, B(2.5) + 6, B(2.5) + 10))} />}>
      <AppWindow nav="documents">
        {out < 1 && <div style={{ opacity: 1 - out, transform: `translateY(${-out * 20}px)` }}><DocumentsScreen t={t} rows={rows} pressed={down} /></div>}
        {pageIn > 0 && (
          <div style={{ opacity: pageIn, transform: `translateY(${(1 - pageIn) * 24}px)` }}>
            <DocumentScreen lead={Math.min(LEAD.length, lead)} chip={rise(t, lands(5, 10), 10)} rest={rise(t, lands(6.5, 14), 14)} />
          </div>
        )}
      </AppWindow>
    </Chapter>
  );
};

// ── 2 · "Ask in your own words. The answer comes from the reports, nothing else." ───────────────────────────────────
export const Point02: React.FC<T & { ground: string }> = ({ t, ground }) => {
  // beats: the question typed by 2; the press on 2.5; the three steps tick on 3.5, 4 and 4.5; the answer's lead on 5,
  // its point on 5.5, its "Page 7" chip on 6, where it came from on 7; then it holds, so it can be read
  const q = typed(Q1, t, B(2) - Q1.length / 1.35, 1.35);
  const ask: [number, number] = toFrame(ASK.x + 4, ASK.y + 46);
  const [cx, cy] = glide(t, B(1.3), B(2.2), ask, 300, 260);
  const down = press(t, B(2.5) - 3);
  const homeOut = prog(t, B(2.5) + 3, B(2.5) + 10, inOut);
  const pend = prog(t, B(2.5) + 4, B(2.5) + 14, expoOut) * (1 - prog(t, B(4.5) + 3, B(4.5) + 8, inOut));
  const step = [3.5, 4, 4.5].reduce((s, b) => s + prog(t, lands(b, 6, "inOut"), lands(b, 6, "inOut") + 6, inOut), 0);
  const leadAt = B(5) - 0.62 * 13.5; // its one line rises (expoOut over 13.5 t) home on beat 5
  const ans = t >= leadAt;
  return (
    <Chapter t={t} ground={ground} num="02" head={["Ask in ", "plain words"]} origin="900px 520px"
      over={t > B(1.3) - 2 && t < B(3) && <Cursor x={cx} y={cy} press={down} opacity={prog(t, B(1.3) - 2, B(1.3) + 2) * (1 - prog(t, B(2.5) + 4, B(2.5) + 8))} />}>
      <AppWindow nav="home">
        {homeOut < 1 && (
          <div style={{ opacity: 1 - homeOut, transform: `translateY(${40 - homeOut * 30}px)` }}>
            <HomeScreen q={q} full={Q1} caret={t < B(2.5) && (q.length < Q1.length || Math.floor(t / BEAT) % 2 === 0)} focus={t >= 0} press={down} cost={COST_1} />
          </div>
        )}
        {pend > 0 && <div style={{ opacity: pend, transform: `translateY(${(1 - pend) * 30}px)` }}><PendingScreen q={Q1} step={step} t={t} /></div>}
        {ans && <AnswerScreen lead={prog(t, leadAt, leadAt + 18, linear)} claim={rise(t, lands(5.5, 14))} chip={rise(t, lands(6, 10), 10)} rest={rise(t, lands(7, 14))} />}
      </AppWindow>
    </Chapter>
  );
};

// ── 3 · "Every answer shows the page, with the exact words marked." ─────────────────────────────────────────────────
export const Point03: React.FC<T & { ground: string }> = ({ t, ground }) => {
  // Beats (local t): 0 the content lands, 16.1 the press, 32.1 the panel in, 64.3 the page in place, 96.4 the
  // highlight reaches "17 billion", 112.5 it ends, 192.9 point 04's flood.
  const B = (n: number) => n * BEAT;
  const chip = chipAt();
  const [cx, cy] = glide(t, 1, 12, toFrame(chip.x, chip.y), 340, 240);
  const down = press(t, B(1) - 3);
  // the panel on Margin's drawer curve: 14 t, started so it is 99.5% in (5 px from home) on beat 2
  const sheetAt = B(2) - 0.793 * 14;
  const veil = prog(t, sheetAt, sheetAt + 10, easeOut);
  const x = prog(t, sheetAt, sheetAt + 14, drawer);
  const L = sheetLayout();
  const scroll = (L.t0 - 92) * prog(t, B(2) + 4, B(4) + 2.5, cubic) // a softer in-out than inOut, so the text never streaks;
  // the sweep runs at one speed (a highlighter's), reaching the end of "17 billion" on beat 6 and the quote's end on 7
  const at = QUOTE.indexOf("17 billion");
  const f17 = sweepAt(at + "17 billion".length);
  const end = B(7), land = B(6);
  const start = (land - f17 * end) / (1 - f17);
  const mark = prog(t, start, end, linear);
  // the push lands on "17 billion": its place on the page, in the frame
  const line = L.target.findIndex((l, i) => at >= l.start && (i === L.target.length - 1 || at < L.target[i + 1].start));
  const lx = measure(L.target[line].text.slice(0, at - L.target[line].start), `400 16px ${SANS}`);
  const [ox, oy] = toFrame(VW - SHEET_W + 16 + 29 + lx + 40, SHEET_HEAD + L.t0 + line * 27.2 - (L.t0 - 92));
  const push = 1 + 0.05 * prog(t, land, B(12) + 30, inOut); // still moving as point 04 floods over it
  return (
    <Chapter t={t} ground={ground} num="03" head={["See the ", "page"]} push={0.035} origin={`${ox}px ${oy}px`}
      over={t > -1 && t < 30 && <Cursor x={cx} y={cy} press={down} opacity={prog(t, 0, 4) * (1 - prog(t, B(1) + 6, B(1) + 10))} />}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: `${ox}px ${oy}px`, willChange: "transform" }}>
        <AppWindow nav="home" blur={2 * veil} over={veil > 0 && <>
          <div style={{ position: "absolute", inset: 0, background: M.overlay, opacity: veil }} />
          <Sheet x={x} scroll={scroll} mark={mark} />
        </>}>
          <AnswerScreen lead={1} claim={1} chip={1} rest={1} press={down} />
        </AppWindow>
      </div>
    </Chapter>
  );
};

// ── 4 · "And when the reports don't say, it tells you, instead of guessing." ────────────────────────────────────────
export const Point04: React.FC<T & { ground: string }> = ({ t, ground }) => {
  // beats: the question typed by 2; the press on 2.5; "I couldn't find this" home on 3.5; the camera moves down from 4
  // to 5.5; "What I searched" on 5, its three reports on 5.5, 6 and 6.5
  const q = typed(Q2, t, B(2) - Q2.length / 1.7, 1.7);
  const [cx, cy] = glide(t, B(1.3), B(2.2), toFrame(ASK.x + 4, ASK.y + 46), 300, 260);
  const down = press(t, B(2.5) - 3);
  const homeOut = prog(t, B(2.5) + 3, B(2.5) + 10, inOut);
  const ans = prog(t, B(2.5) + 5, B(2.5) + 15, expoOut);
  const scroll = mix(60, 380, prog(t, B(4), B(4) + (B(5.5) - B(4)) / 0.9, cubic));
  return (
    <Chapter t={t} ground={ground} num="04" head={["Never ", "guesses"]} origin="800px 700px"
      over={t > B(1.3) - 2 && t < B(3) && <Cursor x={cx} y={cy} press={down} opacity={prog(t, B(1.3) - 2, B(1.3) + 2) * (1 - prog(t, B(2.5) + 4, B(2.5) + 8))} />}>
      <AppWindow nav="home" scroll={ans > 0 ? scroll : 0}>
        {homeOut < 1 && (
          <div style={{ opacity: 1 - homeOut, transform: `translateY(${40 - homeOut * 30}px)` }}>
            <HomeScreen q={q} full={Q2} caret={t < B(2.5)} focus press={down} cost={COST_2} />
          </div>
        )}
        {ans > 0 && (
          <div style={{ opacity: ans, transform: `translateY(${(1 - ans) * 30}px)` }}>
            <NotFoundScreen head={rise(t, lands(3.5, 14))} list={rise(t, lands(5, 14))} rows={[5.5, 6, 6.5].map((b) => rise(t, lands(b, 12), 12))} />
          </div>
        )}
      </AppWindow>
    </Chapter>
  );
};

// ── 5 · "That's four. What will you ask first?" Home's box, empty, its caret blinking ────────────────────────────────
export const Close: React.FC<T> = ({ t }) => {
  const push = 1 + 0.04 * prog(t, 0, B(8), linear); // v3: the close is 8 beats
  const caret = Math.floor(t / BEAT) % 2 === 0; // blinks on the beat
  return (
    <AbsoluteFill style={{ background: M.bg }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "960px 540px", willChange: "transform", alignItems: "center", justifyContent: "center" }}>
        <div style={{ transform: "scale(2.1)", display: "flex", flexDirection: "column", alignItems: "center", marginTop: -20 }}>
          <div style={{ font: `300 38px/1.15 ${SERIF}`, letterSpacing: "-0.04em", color: M.ink, opacity: rise(t, lands(1, 14)), transform: `translateY(${(1 - rise(t, lands(1, 14))) * 10}px)` }}>Good afternoon</div>
          <div style={{ marginTop: 24, opacity: rise(t, lands(1.5, 14)), transform: `translateY(${(1 - rise(t, lands(1.5, 14))) * 14}px)` }}>
            <Composer q="" caret={caret} focus cost="This uses 1 of your 50 questions today. 47 left." width={640} />
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ── 6 · the end card: Margin. Ask your paperwork anything. (layout.tsx's own description) ───────────────────────────
export const End: React.FC<T> = ({ t }) => {
  const letters = "Margin".split("");
  // beats: the name's last letter home on 1.5; the line on 2.5; a slow push to the end, so the card is never still
  const settle = prog(t, 0, 30, expoOut);
  const line = prog(t, lands(2.5, 12, "easeOut"), lands(2.5, 12, "easeOut") + 12, easeOut);
  const push = 1 + 0.05 * prog(t, 0, B(6) + 4, linear);
  return (
    <AbsoluteFill style={{ background: M.bg, alignItems: "center", justifyContent: "center", flexDirection: "column", transform: `scale(${push})`, willChange: "transform" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 40, transform: `translateY(${-20 * settle}px)` }}>
        <div style={{ opacity: prog(t, 0, 8), transform: `scale(${mix(0.8, 1, prog(t, 0, 16, expoOut))})` }}><Mark size={128} /></div>
        <div style={{ display: "flex", font: `500 170px ${SERIF}`, letterSpacing: "-0.02em", color: M.ink, lineHeight: 1.1 }}>
          {letters.map((ch, i) => {
            const p = prog(t, lands(1.5, 14) - (5 - i) * 2, lands(1.5, 14) - (5 - i) * 2 + 14, expoOut);
            return <span key={i} style={{ display: "inline-block", opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 60}px)` }}>{ch}</span>;
          })}
        </div>
      </div>
      <div style={{ marginTop: 34, font: `300 54px ${SERIF}`, letterSpacing: "-0.02em", color: M.inkSoft, opacity: line, transform: `translateY(${(1 - line) * 14}px)` }}>
        Ask your paperwork anything.
      </div>
    </AbsoluteFill>
  );
};

export { WIN };
