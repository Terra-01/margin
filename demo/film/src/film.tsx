// The film, "Four things Margin does": one continuous piece at 112 BPM (a beat is 16.07 t), as film 4 was made. The
// open 12 beats; four points of 14 beats, each flooding out from the middle of the frame over the last in Margin's own tint, its
// numeral typed on and shrunk beside the heading two beats in; the close 8 beats back on cream; the end card 6 beats.
// Everything is a pure function of T (frames at 30; the timeline is 60 fps), so a still is the film at a moment.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import voice from "../public/sound/voice/voice.json";
import { M, inOut, measure, mix, prog } from "./kit";
import { Close, End, NUM_FONT, NX, NY, Open, Point01, Point02, Point03, Point04 } from "./shots";

export const BEAT = (30 * 60) / 112;
export const FLOOD = 12; // t for the next colour to fill the frame
export const LAND = 2 * BEAT; // the numeral lands, and the point's content starts, two beats after its flood begins
// v2 (gate 4 note): point 01 is 14 beats, not 12, so its 20-word summary lead can be read; everything after is 2 beats later.
// v3 (gate 5, fitted to voice 2 and music B): the open is 12 beats (its line is 5 s, "110" lands with "pages" on beat 9);
// point 04 is 14 beats and the close 8, so the end card starts on beat 76, bar 19, where the music resolves.
export const P = [12, 26, 40, 54].map((b) => b * BEAT);
export const CLOSE = 68 * BEAT, END = 76 * BEAT, TOTAL = 82 * BEAT;
export const FILM_FRAMES = Math.round(TOTAL * 2);
const CX = 960, CY = 500; // where each flood starts and the numeral is typed

const POINTS = [
  { n: "01", ground: M.flood.blue, El: Point01 },
  { n: "02", ground: M.flood.green, El: Point02 },
  { n: "03", ground: M.flood.amber, El: Point03 },
  { n: "04", ground: M.flood.violet, El: Point04 },
];

const circle = (T: number, from: number) => `circle(${prog(T, from, from + FLOOD, inOut) * 2300}px at ${CX}px ${CY}px)`;

/** The numeral: typed onto the new colour as it floods, then flown into its place beside the heading. */
const Numeral: React.FC<{ t: number; n: string }> = ({ t, n }) => {
  const shown = t < 8 ? "" : t < 10 ? n[0] : n;
  const f = prog(t, LAND - 12, LAND, inOut);
  const wait = 1 + 0.04 * prog(t, 8, LAND - 12, (x) => x); // it grows a little while it waits, so it is never still
  const size = mix(330 * wait, 84, f);
  const w = measure(n, `300 ${size}px Sentient`, -size * 0.024);
  return (
    <div style={{ position: "absolute", left: mix(CX - w / 2, NX, f), top: mix(CY - 330 * 0.66, NY, f), font: `300 ${size}px Sentient`,
      letterSpacing: -size * 0.024, color: M.ink, lineHeight: 1.2 }}>{shown}</div>
  );
};

const PointAt: React.FC<{ k: number; T: number }> = ({ k, T }) => {
  const { El, ground } = POINTS[k];
  return <El t={T - P[k] - LAND} ground={ground} />;
};

