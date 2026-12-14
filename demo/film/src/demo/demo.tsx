// The walkthrough for ViralLens (about 1:50), timed to narration take 1: "margin-demo" with its sound,
// "margin-demo-silent" without, and "margin-demo-voice" / "margin-demo-music" (sound only) to measure the mix.
// Beats 1 to 6 are real recordings of Margin (record.mjs), cut and framed by the edit in edit.ts; beats 0, 7 and 8
// are redrawn (drawn.tsx). Over the real beats, a short label names the need each one answers, in Margin's type.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { M, SERIF, expoOut, inOut, prog } from "../kit";
import { useFonts } from "../film";
import { DemoOpen, Decision, EndCard } from "./drawn";
import { BEATS, CLIPS, LABELS, TOTAL } from "./edit";
import { Clips } from "./rec";
import cues from "./voice-cues.json";

export const DEMO_FRAMES = Math.round(TOTAL * 60);

/** A label naming the need, low on the left, rising in and fading out. At most 300 px of text wide: framed at 1 the
 *  corner is the app's account box, and framed closer the page's column starts right of it, so it never covers the app. */
const Label: React.FC<{ s: number; text: string; len: number }> = ({ s, text, len }) => {
  const a = prog(s, 0, 0.55, expoOut), z = 1 - prog(s, len - 0.4, len, inOut);
  return (
    <div style={{ position: "absolute", left: 48, bottom: 48, opacity: Math.min(a, z), transform: `translateY(${(1 - a) * 18}px)` }}>
      <div style={{ background: M.raised, borderRadius: 18, padding: "16px 26px 18px", boxShadow: `0 0 0 1px ${M.hair}, ${M.shLg}`, font: `300 36px/1.18 ${SERIF}`, letterSpacing: "-0.02em",
        color: M.ink, maxWidth: 300, textWrap: "balance" }}>{text}</div>
    </div>
  );
};

/** The redrawn beats over the footage (nothing is drawn between 8 s and the decision). */
export const DemoAt: React.FC<{ s: number }> = ({ s }) => {
  const b = BEATS;
  if (s < b.walk) return <DemoOpen s={s} />;
  if (s >= b.decision && s < b.end) return <Decision s={s - b.decision} />;
  if (s >= b.end) return <EndCard s={s - b.end} />;
  return null;
};

// ── The sound: the narration's lines where the cues put them; music B as a quiet bed under them ────────────────────
// The voice is at -16 LUFS (sound/demo_sound.py) and the bed at -13.2 LUFS, so its gain is set against the voice: about
// 20 dB under it while a line plays, rising only to about 12 dB under in a gap longer than 1.5 s. It fades in over the
// landing page and out over the end card's last 3 s.
const VOICE_LUFS = -16;
const UNDER = -20, GAP_UNDER = -12, GAP = 1.5;
const bedDb = (lufsUnder: number) => VOICE_LUFS + lufsUnder - cues.music.lufs;
const speaks = cues.lines.map((l) => l.speaks as [number, number]);
/** 0 to 1: how far the bed has risen at s, inside a long gap (in 0.6 s after a line ends, out 0.6 s before the next). */
function rise(s: number) {
  let r = 0;
  for (let i = 0; i < speaks.length; i++) {
    const a = speaks[i][1], b = i + 1 < speaks.length ? speaks[i + 1][0] : Infinity;
    if (b - a <= GAP) continue;
    r = Math.max(r, Math.min(prog(s, a + 0.2, a + 0.8, inOut), b === Infinity ? 1 : 1 - prog(s, b - 0.7, b - 0.15, inOut)));
  }
  return r;
}
export const bedGain = (s: number) => {
  const db = bedDb(UNDER) + (bedDb(GAP_UNDER) - bedDb(UNDER)) * rise(s);
  const fade = prog(s, BEATS.walk, BEATS.walk + 2.5, (x) => x) * (1 - prog(s, TOTAL - 3, TOTAL - 0.05, (x) => x));
  return Math.pow(10, db / 20) * fade;
};
export const DemoSound: React.FC<{ voice?: boolean; music?: boolean }> = ({ voice = true, music = true }) => (
  <>
    {music && (
      <Sequence from={Math.round(BEATS.walk * 60)} name="music B (bed)">
        <Audio src={staticFile(cues.music.file)} volume={(f) => bedGain(BEATS.walk + f / 60)} />
      </Sequence>
    )}
    {voice && cues.lines.map((l) => (
      <Sequence key={l.from} from={Math.round(l.at * 60)} durationInFrames={Math.round((l.to - l.from) * 60)} name={l.text}>
        <Audio src={staticFile(cues.file)} startFrom={Math.round(l.from * 60)} endAt={Math.round(l.to * 60)} />
      </Sequence>
    ))}
  </>
);
export const DemoWithSound: React.FC = () => (
  <AbsoluteFill>
    <Demo />
    <DemoSound />
  </AbsoluteFill>
);
export const DemoVoice: React.FC = () => <DemoSound music={false} />;
export const DemoMusic: React.FC = () => <DemoSound voice={false} />;

/** The demo, frame by frame: the recordings in their Sequences, the drawn beats as functions of time, the labels. */
export const Demo: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const s = f / 60;
  return (
    <AbsoluteFill style={{ background: M.bg }}>
      <Clips clips={CLIPS} offset={0} />
      <DemoAt s={s} />
      {LABELS.map((l) => (
        <Sequence key={l.text} from={Math.round(l.at * 60)} durationInFrames={Math.round(l.len * 60)} name={`label: ${l.text}`}>
          <LabelAt l={l} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
const LabelAt: React.FC<{ l: { text: string; len: number } }> = ({ l }) => <Label s={useCurrentFrame() / 60} text={l.text} len={l.len} />;
