// Calwyn's track (Calwyn src/components/primitives/track-classes.ts), copied as is.
// The segmented track's look (track.tsx, CO-4), apart from the client component so a server skeleton can draw a track in
// its place (the Applications list's loading screen).

/** The track itself: a control's height and corner, the deep fill, 3 px around the items. Shared with the skeletons that
 * draw one in its place. In the app the token carries the finger's 44 px (globals.css); the first run lives outside the
 * app's shell, where it is not set, so a phone or a coarse pointer says 44 in the fallback too. */
export const TRACK =
  "relative isolate flex h-[var(--control-height,2.5rem)] max-md:h-[var(--control-height,2.75rem)] pointer-coarse:h-[var(--control-height,2.75rem)] items-stretch rounded-[var(--control-radius,var(--c-radius-control,0.6875rem))] bg-[color:var(--c-deep,var(--c-wash))] p-[3px]";

/** An item: equal shares of the track, never narrower than its words. Until the marker has measured, the picked item
 * draws its own white surface (what the server's HTML shows); `data-marked` hands it to the marker (globals.css). Its
 * press reaches over the track's 3 px above and below (P-112), so a finger has the track's full 44 px: an empty
 * `::after` under the item's own content, where only the track's ground would otherwise take it. */
export const TRACK_ITEM =
  "after:absolute after:inset-x-0 after:-inset-y-[3px] after:-z-10 after:content-[''] relative inline-flex min-w-fit flex-1 items-center justify-center gap-1.5 rounded-[calc(var(--control-radius,var(--c-radius-control,0.6875rem))-3px)] px-3 text-[14px] font-medium whitespace-nowrap text-ink-soft outline-none transition-colors hover:text-ink focus-visible:[outline:var(--c-focus-outline,2px_solid_var(--c-blue))] focus-visible:outline-offset-1 disabled:pointer-events-none disabled:opacity-50 max-md:text-[15px] pointer-coarse:text-[15px] data-[state=active]:bg-[color:var(--c-raised)] data-[state=active]:text-ink data-[state=active]:shadow-[var(--sh-sm)] data-[state=on]:bg-[color:var(--c-raised)] data-[state=on]:text-ink data-[state=on]:shadow-[var(--sh-sm)] [&_svg:not([class*='size-'])]:size-4";