const Points: React.FC<{ T: number }> = ({ T }) => {
  const k = Math.max(0, P.filter((s) => T >= s).length - 1);
  const flooding = k > 0 && T < P[k] + FLOOD;
  return (
    <AbsoluteFill>
      {flooding && <PointAt k={k - 1} T={T} />}
      <AbsoluteFill style={k > 0 ? { clipPath: circle(T, P[k]) } : undefined}>
        <PointAt k={k} T={T} />
        {T - P[k] < LAND && <Numeral t={T - P[k]} n={POINTS[k].n} />}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Re-render once the fonts are in, so every measured word sits where the real face puts it (film 2's useFonts). */
export function useFonts() {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("fonts for layout"));
  useEffect(() => {
    document.fonts.ready.then(() => setTimeout(() => { setOk(true); continueRender(h); }, 50));
  }, [h]);
  return ok;
}

/** The film at T. */
export const FilmAt: React.FC<{ T: number }> = ({ T }) => (
  <AbsoluteFill style={{ background: M.bg, overflow: "hidden" }}>
    {T < P[0] + FLOOD && <Open t={T} />}
    {T >= P[0] && T < CLOSE + FLOOD && (
      <AbsoluteFill style={T < P[0] + FLOOD ? { clipPath: circle(T, P[0]) } : undefined}><Points T={T} /></AbsoluteFill>
    )}
    {T >= CLOSE && T < END && <AbsoluteFill style={{ clipPath: circle(T, CLOSE) }}><Close t={T - CLOSE} /></AbsoluteFill>}
    {T >= END && <End t={T - END} />}
  </AbsoluteFill>
);

export const Film: React.FC = () => {
  useFonts();
  return <FilmAt T={useCurrentFrame() / 2} />;
};

// ── Gate 5, the sound: music B cut at bar lines (sound/music.py) and voice 2's six lines (sound/cut.py, place.py) ──────
const MUSIC_GAIN = Math.pow(10, -1.5 / 20); // the cut take at −13.2 LUFS brought to about −14.7, under a −16 LUFS read
/** How far the music is dipped at s (0 to 1): in over 0.15 s before each line, out over 0.3 s after it. */
const duck = (s: number) => Math.max(0, ...voice.lines.map((l) => Math.min(prog(s, l.at - 0.15, l.at), 1 - prog(s, l.end, l.end + 0.3))));
/** The film with its sound: the music dipped 8 dB under each line, no effects. */
export const FilmMusic: React.FC = () => (
  <AbsoluteFill>
    <Film />
    <Audio src={staticFile("sound/music.wav")} volume={(f) => MUSIC_GAIN * Math.pow(10, (-8 * duck(f / 60)) / 20)} />
    {voice.lines.map((l) => (
      <Sequence key={l.file} from={Math.round(l.at * 60)} name={l.text}>
        <Audio src={staticFile(`sound/voice/${l.file}`)} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

/** A still of the film at T, for the reference frames. */
export const Still: React.FC<{ T: number }> = ({ T }) => {
  useFonts();
  return <FilmAt T={T} />;
};

// ── Gate 2: the reference frames (one a shot, two for each change), and what is said over each ───────────────────────
const L = (k: number, t: number) => P[k] + LAND + t;
export const STILLS: { id: string; T: number; title: string; voice: string }[] = [
  { id: "00-open", T: 11 * BEAT, title: "the reports, the pages, Margin", voice: "Three government reports on AI and water. A hundred and ten pages." },
  { id: "01-before", T: L(0, 20), title: "01 · reading, row by row", voice: "It reads every page," },
  { id: "01-after", T: L(0, 150), title: "01 · its summary", voice: "and writes you the short version." },
  { id: "02-join", T: P[1] + 16, title: "the join: green floods out, 02 typed on", voice: "" },
  { id: "02-before", T: L(1, 40), title: "02 · the question, Ask pressed", voice: "Ask in your own words." },
  { id: "02-wait", T: L(1, 68), title: "02 · its three steps", voice: "" },
  { id: "02-after", T: L(1, 186), title: "02 · the answer and its page", voice: "The answer comes from the reports, nothing else." },
  { id: "03-before", T: L(2, 16), title: "03 · the chip pressed", voice: "Every answer shows the page," },
  { id: "03-after", T: L(2, 150), title: "03 · the page, the words marked", voice: "with the exact words marked." },
  { id: "04-before", T: L(3, 40), title: "04 · a question they can't answer", voice: "And when the reports don't say," },
  { id: "04-after", T: L(3, 150), title: "04 · what it searched", voice: "it tells you, instead of guessing." },
  { id: "05-close", T: CLOSE + 66, title: "the close: Home, empty", voice: "That's four. What will you ask first?" },
  { id: "06-end", T: END + 60, title: "the end card", voice: "" },
];
