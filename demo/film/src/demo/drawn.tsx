// The demo's redrawn beats, in Margin's look: the open (beat 0), the decision (beat 7) and the end card (beat 8).
// Each is a pure function of s, seconds from its own start. Everything that moves for long sits on its own layer
// (will-change: transform), so text moves as one picture and never shimmers (the earlier film's fix).
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { M, SANS, SERIF, expoOut, inOut, linear, mix, prog } from "../kit";
import { Icon, Mark, Tick, type IconName } from "../ui";

const BAD = "oklch(0.548 0.183 14.1)"; // --c-bad-ink
const BAD_WASH = "oklch(0.955 0.02 2.3)";
const GOOD = "oklch(0.5 0.142 148.7)"; // --c-good-ink
const MONO = "ui-monospace, Menlo, monospace";
const rise = (s: number, at: number, d = 0.5) => prog(s, at, at + d, expoOut);

// ── Beat 0: papers, one line marked, then Margin ────────────────────────────────────────────────────────────────
const PW = 935, PH = 1210; // the page images
/** The 17 billion gallons sentence on page 7 of the water report, in the image's pixels (from public/pdf/water-p7.png). */
const P7_LINES = [[461, 462, 754, 480], [135, 482, 793, 501], [135, 501, 190, 520]];
const COVERS = [
  { src: "pdf/energy-p1.png", x: 520, y: 520, rot: -7, at: 1.6 },
  { src: "pdf/doe-p1.png", x: 960, y: 500, rot: 5, at: 3.2 },
  { src: "pdf/water-p1.png", x: 1400, y: 530, rot: -3, at: 4.3 },
];
export const DemoOpen: React.FC<{ s: number }> = ({ s }) => {
  const cw = 400, ch = (cw * PH) / PW;
  const front = prog(s, 6.0, 6.8, expoOut); // page 7 comes forward, on "Finding one answer"
  const mark = prog(s, 7.0, 8.4, inOut); // its line is marked, left to right
  const aside = prog(s, 10.2, 11.1, inOut); // the papers step left for the name, on "With Margin"
  const name = rise(s, 10.5, 0.7);
  const line = rise(s, 12.9, 0.7); // on "just ask"
  const pw = 600, ph = (pw * PH) / PW, k = pw / PW;
  // the marked length runs across the three line pieces in reading order
  const lens = P7_LINES.map(([x0, , x1]) => x1 - x0);
  let left = mark * lens.reduce((a, b) => a + b, 0);
  return (
    <AbsoluteFill style={{ background: M.bg, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translateX(${-330 * aside}px) scale(${1 + 0.04 * prog(s, 0, 14.4, linear)})`, transformOrigin: "960px 540px", willChange: "transform" }}>
        {COVERS.map((c, i) => {
          const p = rise(s, c.at, 0.8);
          const back = front * (i === 1 ? 0.9 : 1);
          return (
            <div key={c.src} style={{ position: "absolute", left: c.x - cw / 2 + (c.x - 960) * 0.25 * back, top: c.y - ch / 2 + (1 - p) * 700 + back * 30, width: cw, height: ch,
              transform: `rotate(${c.rot * p}deg) scale(${1 - 0.08 * back})`, opacity: mix(1, 0.55, back) * (i === 2 ? 1 - aside : 1 - 0.4 * aside), borderRadius: 4, overflow: "hidden", background: "#fff",
              boxShadow: `0 0 0 1px ${M.hair}, ${M.shMd}` }}>
              <Img src={staticFile(c.src)} style={{ width: cw, height: ch, display: "block" }} />
            </div>
          );
        })}
        {s >= 6.0 && (
          <div style={{ position: "absolute", left: 960 - pw / 2, top: 540 - ph * 0.42 + (1 - front) * 900, width: pw, height: ph, transform: `rotate(${(1 - front) * 4}deg)`,
            borderRadius: 4, overflow: "hidden", background: "#fff", boxShadow: `0 0 0 1px ${M.hair}, ${M.shLg}` }}>
            <Img src={staticFile("pdf/water-p7.png")} style={{ width: pw, height: ph, display: "block" }} />
            {P7_LINES.map(([x0, y0, x1, y1], i) => {
              const w = Math.max(0, Math.min(x1 - x0, left));
              left -= x1 - x0;
              return <div key={i} style={{ position: "absolute", left: x0 * k, top: y0 * k, width: w * k, height: (y1 - y0) * k, background: M.highlight, mixBlendMode: "multiply" }} />;
            })}
          </div>
        )}
      </AbsoluteFill>
      {s >= 10.5 && (
        <div style={{ position: "absolute", left: 1170, top: 400, width: 700 }}>
          <div style={{ overflow: "hidden", paddingBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 30, transform: `translateY(${(1 - name) * 120}%)` }}>
              <Mark size={92} />
              <span style={{ font: `500 124px ${SERIF}`, letterSpacing: "-0.02em", color: M.ink, lineHeight: 1.1 }}>Margin</span>
            </div>
          </div>
          <div style={{ marginTop: 14, font: `300 50px ${SERIF}`, letterSpacing: "-0.02em", color: M.inkSoft, opacity: line, transform: `translateY(${(1 - line) * 16}px)` }}>
            Ask in plain words.
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ── Beat 7: only quotes it can prove ───────────────────────────────────────────────────────────────────────
const tokens = (s: string) => s.split(/\s+/).filter(Boolean);
const norm = (w: string) => w.toLowerCase().replace(/[“”"'‘’.,()]/g, "");
/** The real check, word by word for the picture: the longest run of the quote's words found in order in the page. */
function matchRun(quote: string[], page: string[]) {
  let best = { start: -1, n: 0 };
  for (let i = 0; i < page.length; i++) {
    let n = 0;
    while (n < quote.length && i + n < page.length && norm(page[i + n]) === norm(quote[n])) n++;
    if (n > best.n) best = { start: i, n };
  }
  return best;
}

type Check = { claim: string; quote: string; page: number; pageText: string };
// A draft for the walkthrough's first question. Quote 1 is the report's own words (page 7); quote 2 is a paraphrase of
// page 5 ("a 100 megawatt (MW) U.S. data center may directly consume roughly the same amount of water per day as 2,600
// households"), close but not word for word, so the check drops it.
const CHECKS: Check[] = [
  { claim: "About 17 billion gallons directly in 2023.", quote: "U.S. data centers directly used approximately 17 billion gallons of water", page: 7,
    pageText: "Overall, water use by data centers is increasing. One study estimates that in 2023, U.S. data centers directly used approximately 17 billion gallons of water, compared with 5.6 billion gallons in 2014." },
  { claim: "One big data center, as much as 2,600 homes.", quote: "a 100 MW data center uses as much water as 2,600 households", page: 5,
    pageText: "For example, the International Energy Agency estimates that a 100 megawatt (MW) U.S. data center may directly consume roughly the same amount of water per day as 2,600 households." },
];
const Q = "How much water do US data centers use?";

/** Words in a run, lit yellow up to `lit` (a count), the failing word marked. A lit run reads as one mark: the space
 *  between two lit words is lit too. `open`/`close` wrap the run in quote marks of the same face. */
const Words: React.FC<{ words: string[]; from: number; lit: number; bad?: number; font: string; color: string; open?: string; close?: string }> = ({ words, from, lit, bad = -1, font, color, open = "", close = "" }) => {
  const on = (i: number) => i >= from && i < from + lit;
  return (
    <span style={{ font, color }}>
      {open}
      {words.map((w, i) => {
        const isBad = i === bad;
        const joined = on(i) && on(i + 1);
        return (
          <React.Fragment key={i}>
            <span style={{ background: isBad ? BAD_WASH : on(i) ? M.highlight : "transparent", boxShadow: isBad ? `inset 0 -3px 0 ${BAD}` : "none", color: isBad ? BAD : color,
              borderRadius: joined ? (on(i - 1) ? 0 : "3px 0 0 3px") : on(i - 1) ? "0 3px 3px 0" : 3, padding: "1px 0" }}>{w}{joined ? " " : ""}</span>{!joined && i < words.length - 1 ? " " : ""}
          </React.Fragment>
        );
      })}
      {close}
    </span>
  );
};

const Card: React.FC<{ style?: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => (
  <div style={{ position: "absolute", background: M.panel, borderRadius: 22, boxShadow: `0 0 0 1px ${M.hair}, ${M.shMd}`, padding: "30px 36px", boxSizing: "border-box", ...style }}>{children}</div>
);
const Kicker: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ font: `500 20px ${SANS}`, color: M.muted, letterSpacing: 0.2, ...style }}>{children}</div>
);
const PageChip: React.FC<{ n: number }> = ({ n }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 8, height: 36, padding: "0 14px", borderRadius: 99, background: M.raised, boxShadow: `0 0 0 1px ${M.hair}`,
    font: `500 18px ${SANS}`, color: M.ink, verticalAlign: "middle" }}>
    <span style={{ width: 9, height: 9, borderRadius: 99, background: M.tint.grey[1] }} />Page {n}
  </span>
);

// Times in the beat (seconds), on narration take 1 (src/demo/voice-cues.json): the title on "The choice I care about
// most", the check on "Every quote is checked" (quote 1 passes, quote 2 fails and drops), the path on "If nothing can
// be proven", the code on "It might sometimes say".
const T = { title: 0, up: 4.6, cards: 5.1, scan1: 6.3, ok1: 8.3, page2: 8.9, scan2: 9.4, fail: 10.1, drop: 10.7, path: 11.5, code: 15.0 };
const WPS = 9; // words lit a second

export const Decision: React.FC<{ s: number }> = ({ s }) => {
  const up = prog(s, T.up, T.up + 0.8, inOut);
  const toPath = prog(s, T.path - 0.4, T.path + 0.3, inOut);
  const toCode = prog(s, T.code - 0.4, T.code + 0.3, inOut);
  return (
    <AbsoluteFill style={{ background: M.bg, overflow: "hidden" }}>
      {/* the title, which becomes the scene's heading */}
      <div style={{ position: "absolute", left: mix(160, 120, up), top: mix(380, 64, up), width: 1600, transformOrigin: "0 0", transform: `scale(${mix(1, 0.5, up)})`, willChange: "transform" }}>
        <div style={{ font: `500 30px ${SANS}`, color: M.muted, opacity: rise(s, 0.2) * (1 - up), transform: `translateY(${(1 - rise(s, 0.2)) * 14}px)` }}>The choice I care about most</div>
        <div style={{ overflow: "hidden", paddingBottom: 16 }}>
          <div style={{ marginTop: 10, font: `300 112px ${SERIF}`, letterSpacing: "-0.035em", color: M.ink, lineHeight: 1.08, transform: `translateY(${(1 - rise(s, 0.5, 0.8)) * 110}%)` }}>
            Only quotes it <span style={{ background: `linear-gradient(${M.highlight}, ${M.highlight}) 0 82% / ${prog(s, 3.2, 4.0, inOut) * 100}% 34% no-repeat` }}>can prove.</span>
          </div>
        </div>
      </div>
      {/* The draft and its path are drawn, not recorded: said quietly, top right, while they are on screen. */}
      <div style={{ position: "absolute", right: 120, top: 78, display: "flex", alignItems: "center", gap: 8, height: 34, padding: "0 14px", borderRadius: 99,
        background: M.wash, font: `500 18px ${SANS}`, color: M.muted, opacity: rise(s, T.cards, 0.5) * (1 - toCode) }}>Illustration</div>
      {s >= T.cards && s < T.path + 0.4 && <CheckScene s={s} out={toPath} />}
      {s >= T.path - 0.4 && s < T.code + 0.4 && <PathScene s={s - T.path} inn={toPath} out={toCode} />}
      {s >= T.code - 0.4 && <CodeScene s={s - T.code} inn={toCode} />}
    </AbsoluteFill>
  );
};

const CheckScene: React.FC<{ s: number; out: number }> = ({ s, out }) => {
  const inn = rise(s, T.cards, 0.7);
  const second = s >= T.page2;
  const c = CHECKS[second ? 1 : 0];
  const qw = tokens(c.quote), pw = tokens(c.pageText);
  const run = matchRun(qw, pw);
  const scanAt = second ? T.scan2 : T.scan1;
  const lit = Math.min(run.n, Math.floor(Math.max(0, s - scanAt) * WPS));
  const failed = second && s >= T.fail;
  const ok1 = s >= T.ok1;
  const pageSwap = prog(s, T.page2 - 0.25, T.page2 + 0.25, inOut);
  const drop = prog(s, T.drop, T.drop + 0.7, inOut);
  const QF = `400 25px/1.5 ${SANS}`;
  return (
    <AbsoluteFill style={{ opacity: inn * (1 - out), transform: `translateY(${(1 - inn) * 40 - out * 30}px)` }}>
      {/* the draft answer */}
      <Card style={{ left: 120, top: 290, width: 800 }}>
        <Kicker>A draft answer, before it is shown</Kicker>
        <div style={{ marginTop: 12, font: `300 36px ${SERIF}`, letterSpacing: "-0.02em", color: M.ink }}>{Q}</div>
        {CHECKS.map((k, i) => {
          const active = (i === 0 && !second) || (i === 1 && second);
          const words = tokens(k.quote);
          const r = matchRun(words, tokens(k.pageText));
          const shownLit = i === 0 ? (second ? r.n : lit) : second ? lit : 0;
          const passed = i === 0 && ok1;
          const gone = i === 1 ? drop : 0;
          return (
            <div key={i} style={{ marginTop: 26 * (1 - gone), paddingTop: 22 * (1 - gone), borderTop: `1px solid ${gone ? "transparent" : M.hair}`, maxHeight: 260 * (1 - gone), overflow: "hidden",
              opacity: 1 - gone }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14, height: 34, font: `500 26px ${SANS}`, color: M.ink, whiteSpace: "nowrap" }}>
                {k.claim}
                {passed && <span style={{ display: "inline-flex", alignItems: "center", gap: 6, font: `500 20px ${SANS}`, color: GOOD }}><Tick p={prog(s, T.ok1, T.ok1 + 0.4)} size={22} color={GOOD} />Proven</span>}
                {i === 1 && failed && <span style={{ display: "inline-flex", alignItems: "center", gap: 6, font: `500 20px ${SANS}`, color: BAD }}><Icon name="x" size={20} color={BAD} stroke={2.4} />Dropped</span>}
              </div>
              <div style={{ marginTop: 12, paddingLeft: 18, borderLeft: `3px solid ${active ? M.ink : M.edge}` }}>
                <Words words={words} from={0} lit={shownLit} bad={i === 1 && failed ? r.n : -1} font={QF} color={M.inkSoft} open="“" close="”" /> <PageChip n={k.page} />
              </div>
            </div>
          );
        })}
      </Card>
      {/* the page it cites, its words lighting up as they are found */}
      <Card style={{ left: 980, top: 290, width: 820, opacity: 1 - 0.5 * Math.sin(Math.PI * pageSwap) }}>
        <Kicker>The page it cites · Data Centers and Water, page {c.page}</Kicker>
        <div style={{ marginTop: 18, background: M.raised, borderRadius: 14, boxShadow: `0 0 0 1px ${M.hair}`, padding: "26px 28px" }}>
          <Words words={pw} from={run.start} lit={lit} bad={failed ? run.start + run.n : -1} font={`400 28px/1.6 ${SANS}`} color={M.ink} />
        </div>
        <div style={{ marginTop: 22, height: 34, display: "flex", alignItems: "center", gap: 10, font: `500 23px ${SANS}`, color: failed ? BAD : GOOD,
          opacity: second ? (failed ? rise(s, T.fail, 0.3) : 0) : ok1 ? rise(s, T.ok1, 0.3) : 0 }}>
          {failed ? <><Icon name="x" size={26} color={BAD} stroke={2.4} />Not on the page word for word</> : <><Tick p={prog(s, T.ok1, T.ok1 + 0.4)} size={26} color={GOOD} />On the page, word for word</>}
        </div>
      </Card>
    </AbsoluteFill>
  );
};

const PathScene: React.FC<{ s: number; inn: number; out: number }> = ({ s, inn, out }) => {
  const steps: { at: number; head: string; body: string; icon?: IconName }[] = [
    { at: 0.2, head: "No quote can be proven", body: "Every point needs its words on its page.", icon: "x" },
    { at: 1.0, head: "Ask once more", body: "One more try, with the same rule.", icon: "loader" },
    { at: 1.9, head: "“I couldn't find this in your documents.”", body: "Rather than guess, it stops there." },
  ];
  const X = [120, 700, 1280], Y = 300, BW = 520;
  return (
    <AbsoluteFill style={{ opacity: inn * (1 - out), transform: `translateY(${-out * 30}px)` }}>
      {steps.map((st, i) => {
        const p = rise(s, st.at, 0.6);
        const last = i === steps.length - 1;
        return (
          <React.Fragment key={i}>
            {i > 0 && (
              <div style={{ position: "absolute", left: X[i] - 60 + 4, top: Y + 178, width: 52 * prog(s, st.at - 0.35, st.at, inOut), height: 3, background: M.ink, borderRadius: 2 }} />
            )}
            {i > 0 && prog(s, st.at - 0.1, st.at) > 0 && (
              <div style={{ position: "absolute", left: X[i] - 18, top: Y + 168, opacity: prog(s, st.at - 0.1, st.at) }}><Icon name="chevronRight" size={24} color={M.ink} stroke={2.6} /></div>
            )}
            <div style={{ position: "absolute", left: X[i], top: Y + (1 - p) * 40, width: BW, opacity: p, background: last ? M.raised : M.panel, borderRadius: 22,
              boxShadow: `0 0 0 1px ${M.hair}, ${last ? M.shLg : M.shMd}`, padding: "34px 34px 36px", boxSizing: "border-box", height: 360 }}>
              {last ? <Img src={staticFile("art/answer-not-found.png")} style={{ width: 120, height: 96, objectFit: "contain", objectPosition: "left", display: "block", marginBottom: 18 }} />
                : <span style={{ display: "grid", placeItems: "center", width: 72, height: 72, borderRadius: 99, background: M.wash, marginBottom: 42 }}>{st.icon && <Icon name={st.icon} size={32} color={M.ink} />}</span>}
              <div style={{ font: `500 ${last ? 32 : 34}px/1.25 ${SANS}`, color: M.ink, letterSpacing: -0.4 }}>{st.head}</div>
              <div style={{ marginTop: 12, font: `400 23px/1.45 ${SANS}`, color: M.inkSoft }}>{st.body}</div>
            </div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

// The function as it is in src/lib/domain/text.ts (lines 13 to 18), unchanged.
const CODE = [
  "/** True only when the quote appears word for word in the passage. Short fragments are rejected. */",
  "export function quoteIsInPassage(quote: string, passage: string): boolean {",
  "  const q = normalize(quote).replace(/^[\"'.…\\s]+|[\"'.…\\s]+$/g, \"\");",
  "  if (q.length < 12) return false;",
  "  return normalize(passage).includes(q);",
  "}",
];
const CodeScene: React.FC<{ s: number; inn: number }> = ({ s, inn }) => {
  const hl = prog(s, 1.4, 2.2, inOut);
  return (
    <AbsoluteFill style={{ opacity: inn, transform: `translateY(${(1 - inn) * 40}px)` }}>
      <div style={{ position: "absolute", left: 120, top: 230, width: 1680, background: M.raised, borderRadius: 22, boxShadow: `0 0 0 1px ${M.hair}, ${M.shLg}`, overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "20px 32px", borderBottom: `1px solid ${M.hair}`, background: M.panel, font: `500 22px ${SANS}`, color: M.inkSoft }}>
          <Icon name="fileText" size={22} color={M.muted} />src/lib/domain/text.ts
        </div>
        <div style={{ padding: "30px 32px 36px", font: `400 25px/1.75 ${MONO}`, color: M.ink, whiteSpace: "pre" }}>
          {CODE.map((l, i) => (
            <div key={i} style={{ color: i === 0 ? M.muted : M.ink, position: "relative" }}>
              <span style={{ position: "relative", padding: "3px 8px", margin: "0 -8px", borderRadius: 5,
                background: i === 4 ? `linear-gradient(${M.highlight}, ${M.highlight}) 0 0 / ${hl * 100}% 100% no-repeat` : "none" }}>{l}</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", left: 120, top: 700, font: `300 44px ${SERIF}`, letterSpacing: "-0.02em", color: M.ink, opacity: rise(s, 2.6, 0.7), transform: `translateY(${(1 - rise(s, 2.6, 0.7)) * 16}px)` }}>
        Every quote, before it is stored or shown.
      </div>
    </AbsoluteFill>
  );
};

// ── Beat 8: the end card ────────────────────────────────────────────────────────────────────────────────────────
export const EndCard: React.FC<{ s: number }> = ({ s }) => {
  const a = rise(s, 0.1, 0.8), b = rise(s, 0.7, 0.8);
  return (
    <AbsoluteFill style={{ background: M.bg, alignItems: "center", justifyContent: "center", flexDirection: "column", transform: `scale(${1 + 0.03 * prog(s, 0, 5, linear)})`, willChange: "transform" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 36, opacity: a, transform: `translateY(${(1 - a) * 30}px)` }}>
        <Mark size={116} />
        <span style={{ font: `500 156px ${SERIF}`, letterSpacing: "-0.02em", color: M.ink, lineHeight: 1.1 }}>Margin</span>
      </div>
      <div style={{ marginTop: 40, font: `400 40px ${SANS}`, color: M.inkSoft, opacity: b, transform: `translateY(${(1 - b) * 14}px)`, letterSpacing: -0.2 }}>github.com/Terra-01/margin</div>
    </AbsoluteFill>
  );
};

