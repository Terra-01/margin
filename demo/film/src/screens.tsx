// Margin's screens, drawn fresh at the app's own CSS sizes, each a pure function of its state. Every string is the
// product's own (src/...) or Margin's real output for the three reports (demo/answers.json, the passages it stored).
import React from "react";
import { Img, staticFile } from "remotion";
import { H, M, SANS, SERIF, measure, prog, wrap } from "./kit";
import { Btn, Chip, DocStatus, Icon, KindDot, KindTile, Nav, PageTitle, RAIL, Rail, Tick } from "./ui";

// ── The window: the app at a scale on the point's colour, bleeding off the frame's foot ─────────────────────────────
export const WIN = { x: 90, y: 236, w: 1740, s: 1.75 };
export const VW = WIN.w / WIN.s; // 994: the icon rail's width range (768 to 1023), as Margin draws it there
const WH = (H - WIN.y + 60) / WIN.s;
/** Where an app point (x, y), scrolled by `scroll`, lands in the frame (no push). */
export const toFrame = (x: number, y: number, scroll = 0): [number, number] => [WIN.x + x * WIN.s, WIN.y + (y - scroll) * WIN.s];

export const AppWindow: React.FC<{ nav: Nav; scroll?: number; children: React.ReactNode; over?: React.ReactNode; opacity?: number; dy?: number; blur?: number }> = ({
  nav, scroll = 0, children, over, opacity = 1, dy = 0, blur = 0 }) => (
  <div style={{ position: "absolute", left: WIN.x, top: WIN.y + dy, width: WIN.w, height: H - WIN.y + 60, borderRadius: 26, overflow: "hidden", background: M.bg,
    boxShadow: `0 0 0 1px ${M.hair}`, opacity }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: VW, height: WH, transform: `scale(${WIN.s})`, transformOrigin: "0 0" }}>
      {/* the sheet's veil blurs everything under it (sheet.tsx: backdrop-blur-[2px]), done as a filter on what is under */}
      <div style={{ position: "absolute", inset: 0, filter: blur > 0 ? `blur(${blur}px)` : undefined }}>
        <div style={{ position: "absolute", left: RAIL, top: -scroll, width: VW - RAIL, height: 2400 }}>{children}</div>
        <Rail on={nav} h={WH} />
      </div>
      {over}
    </div>
  </div>
);

// Page rails (page.tsx): a 40 px gutter; lists 842 wide here, reading 720; Home a centred 640 column.
export const PX = 40;
export const LIST_W = VW - RAIL - 80;
export const READ_W = 720;
export const HOME_X = (VW - RAIL - 680) / 2 + 20;
export const HOME_W = 640;

const abs = (left: number, top: number, width?: number): React.CSSProperties => ({ position: "absolute", left, top, width });

// ── Documents (documents/page.tsx) ───────────────────────────────────────────────────────────────────────────────
export const DOCS = [
  { title: "Data Centers and Water", pages: 42 },
  { title: "Data Centers and Their Energy Use", pages: 20 },
  { title: "Energy-Efficient Data Center Design", pages: 48 },
];
export const ROW = { top: 123, h: 68, gap: 8 };
/** `rows[i]`: how far in (0 to 1), how far ticked to ready (0 to 1); `pressed` the row pressed (0 to 1). */
export const DocumentsScreen: React.FC<{ t: number; rows: { in: number; done: number }[]; pressed?: number }> = ({ t, rows, pressed = 0 }) => {
  const ready = rows.filter((r) => r.done >= 1).length;
  const reading = rows.length - ready;
  const sub = [ready > 0 && `${ready} ready to ask about`, reading > 0 && `${reading} still reading`].filter(Boolean).join(" · ");
  return (
    <>
      <div style={abs(PX, 40, LIST_W)}>
        <PageTitle title="Documents" sub={sub} action={<Btn icon="plus" label="Add a document" />} />
      </div>
      {DOCS.map((d, i) => {
        const r = rows[i];
        if (!r || r.in <= 0) return null;
        const press = i === 0 ? pressed : 0;
        return (
          <div key={d.title} style={{ ...abs(PX, ROW.top + i * (ROW.h + ROW.gap) + (1 - r.in) * 40, LIST_W), height: ROW.h, opacity: Math.min(1, r.in * 1.6), borderRadius: 16,
            background: press > 0 ? `color-mix(in oklab, ${M.raised}, ${M.ink} ${4 + 4 * press}%)` : M.raised, boxShadow: `0 1px 2px oklch(0.25 0.02 80 / 0.06), 0 0 0 1px ${M.hair}`,
            display: "flex", alignItems: "center", gap: 14, padding: "0 16px", boxSizing: "border-box" }}>
            <KindTile />
            <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
              <span style={{ font: `500 15px/1.5 ${SANS}`, color: M.ink }}>{d.title}</span>
              <span style={{ font: `400 13.5px/1.5 ${SANS}`, color: M.inkSoft }}>Other · {d.pages} pages</span>
            </div>
            {/* film liberty: the list drops the state once ready; here it turns to doc-status.tsx's own "Ready to ask" */}
            <DocStatus t={t + i * 7} done={r.done} />
            <Icon name="chevronRight" size={18} color={M.muted} />
          </div>
        );
      })}
    </>
  );
};

