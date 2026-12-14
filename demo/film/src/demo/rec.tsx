// The recordings on the timeline, after Calwyn's compositor: footage
// of the real app, plus what a screen recording can't give, a drawn pointer and a camera. Nothing positional is typed
// here: the pointer is where Playwright moved the mouse (timeline.json, from record.mjs) and the camera frames boxes
// measured in the page. A clip plays part of a take at a rate, so waits are cut down in the edit, not on camera.
import React from "react";
import { AbsoluteFill, Easing, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import timeline from "./timeline.json";

export type Box = { x: number; y: number; w: number; h: number; t?: number };
export type Take = { duration: number; cursor: [number, number, number][]; clicks: number[]; marks: Record<string, number>; boxes: Record<string, Box>; typing: [number, number][] };
export const TAKES = timeline as unknown as Record<string, Take>;
const W = 1920, H = 1080, FPS = 60;

/** A take's moment, by name: a mark, or a number of seconds. `+0.5` style offsets are added by the caller. */
export const mk = (take: string, name: string) => {
  const v = TAKES[take]?.marks[name];
  if (v === undefined) throw new Error(`no mark ${take}.${name}`);
  return v;
};
export const clickAt = (take: string, i: number) => TAKES[take].clicks[i < 0 ? TAKES[take].clicks.length + i : i];

/** A camera pose: where it looks (a measured box, a point, or the whole frame) and how close. */
export type Pose = { t: number; at?: string | [number, number]; scale: number; dx?: number; dy?: number };
export type Clip = { take: string; from: number; to: number; at: number; rate?: number; cam?: Pose[]; cursor?: boolean };

const camEase = Easing.bezier(0.45, 0, 0.2, 1);
function centre(take: string, p: Pose): [number, number] {
  if (!p.at) return [W / 2, H / 2];
  if (Array.isArray(p.at)) return p.at;
  const b = TAKES[take].boxes[p.at];
  if (!b) throw new Error(`no box ${take}.${p.at}`);
  return [b.x + b.w / 2 + (p.dx ?? 0), b.y + b.h / 2 + (p.dy ?? 0)];
}
/** The pose at take time t: eased from the pose at or behind t to the next one ahead; scale moves in log space. */
export function poseAt(take: string, cam: Pose[] | undefined, t: number) {
  if (!cam?.length) return { x: W / 2, y: H / 2, scale: 1 };
  const first = cam[0], last = cam[cam.length - 1];
  if (t <= first.t) { const [x, y] = centre(take, first); return clampPose(x, y, first.scale); }
  if (t >= last.t) { const [x, y] = centre(take, last); return clampPose(x, y, last.scale); }
  let i = 0;
  while (cam[i + 1].t <= t) i++;
  const a = cam[i], b = cam[i + 1];
  const k = camEase((t - a.t) / Math.max(0.001, b.t - a.t));
  const [ax, ay] = centre(take, a), [bx, by] = centre(take, b);
  const scale = Math.exp(Math.log(a.scale) + (Math.log(b.scale) - Math.log(a.scale)) * k);
  return clampPose(ax + (bx - ax) * k, ay + (by - ay) * k, scale);
}
/** Never past the edge of the page. */
function clampPose(x: number, y: number, scale: number) {
  const hw = W / 2 / scale, hh = H / 2 / scale;
  return { x: Math.min(W - hw, Math.max(hw, x)), y: Math.min(H - hh, Math.max(hh, y)), scale };
}

/** Where the mouse was at take time t. */
export function cursorAt(take: string, t: number): [number, number] {
  const c = TAKES[take].cursor;
  if (t <= c[0][0]) return [c[0][1], c[0][2]];
  for (let i = 1; i < c.length; i++) {
    if (c[i][0] >= t) {
      const [t0, x0, y0] = c[i - 1], [t1, x1, y1] = c[i];
      const k = (t - t0) / Math.max(1e-6, t1 - t0);
      return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k];
    }
  }
  const l = c[c.length - 1];
  return [l[1], l[2]];
}

/** The pointer, macOS-sized: an ink arrow with a white rim, its tip at (x, y); it dips to 0.86 on a click. */
const Pointer: React.FC<{ x: number; y: number; dip: number }> = ({ x, y, dip }) => (
  <svg width={26} height={34} viewBox="0 0 17 22" style={{ position: "absolute", left: x - 2.5 * (26 / 17), top: y - 1.5 * (34 / 22), transform: `scale(${dip})`, transformOrigin: "4px 2px",
    filter: "drop-shadow(0 1px 2px rgb(28 26 21 / 0.35))", overflow: "visible" }}>
    <path d="M2.5 1.5 L2.5 17.2 L6.6 13.6 L9 19.9 L12 18.7 L9.5 12.6 L14.8 12.3 Z" fill="#1C1A15" stroke="#fff" strokeWidth={1.4} strokeLinejoin="round" />
  </svg>
);

export const srcTime = (c: Clip, local: number) => c.from + (local / FPS) * (c.rate ?? 1);
export const clipLen = (c: Clip) => (c.to - c.from) / (c.rate ?? 1);

/** One clip, its footage under the camera with the pointer in the page's space (so it is framed with the page). */
export const ClipView: React.FC<{ c: Clip; local: number }> = ({ c, local }) => {
  const t = srcTime(c, local);
  const cam = poseAt(c.take, c.cam, t);
  const [px, py] = cursorAt(c.take, t);
  const since = Math.min(...TAKES[c.take].clicks.map((k) => (t >= k ? t - k : Infinity)));
  const dip = since <= 0.14 ? interpolate(since, [0, 0.05, 0.14], [1, 0.84, 1]) : 1;
  return (
    <AbsoluteFill style={{ background: "#FBFAF6", overflow: "hidden" }}>
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${W / 2}px, ${H / 2}px) scale(${cam.scale}) translate(${-cam.x}px, ${-cam.y}px)`, willChange: "transform" }}>
        <OffthreadVideo src={staticFile(`rec/${c.take}.mp4`)} startFrom={Math.round(c.from * FPS)} playbackRate={c.rate ?? 1} muted
          style={{ position: "absolute", left: 0, top: 0, width: W, height: H }} />
        {c.cursor !== false && <Pointer x={px} y={py} dip={dip} />}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** The clips, each in its own Sequence so its footage is seeked from its first frame. */
export const Clips: React.FC<{ clips: Clip[]; offset: number }> = ({ clips, offset }) => (
  <>
    {clips.map((c, i) => {
      const from = Math.round((c.at - offset) * FPS);
      const len = Math.round(clipLen(c) * FPS);
      return (
        <Sequence key={i} from={from} durationInFrames={len} name={`${c.take} ${c.from.toFixed(1)}–${c.to.toFixed(1)}`}>
          <Local c={c} />
        </Sequence>
      );
    })}
  </>
);
const Local: React.FC<{ c: Clip }> = ({ c }) => <ClipView c={c} local={useCurrentFrame()} />;
