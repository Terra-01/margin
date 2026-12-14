import React from "react";
import { AbsoluteFill, Composition } from "remotion";
import { FILM_FRAMES, Film, FilmAt, FilmMusic, STILLS, Still, useFonts } from "./film";
import { M, SANS } from "./kit";
import { DEMO_FRAMES, Demo, DemoMusic, DemoVoice, DemoWithSound } from "./demo/demo";

/** Gate 2's board: every reference frame, small, with its time and what is said over it. */
const COLS = 3, TW = 600, TH = 338, GAP = 30, CAP = 74;
const BOARD_W = COLS * TW + (COLS + 1) * GAP;
const BOARD_H = Math.ceil(STILLS.length / COLS) * (TH + CAP + GAP) + GAP;
const Board: React.FC = () => (
  <AbsoluteFill style={{ background: "#f3f1ea" }}>
    {STILLS.map((s, i) => (
      <div key={s.id} style={{ position: "absolute", left: GAP + (i % COLS) * (TW + GAP), top: GAP + Math.floor(i / COLS) * (TH + CAP + GAP), width: TW }}>
        <div style={{ width: TW, height: TH, overflow: "hidden", position: "relative", boxShadow: `0 0 0 1px ${M.hair}` }}>
          <div style={{ width: 1920, height: 1080, transform: `scale(${TW / 1920})`, transformOrigin: "0 0", position: "absolute" }}><FilmAt T={s.T} /></div>
        </div>
        <div style={{ marginTop: 10, font: `500 17px ${SANS}`, color: M.ink }}>{s.id} · {(s.T / 30).toFixed(1)} s · {s.title}</div>
        {s.voice && <div style={{ marginTop: 4, font: `400 15px ${SANS}`, color: M.inkSoft }}>“{s.voice}”</div>}
      </div>
    ))}
  </AbsoluteFill>
);
const BoardStill: React.FC = () => {
  useFonts();
  return <Board />;
};

export const Root: React.FC = () => (
  <>
    <Composition id="margin-film-silent" component={Film} durationInFrames={FILM_FRAMES} fps={60} width={1920} height={1080} />
    <Composition id="margin-film-music" component={FilmMusic} durationInFrames={FILM_FRAMES} fps={60} width={1920} height={1080} />
    {STILLS.map((s) => (
      <Composition key={s.id} id={`ref-${s.id}`} component={Still} defaultProps={{ T: s.T }} durationInFrames={1} fps={60} width={1920} height={1080} />
    ))}
    {/* The ViralLens demo (src/demo): the walkthrough of the real app, then the decision. Stills come from this one. */}
    <Composition id="margin-demo-silent" component={Demo} durationInFrames={DEMO_FRAMES} fps={60} width={1920} height={1080} />
    <Composition id="margin-demo" component={DemoWithSound} durationInFrames={DEMO_FRAMES} fps={60} width={1920} height={1080} />
    <Composition id="margin-demo-voice" component={DemoVoice} durationInFrames={DEMO_FRAMES} fps={60} width={1920} height={1080} />
    <Composition id="margin-demo-music" component={DemoMusic} durationInFrames={DEMO_FRAMES} fps={60} width={1920} height={1080} />
    <Composition id="ref-board" component={BoardStill} durationInFrames={1} fps={60} width={BOARD_W} height={BOARD_H} />
  </>
);