// ── A document's page (documents/[id]/page.tsx), its summary tab ───────────────────────────────────────────────────
export const LEAD = "The report estimates that public water systems supplied 97% of U.S. data centers’ on-site water needs as of 2025.";
const SUMMARY = [
  ["This FAQ covers direct water use by data centers, not water used in off-site power generation.", 6],
  ["It discusses cooling, water sources and the state and federal roles in water supply.", 3],
  ["It also covers wastewater, possible water-quality impacts and bills introduced in Congress.", 2],
  ["The effect on local water resources depends on local supplies and other water demands.", 2],
] as const;
const CARD: React.CSSProperties = { borderRadius: 16, background: M.panel, boxShadow: `0 0 0 1px ${M.hair}` };
/** `lead` characters of the lead typed; `chip` and `rest` 0 to 1. */
export const DocumentScreen: React.FC<{ lead: number; chip: number; rest: number }> = ({ lead, chip, rest }) => (
  <div style={{ ...abs(PX, 40, READ_W), display: "flex", flexDirection: "column" }}>
    <Btn variant="ghost" size="sm" icon="arrowLeft" label="Documents" style={{ height: 40, marginLeft: -12, alignSelf: "flex-start", font: `500 13px ${SANS}` }} />
    <div style={{ marginTop: 16 }}>
      <PageTitle title="Data Centers and Water" sub={<><KindDot />Other · 42 pages · added Mon 14 Dec</>}
        action={<div style={{ display: "flex", gap: 8 }}><Btn icon="message" label="Ask about this" /><Btn variant="outline" size="icon" icon="ellipsis" /></div>} />
    </div>
    {/* the track (tabs.tsx): the deep fill, the picked item white and lifted */}
    <div style={{ marginTop: 24, alignSelf: "flex-start", display: "flex", padding: 3, borderRadius: 11, background: M.deep, gap: 2 }}>
      <span style={{ height: 34, padding: "0 16px", display: "inline-flex", alignItems: "center", borderRadius: 8, background: M.raised, boxShadow: M.shSm, font: `500 13.5px ${SANS}`, color: M.ink }}>Summary</span>
      <span style={{ height: 34, padding: "0 16px", display: "inline-flex", alignItems: "center", gap: 6, font: `500 13.5px ${SANS}`, color: M.inkSoft }}>Copies and changes<span style={{ font: `400 13px ${SANS}` }}>1</span></span>
    </div>
    <p style={{ ...CARD, margin: "24px 0 0", padding: 20, font: `500 18px/1.625 ${SANS}`, color: M.ink }}>
      {/* the whole lead is laid out from the first frame (the untyped rest transparent) and the chip sits in its final
          place, fading and rising in: the card's lines and height never change */}
      <span>{LEAD.slice(0, lead)}</span><span style={{ color: "transparent" }}>{LEAD.slice(lead)}</span>{" "}
      <Chip label="Page 8" style={{ opacity: chip, transform: `translateY(${(1 - chip) * 6}px)` }} />
    </p>
    <section style={{ marginTop: 32, opacity: rest, transform: `translateY(${(1 - rest) * 16}px)` }}>
      <h2 style={{ margin: 0, font: `600 15px ${SANS}`, color: M.ink }}>In short</h2>
      <p style={{ margin: "12px 0 0", font: `400 17px/1.8 ${SANS}`, color: M.ink }}>
        {SUMMARY.map(([s, p]) => <span key={s}>{s} <Chip label={`Page ${p}`} /> </span>)}
      </p>
    </section>
  </div>
);

