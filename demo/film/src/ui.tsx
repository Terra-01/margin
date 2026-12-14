// Margin's own controls and screens, drawn fresh in React for the film (no screenshots): simplified but faithful to
// the remade app's code. Units are the app's CSS pixels; the window (AppWindow) scales them for the frame.
// Sources: src/components/nav.tsx (the icon rail Margin shows from 768 px), brand.tsx, kind.tsx, documents/doc-status.tsx,
// documents/soft-row.ts, ui/button.tsx, ask/ask-composer.tsx, sources/citation-chip.tsx, the pages under src/app/(app).
import React from "react";
import { M, SANS, SERIF, measure } from "./kit";

// ── Lucide icons (lucide-react's own node data, stroke 1.8 as Margin draws them) ──────────────────────────────────
type Node = [string, Record<string, string>];
const ICONS: Record<string, Node[]> = {
  house: [["path", { d: "M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" }], ["path", { d: "M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }]],
  fileText: [["path", { d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }], ["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }], ["path", { d: "M10 9H8" }], ["path", { d: "M16 13H8" }], ["path", { d: "M16 17H8" }]],
  shieldCheck: [["path", { d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" }], ["path", { d: "m9 12 2 2 4-4" }]],
  chevronRight: [["path", { d: "m9 18 6-6-6-6" }]],
  chevronLeft: [["path", { d: "m15 18-6-6 6-6" }]],
  chevronDown: [["path", { d: "m6 9 6 6 6-6" }]],
  loader: [["path", { d: "M21 12a9 9 0 1 1-6.219-8.56" }]],
  check: [["path", { d: "M20 6 9 17l-5-5" }]],
  arrowUp: [["path", { d: "m5 12 7-7 7 7" }], ["path", { d: "M12 19V5" }]],
  arrowLeft: [["path", { d: "m12 19-7-7 7-7" }], ["path", { d: "M19 12H5" }]],
  message: [["path", { d: "M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" }]],
  x: [["path", { d: "M18 6 6 18" }], ["path", { d: "m6 6 12 12" }]],
  bookOpen: [["path", { d: "M12 5v16" }], ["path", { d: "M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z" }]],
  copy: [["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2" }], ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" }]],
  external: [["path", { d: "M15 3h6v6" }], ["path", { d: "M10 14 21 3" }], ["path", { d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" }]],
  plus: [["path", { d: "M5 12h14" }], ["path", { d: "M12 5v14" }]],
  ellipsis: [["circle", { cx: "12", cy: "12", r: "1" }], ["circle", { cx: "19", cy: "12", r: "1" }], ["circle", { cx: "5", cy: "12", r: "1" }]],
  layers: [["path", { d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" }], ["path", { d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" }], ["path", { d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" }]],
};
export type IconName = keyof typeof ICONS;
export const Icon: React.FC<{ name: IconName; size: number; color: string; stroke?: number; style?: React.CSSProperties }> = ({ name, size, color, stroke = 1.8, style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none", display: "block", ...style }}>
    {ICONS[name].map(([tag, a], i) => React.createElement(tag, { key: i, ...a }))}
  </svg>
);

/** A tick drawn on (strokeDashoffset), Lucide's check path. */
export const Tick: React.FC<{ p: number; size: number; color: string; stroke?: number }> = ({ p, size, color, stroke = 2.4 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ flex: "none", display: "block" }}>
    <path d="M20 6 9 17l-5-5" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
  </svg>
);

/** Margin's loading spinner (LoaderCircle), turned by t. */
export const Spinner: React.FC<{ t: number; size: number; color: string }> = ({ t, size, color }) => (
  <Icon name="loader" size={size} color={color} style={{ transform: `rotate(${t * 12}deg)` }} />
);

// ── Brand: the ink tile with its margin rule, and the name in Sentient Medium ──────────────────────────────────────
export const Mark: React.FC<{ size: number }> = ({ size }) => (
  <span style={{ display: "grid", placeItems: "center", width: size, height: size, borderRadius: size * (6 / 28), background: M.ink, flex: "none" }}>
    <span style={{ width: size * (3 / 28), height: size * 0.5, borderRadius: 99, background: M.onInk }} />
  </span>
);

// ── The icon rail (nav.tsx at 768 to 1023 px): the mark, then Home, Documents, Your data ──────────────────────────
export type Nav = "home" | "documents" | null;
export const RAIL = 72;
export const Rail: React.FC<{ on: Nav; h: number }> = ({ on, h }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: RAIL, height: h, boxShadow: `inset -1px 0 0 ${M.hair}`, background: M.bg }}>
    <div style={{ position: "absolute", left: 22, top: 16 }}><Mark size={28} /></div>
    {([["home", "house"], ["documents", "fileText"], [null, "shieldCheck"]] as [Nav, IconName][]).map(([id, icon], i) => {
      const active = id !== null && id === on;
      return (
        <div key={icon} style={{ position: "absolute", left: 14, top: 64 + i * 48, width: 44, height: 44, borderRadius: 12, display: "grid", placeItems: "center", background: active ? M.fill2 : "transparent" }}>
          <Icon name={icon} size={20} color={active ? M.ink : M.muted} />
        </div>
      );
    })}
  </div>
);

// ── Document kinds: all three reports are "other", the grey tint ──────────────────────────────────────────────────
export const KindTile: React.FC<{ size?: number; radius?: number; icon?: number }> = ({ size = 40, radius = 10, icon = 18 }) => (
  <span style={{ display: "grid", placeItems: "center", width: size, height: size, borderRadius: radius, background: M.tint.grey[0], flex: "none" }}>
    <Icon name="fileText" size={icon} color={M.tint.grey[1]} />
  </span>
);
export const KindDot: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
  <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: 99, background: M.tint.grey[1], flex: "none", ...style }} />
);

// ── Buttons (ui/button.tsx): 40 px, 11 px corners; ink is the main action. A press: 0.97, a step darker ─────────────
type Variant = "ink" | "outline" | "ghost" | "secondary";
export const Btn: React.FC<{ label?: string; icon?: IconName; iconRight?: IconName; variant?: Variant; size?: "xl" | "sm" | "icon"; press?: number; style?: React.CSSProperties; color?: string }> = ({
  label, icon, iconRight, variant = "ink", size = "xl", press = 0, style, color }) => {
  const bg = { ink: press > 0 ? M.inkHover : M.ink, outline: M.raised, ghost: "transparent", secondary: M.fill }[variant];
  const fg = color ?? { ink: M.onInk, outline: M.ink, ghost: M.inkSoft, secondary: M.ink }[variant];
  const h = size === "sm" ? 32 : 40;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: size === "sm" ? 6 : 8, height: h, width: size === "icon" ? 40 : undefined,
      padding: size === "icon" ? 0 : size === "sm" ? "0 10px" : "0 14px", borderRadius: 11, background: bg, color: fg, boxSizing: "border-box",
      border: `1px solid ${variant === "outline" ? M.edge : "transparent"}`, font: `500 ${size === "sm" ? 13 : 14}px ${SANS}`, whiteSpace: "nowrap", flex: "none",
      transform: `scale(${1 - 0.03 * press})`, ...style }}>
      {icon && <Icon name={icon} size={16} color={fg} />}
      {label}
      {iconRight && <Icon name={iconRight} size={14} color={fg} style={{ opacity: 0.6 }} />}
    </span>
  );
};

// ── The citation chip (citation-chip.tsx): white pill, hairline, the kind's dot, "Page 7 of Data Centers and Water" ─
export const Chip: React.FC<{ label: string; press?: number; style?: React.CSSProperties }> = ({ label, press = 0, style }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 28, padding: "0 10px", borderRadius: 99, border: `1px solid ${M.hair}`, boxSizing: "border-box",
    background: press > 0 ? `linear-gradient(${M.fill}, ${M.fill}), ${M.raised}` : M.raised, font: `500 13px ${SANS}`, color: M.ink, whiteSpace: "nowrap",
    verticalAlign: "0.1em", transform: `scale(${1 - 0.03 * press})`, ...style }}>
    <KindDot />{label}
  </span>
);
export const chipWidth = (label: string) => 10 + 8 + 6 + measure(label, `500 13px ${SANS}`) + 10 + 2;

// ── The document's state (doc-status.tsx) ───────────────────────────────────────────────────────────────────────
/** "Reading it…" with its turning spinner; `done` 0 to 1 turns it to "Ready to ask" with its tick written on. */
export const DocStatus: React.FC<{ t: number; done: number }> = ({ t, done }) => {
  const ready = done > 0;
  const [bg, fg] = ready ? M.tint.green : M.tint.grey;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, height: 24, padding: "0 10px", borderRadius: 99, background: bg, color: fg, font: `500 12.5px ${SANS}`, whiteSpace: "nowrap", flex: "none" }}>
      {ready ? <Tick p={done} size={14} color={fg} stroke={2.2} /> : <Spinner t={t} size={14} color={fg} />}
      {ready ? "Ready to ask" : "Reading it…"}
    </span>
  );
};

// ── The cursor (film 4's, Calwyn film 2 parts.tsx): its tip at (x, y); a press makes it 0.86 ────────────────────────
export const Cursor: React.FC<{ x: number; y: number; press?: number; opacity?: number }> = ({ x, y, press = 0, opacity = 1 }) => (
  <svg width={46} height={46} viewBox="0 0 24 24" style={{ position: "absolute", left: x - 4 * (46 / 24), top: y - 3 * (46 / 24), opacity,
    transform: `scale(${1 - 0.14 * press})`, transformOrigin: "7.7px 5.75px", filter: "drop-shadow(0 3px 6px rgba(28,26,21,0.3))" }}>
    <path d="M4 3l14 8-6.2 1.6L9 19z" fill="#ffffff" stroke="#1C1A15" strokeWidth={1.4} strokeLinejoin="round" />
  </svg>
);

// ── Type helpers ─────────────────────────────────────────────────────────────────────────────────────────────────
export const TITLE = `300 30px ${SERIF}`; // PageTitle: Sentient Light 30, -0.04em
export const PageTitle: React.FC<{ title: string; sub: React.ReactNode; action?: React.ReactNode }> = ({ title, sub, action }) => (
  <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 16 }}>
    <div>
      <div style={{ font: TITLE, letterSpacing: "-0.04em", lineHeight: 1.12, color: M.ink }}>{title}</div>
      <div style={{ marginTop: 3, font: `400 15.5px/1.45 ${SANS}`, color: M.inkSoft, display: "flex", alignItems: "center", gap: 6 }}>{sub}</div>
    </div>
    {action}
  </div>
);