// ── Home (ask/page.tsx) and its box (ask-composer.tsx) ───────────────────────────────────────────────────────────
export const COST_1 = "This uses 1 of your 50 questions today. 49 left.";
export const COST_2 = "This uses 1 of your 50 questions today. 48 left.";
/** The box: scope button, the field (typed `q`, or its example words), the round ink Ask. */
export const Composer: React.FC<{ q: string; full?: string; caret: boolean; focus: boolean; press?: number; cost: string; width: number }> = ({ q, full = "", caret, focus, press = 0, cost, width }) => (
  <div style={{ width, display: "flex", flexDirection: "column", gap: 8 }}>
    <div style={{ borderRadius: 20, border: `1px solid ${focus ? M.ink : M.hair}`, background: M.raised, padding: "6px 6px 6px 8px", display: "flex", flexDirection: "column", gap: 4,
      boxShadow: focus ? `inset 0 0 0 0.5px ${M.ink}, ${M.shMd}` : M.shMd }}>
      <Btn variant="secondary" size="sm" label="Ask about all documents" iconRight="chevronDown" style={{ marginTop: 4, marginLeft: 4, alignSelf: "flex-start", borderRadius: 99, padding: "0 12px" }} />
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {/* the question is laid out whole from the first frame; what is not typed yet is transparent, so nothing reflows.
            The caret always takes its place and only its opacity changes. */}
        <div style={{ position: "relative", flex: 1, height: 44, padding: "0 8px", display: "flex", alignItems: "center", font: `400 15px ${SANS}`, whiteSpace: "pre" }}>
          {full ? (
            <>
              <span style={{ color: M.ink }}>{q}</span>
              <span style={{ display: "inline-block", width: 1.5, height: 19, background: M.ink, marginLeft: 1, marginRight: -2.5, opacity: caret ? 1 : 0 }} />
              <span style={{ color: "transparent" }}>{full.slice(q.length)}</span>
            </>
          ) : (
            <>
              <span style={{ position: "absolute", left: 8, top: 12.5, width: 1.5, height: 19, background: M.ink, opacity: caret ? 1 : 0 }} />
              <span style={{ color: M.ph }}>Ask about your documents</span>
            </>
          )}
        </div>
        <span style={{ width: 40, height: 40, borderRadius: 99, display: "grid", placeItems: "center", background: press > 0 ? M.inkHover : M.ink, transform: `scale(${1 - 0.03 * press})`, flex: "none" }}>
          <Icon name="arrowUp" size={20} color={M.onInk} stroke={2} />
        </span>
      </div>
    </div>
    <p style={{ margin: 0, padding: "0 12px", font: `400 13.5px/1.375 ${SANS}`, color: M.muted }}>{cost}</p>
  </div>
);
/** The Ask button's centre in app units (from the layout above). */
export const ASK = { x: RAIL + HOME_X + HOME_W - 1 - 6 - 20, y: 186.5 + 1 + 6 + 4 + 32 + 4 + 22 };
export const HomeScreen: React.FC<{ q: string; full?: string; caret: boolean; focus: boolean; press?: number; cost: string }> = (p) => (
  <div style={{ ...abs(HOME_X, 64, HOME_W), display: "flex", flexDirection: "column", alignItems: "center" }}>
    <div style={{ font: `300 38px/1.15 ${SERIF}`, letterSpacing: "-0.04em", color: M.ink }}>Good afternoon</div>
    <p style={{ margin: "8px 0 0", maxWidth: 512, textAlign: "center", font: `400 15.5px/1.5 ${SANS}`, color: M.inkSoft }}>
      Ask me anything about your documents. I answer only from them, and show you the page every answer comes from.
    </p>
    <div style={{ marginTop: 24 }}><Composer {...p} width={HOME_W} /></div>
  </div>
);

// ── Waiting for an answer (pending-answer.tsx) ──────────────────────────────────────────────────────────────────
export const STEPS = ["Looking through your documents", "Reading the pages that match", "Checking every quote word for word"];
export const Asked: React.FC<{ q: string; back?: boolean }> = ({ q, back = true }) => (
  <>
    <div style={{ height: 40, display: "flex", alignItems: "center", gap: 8, marginLeft: -12, padding: "0 14px", font: `500 14px ${SANS}`, color: M.inkSoft, visibility: back ? "visible" : "hidden" }}>
      <Icon name="arrowLeft" size={16} color={M.inkSoft} />New question
    </div>
    <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 6 }}>
      <span style={{ font: `400 13px/1.5 ${SANS}`, color: M.muted }}>You asked</span>
      <span style={{ font: `300 30px/1.2 ${SERIF}`, letterSpacing: "-0.03em", color: M.ink }}>{q}</span>
    </div>
  </>
);
/** `step` 0 to 3: how many are done (fractions draw the tick). */
export const PendingScreen: React.FC<{ q: string; step: number; t: number }> = ({ q, step, t }) => (
  <div style={{ ...abs(PX, 40, READ_W), display: "flex", flexDirection: "column" }}>
    <Asked q={q} back={false} />
    <section style={{ marginTop: 24, ...CARD, padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
      {STEPS.map((s, i) => {
        const done = Math.max(0, Math.min(1, step - i));
        const now = !done && Math.floor(step) === i;
        return (
          <div key={s} style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span style={{ width: 24, height: 24, borderRadius: 99, display: "grid", placeItems: "center", boxSizing: "border-box", flex: "none",
              background: done > 0 ? M.ink : "transparent", border: done > 0 ? "none" : `1.5px solid ${now ? M.ink : M.edge}` }}>
              {done > 0 && <Tick p={done} size={14} color={M.onInk} />}
              {now && <span style={{ width: 8, height: 8, borderRadius: 99, background: M.ink, opacity: 0.55 + 0.45 * Math.cos(t / 5) }} />}
            </span>
            <span style={{ font: `${now ? 500 : 400} 16px ${SANS}`, color: now ? M.ink : done > 0 ? M.inkSoft : M.muted }}>{s}</span>
          </div>
        );
      })}
    </section>
    <p style={{ margin: "24px 0 0", padding: "0 4px", font: `400 14px ${SANS}`, color: M.muted }}>This usually takes about 10 seconds.</p>
  </div>
);

// ── The answer (ask/[id]/page.tsx and answer-view.tsx), as Margin answered on 14 December ───────────────────────────
export const Q1 = "How much water do US data centers use?";
export const A1 = {
  lead: "About 17 billion gallons directly in 2023, according to one study.",
  claim: "The same study estimated direct use at 5.6 billion gallons in 2014.",
  chip: "Page 7 of Data Centers and Water",
  related: [
    ["The estimate covers direct use, not water used off-site to generate power or make equipment and building materials.", "Page 5 of Data Centers and Water"],
    ["Water-use data are limited, so comprehensive figures are difficult to establish.", "Page 17 of Data Centers and Water"],
  ],
};
const LEAD_FONT = `500 19px ${SANS}`;
const ART_TOP = 40 + 40 + 24 + 19.5 + 6 + 36 + 24; // the answer card's top
/** Where the chip sits (its centre), in app units, for the cursor. */
export const chipAt = () => {
  const leadLines = wrap(A1.lead, LEAD_FONT, READ_W - 50).length;
  const y = ART_TOP + 1 + 24 + 19.5 + 8 + leadLines * 19 * 1.55 + 16 + 1 + 16 + 16 * 1.65 + 8 + 14;
  return { x: RAIL + PX + 1 + 24 + measure(A1.chip, `500 13px ${SANS}`) / 2 + 12, y };
};
/** `lead`, `claim`, `chip`, `rest` 0 to 1 (each rises in); `press` the chip pressed. */
export const AnswerScreen: React.FC<{ lead: number; claim: number; chip: number; rest: number; press?: number }> = ({ lead, claim, chip, rest, press = 0 }) => {
  const lines = wrap(A1.lead, LEAD_FONT, READ_W - 50);
  const up = (p: number, d = 18): React.CSSProperties => ({ opacity: p, transform: `translateY(${(1 - p) * d}px)` });
  return (
    <div style={{ ...abs(PX, 40, READ_W), display: "flex", flexDirection: "column" }}>
      <Asked q={Q1} />
      <article style={{ marginTop: 24, ...CARD, padding: 24, display: "flex", flexDirection: "column" }}>
        <span style={{ font: `400 13px/1.5 ${SANS}`, color: M.muted }}>From your documents</span>
        <div style={{ marginTop: 8 }}>
          {lines.map((l, i) => (
            <div key={i} style={{ overflow: "hidden", height: 19 * 1.55 }}>
              <div style={{ font: LEAD_FONT, lineHeight: 1.55, color: M.ink, whiteSpace: "pre", transform: `translateY(${(1 - prog(lead, i * 0.25, i * 0.25 + 0.75)) * 110}%)` }}>{l.text}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 16, borderTop: `1px solid ${M.hair}`, padding: "16px 0 0", display: "flex", flexDirection: "column", gap: 8 }}>
          <span style={{ font: `400 16px/1.65 ${SANS}`, color: M.ink, ...up(claim) }}>{A1.claim}</span>
          <div style={{ height: 28, ...up(chip, 8) }}><Chip label={A1.chip} press={press} /></div>
        </div>
      </article>
      <div style={{ ...up(rest), display: "flex", flexDirection: "column" }}>
        <p style={{ margin: "16px 0 0", padding: "0 4px", display: "flex", gap: 8, font: `400 14px/1.375 ${SANS}`, color: M.inkSoft }}>
          <Icon name="layers" size={16} color={M.inkSoft} style={{ marginTop: 2 }} />Where this came from: Data Centers and Water (the newest copy).
        </p>
        {/* "Worth checking before you rely on this" (the two related parts) sits below the film's crop */}
      </div>
    </div>
  );
};

// ── The sources panel (source-sheet.tsx): the page, the words the answer came from marked in yellow ─────────────────
// The three parts Margin stored around the cited one (page 7, indexes 16 to 18), word for word.
const BEFORE = "Congressional Research Service 3 and transfer heat by changing between the liquid and vapor phases of the working fluid. Small- or medium-sized data centers or co-located data centers typically rely upon direct expansion systems, referred to as computer room air conditioners (CRACs).7 Larger data centers may rely on other systems. As computing demands increase for AI training and inference (inference is when the AI system stops training and starts “doing” or producing output), cooling needs are also increasing. Some companies have announced plans to retrofit existing data centers to operate with liquid cooling systems, which can be more efficient than air-cooled systems but may not be cost-effective for small- or medium-sized data centers. Other companies are exploring both immersion cooling, in which components make contact with a thermally conducting fluid, and two-phase cooling.8 Different technologies for air management and thermal regulation have different water requirements. Characteristics of a data center such as size, computing load, local climate conditions, and access and availability of water for cooling purposes can influence the type of technology or technologies selected for use. These and other factors influence the amount of water used by a particular data center. These topics are further discussed in “What Are Some Potential Options to Reduce Water Used by Data Centers?” Overall, water use by data centers is increasing.";
const TARGET = "One study estimates that in 2023, U.S. data centers directly used approximately 17 billion gallons of water, compared with 5.6 billion gallons in 2014.9 What Are Some Potential Options to Reduce Water Used by Data Centers?10 A common metric that can be used to compare the water use of different data centers is water use effectiveness (WUE), typically defined as the total water consumption of the data center divided by the electricity demand of the IT equipment. Water consumption refers to the volume of water withdrawn from a source and permanently removed from that original source due to evaporation or other irreversible processes (such as deep-well injection of wastewater). WUE generally measures direct water usage at the facility level and does not measure indirect water use, such as water consumed during the off-site generation of electricity that powers data center operations.";
const AFTER = "A WUE metric that accounts for both facility-level water consumption and indirect water use (e.g., the water consumed to generate electricity used to power the facility) may be more comprehensive. Some consider that accounting for water consumed by both on-site cooling and off-site electricity generation in a single, comprehensive WUE metric would be more appropriate when considering data center water use.11 However, a comprehensive WUE metric would add complexity to comparisons of different cooling systems in data centers if the data centers used";
export const QUOTE = "One study estimates that in 2023, U.S. data centers directly used approximately 17 billion gallons of water, compared with 5.6 billion gallons in 2014.";
export const SHEET_W = 576;
const BODY = `400 16px ${SANS}`;
const LH = 16 * 1.7;
const TEXT_W = SHEET_W - 32 - 56 - 2;
/** The sheet's body, laid out: block tops (in the scrolled body) and lines. */
export const sheetLayout = () => {
  const cardTop = 20 + 13.5 * 1.375 + 16; // py-5, the yellow note, gap-4
  const head = cardTop + 1 + 28 + 12.5 * 1.5 + 12; // card edge, p-7, its small header, mb-3
  const before = wrap(BEFORE, BODY, TEXT_W);
  const target = wrap(TARGET, BODY, TEXT_W);
  const after = wrap(AFTER, BODY, TEXT_W);
  const b0 = head + LH + 8; // the h3, gap-2
  const t0 = b0 + before.length * LH + 12;
  const a0 = t0 + target.length * LH + 12;
  return { cardTop, head, before, target, after, b0, t0, a0, end: a0 + after.length * LH + 28 };
};
/** How far through the highlight's sweep (0 to 1, by width) the quote's character `idx` is. */
export const sweepAt = (idx: number) => {
  const L = sheetLayout();
  let total = 0, before = 0;
  for (const l of L.target) {
    const a = Math.max(0, -l.start), b = Math.min(l.text.length, QUOTE.length - l.start);
    if (b <= a) continue;
    total += measure(l.text.slice(0, b), BODY) - measure(l.text.slice(0, a), BODY);
    const c = Math.min(b, Math.max(a, idx - l.start));
    before += measure(l.text.slice(0, c), BODY) - measure(l.text.slice(0, a), BODY);
  }
  return before / total;
};
export const SHEET_HEAD = 20 + 40 + 16 + 1 + 56 + 1; // header and the Part 1 of 3 bar
/** `x` 0 to 1 how far in from the right; `scroll` the body's scroll; `mark` 0 to 1 the highlight's sweep. */
export const Sheet: React.FC<{ x: number; scroll: number; mark: number }> = ({ x, scroll, mark }) => {
  const L = sheetLayout();
  const qEnd = QUOTE.length;
  // each line's marked part, in order, for the sweep
  const segs = L.target.map((l) => {
    const a = Math.max(0, -l.start), b = Math.min(l.text.length, qEnd - l.start);
    if (b <= a) return null;
    return { x0: measure(l.text.slice(0, a), BODY), x1: measure(l.text.slice(0, b), BODY) };
  });
  const total = segs.reduce((s, g) => s + (g ? g.x1 - g.x0 : 0), 0);
  let left = mark * total;
  const line = (text: string, color: string, key: string | number, i: number, top: number, seg?: { x0: number; x1: number } | null) => {
    let w = 0;
    if (seg) { w = Math.max(0, Math.min(seg.x1 - seg.x0, left)); left -= seg.x1 - seg.x0; }
    return (
      <div key={key} style={{ position: "absolute", left: 0, top: top + i * LH, height: LH, whiteSpace: "pre", font: BODY, lineHeight: `${LH}px`, color }}>
        {seg && w > 0 && <span style={{ position: "absolute", left: seg.x0 - 2, top: (LH - 21) / 2, width: w + 4, height: 21, borderRadius: 3, background: M.highlight }} />}
        <span style={{ position: "relative" }}>{text}</span>
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", top: 0, right: 0, width: SHEET_W, height: 2000, transform: `translateX(${(1 - x) * (SHEET_W + 40)}px)`, background: M.raised,
      borderLeft: `1px solid ${M.hair}`, boxShadow: M.shLg }}>
      <div style={{ padding: "20px 56px 16px 20px", display: "flex", alignItems: "center", gap: 12, borderBottom: `1px solid ${M.hair}` }}>
        <KindTile size={32} radius={6} icon={16} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ font: `500 16px/1.25 ${SANS}`, color: M.ink }}>Data Centers and Water</span>
          <span style={{ font: `400 13.5px/1.45 ${SANS}`, color: M.muted }}>Page 7 of 42</span>
        </div>
        <span style={{ position: "absolute", top: 12, right: 12, width: 40, height: 40, display: "grid", placeItems: "center" }}><Icon name="x" size={18} color={M.inkSoft} /></span>
      </div>
      <div style={{ height: 56, padding: "0 12px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: `1px solid ${M.hair}` }}>
        <Btn variant="ghost" icon="chevronLeft" label="Previous" style={{ opacity: 0.5 }} />
        <span style={{ font: `500 14px ${SANS}`, color: M.ink }}>Part 1 of 3</span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "0 14px", font: `500 14px ${SANS}`, color: M.inkSoft }}>Next<Icon name="chevronRight" size={16} color={M.inkSoft} /></span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: SHEET_HEAD, bottom: 0, background: M.bg, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 16, right: 16, top: -scroll }}>
          <p style={{ position: "absolute", top: 20, margin: 0, font: `400 13.5px/1.375 ${SANS}`, color: M.inkSoft }}>The words the answer came from are marked in yellow.</p>
          <div style={{ position: "absolute", left: 0, right: 0, top: L.cardTop, height: L.end - L.cardTop, borderRadius: 16, border: `1px solid ${M.hair}`, background: M.raised }} />
          <div style={{ position: "absolute", left: 29, width: TEXT_W, top: 0 }}>
            <div style={{ position: "absolute", top: L.cardTop + 29, width: TEXT_W, display: "flex", justifyContent: "space-between", font: `400 12.5px/1.5 ${SANS}`, color: M.muted }}>
              <span>Data Centers and Water</span><span>Page 7</span>
            </div>
            <div style={{ position: "absolute", top: L.head, font: `600 16px/${LH}px ${SANS}`, color: M.ink, whiteSpace: "nowrap" }}>Data Centers and Water: Frequently Asked Questions</div>
            {L.before.map((l, i) => line(l.text, M.muted, `b${i}`, i, L.b0))}
            {L.target.map((l, i) => line(l.text, M.ink, `t${i}`, i, L.t0, segs[i]))}
            {L.after.map((l, i) => line(l.text, M.muted, `a${i}`, i, L.a0))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ── Not in your documents (answer-view.tsx, status not_found) ────────────────────────────────────────────────────
export const Q2 = "How much water does one ChatGPT question use?";
export const SEARCHED = ["Data Centers and Water", "Data Centers and Their Energy Use", "Energy-Efficient Data Center Design"];
/** `head` 0 to 1 the empty place rising; `rows[i]` each searched report's row (0 to 1). */
export const NotFoundScreen: React.FC<{ head: number; list: number; rows: number[] }> = ({ head, list, rows }) => {
  const up = (p: number, d = 18): React.CSSProperties => ({ opacity: p, transform: `translateY(${(1 - p) * d}px)` });
  return (
    <div style={{ ...abs(PX, 40, READ_W), display: "flex", flexDirection: "column" }}>
      <Asked q={Q2} />
      <section style={{ marginTop: 24, padding: "32px 24px", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", ...up(head, 24) }}>
        <Img src={staticFile("art/answer-not-found.png")} style={{ width: 168, height: 168 }} />
        <h2 style={{ margin: "20px 0 0", font: `600 20px/1.375 ${SANS}`, letterSpacing: "-0.01em", color: M.ink }}>I couldn't find this in your documents.</h2>
        <p style={{ margin: "8px 0 0", maxWidth: 472, font: `400 16px/1.625 ${SANS}`, color: M.inkSoft }}>None of the parts I read answer it, so rather than guess, I'm stopping here.</p>
        <div style={{ marginTop: 24 }}><Btn variant="outline" icon="plus" label="Add a document" /></div>
      </section>
      <section style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 8, ...up(list) }}>
        <h2 style={{ margin: 0, font: `400 13px/1.5 ${SANS}`, color: M.muted }}>What I searched</h2>
        <div style={{ ...CARD, padding: "0 16px" }}>
          {SEARCHED.map((title, i) => (
            <div key={title} style={{ display: "flex", gap: 12, padding: "12px 0", minHeight: 48, borderTop: i ? `1px solid ${M.hair}` : "none", boxSizing: "border-box", ...up(rows[i] ?? 0, 10) }}>
              <KindDot style={{ marginTop: 8 }} />
              <span style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ font: `400 15px/1.5 ${SANS}`, color: M.ink }}>{title}</span>
                <span style={{ font: `400 13px/1.5 ${SANS}`, color: M.muted }}>I looked at every page</span>
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
