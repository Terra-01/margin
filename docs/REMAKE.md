# Margin remake in Calwyn's style

The brief every remake pass works from. Calwyn lives at `/Users/terra/Developer/Calwyn` (read only: copy values and patterns from it, never edit it).

## Never change (product promises)
- Every claim shown cites a page, and every quote passes `quoteIsInPassage` before it is stored or shown.
- Every query filters by `userId` (`withUser`, `requireUserId`). Hard delete only.
- Limits in `src/lib/limits.ts` and `src/lib/usage.ts` stay; only their wording and display change.
- No API, database or AI prompt changes unless a pass says so. This is a look, words and flow remake.

## Look (copy from Calwyn)
Source of truth: `Calwyn/docs/DESIGN-SYSTEM.md`, `Calwyn/src/app/globals.css` (the `.calm` block, lines ~641-905, radii ~2362, control layer ~2633), `Calwyn/docs/design-calm/`.
- One cream ground `--c-bg`; cards are `--c-panel` with one `--c-hair` hairline; the page is flat, only floating things get shadows (`--sh-sm/md/lg`). Warm inks (hue 85-95), a separately tuned dark set.
- Fonts: titles in Sentient Light 300, -0.04em, 30px (28px phone); everything else and every number in Onest 400/500/600. Copy the font files unmodified from `Calwyn/src/lib/fonts/` (Sentient's licence forbids converting them).
- Primary action is ink. Blue only for focus and picked states. Buttons are 40px rectangles with 11px corners (44px under a finger), never pills; press scales to 0.97; rows fill instead of scaling. Fields: white, `--c-edge`, ink inset on focus. One dark button per view.
- Radii: tag 5, row 10, control 11, popup 12, card 16, dialog 20, sheet 24.
- Shell: inset sidebar 16rem on the same cream ground at 1024px+; top bar plus tab bar under 768px. Sticky page head that condenses over a blurred bar. Content rail 720px (reading) or 1,040px (lists); Home is a centred 680px column.
- Toasts: ink pill, bottom centre, short past-tense receipt, Undo where reversible.
- Dialogs: centred on a computer, bottom sheet under 768px.
- Motion: `--c-ease-out cubic-bezier(0.23,1,0.32,1)`, menus 180ms, dialogs 220ms, sheets 340ms on the drawer curve, nothing over 300ms except sheets, only transform and opacity, full reduced-motion support. No route or mount animations.
- Icons: Lucide, stroke 1.8, 15-16px. Empty states: one ink line drawing, one heading, one line, one ink button.
- Not copied: Billu (Calwyn's mascot) and Calwyn's paintings. Margin is its own product.
- Illustrations (chosen 2026-12-13 from docs/art-directions): flat editorial with grain. Bold simple shapes, ink plus soft sage and blue tints and one highlighter-yellow accent, fine print grain, transparent background, objects only (no people, no text). Files in public/art with MANIFEST.md (prompts and placements). At most one per screen, never above the page title, rendered with next/image.

### Margin's own meanings inside Calwyn's look
- Yellow `mark.quote` stays: it is how a person sees the exact words an answer came from.
- Document kinds become Calwyn's soft group tints (pills and small tiles only): lease blue, insurance green, contract amber, handbook violet, other grey.

## Words (simple enough for anyone)
Calwyn's voice: plain and warm, Margin speaks as "I", sentence case, short sentences, one clear headline per page, buttons say exactly what they do ("Ask", "Add this document", "Delete this lease", "Keep it"). No em dashes in anything a person reads. Never "Something went wrong".

| Today | Becomes |
|---|---|
| version, v2, replacement | copy, "newer copy", "older copy" |
| amendment | change (e.g. "a side letter that changes it") |
| passage | part, or the page ("Page 4") |
| overview | summary |
| processing, Reading | "Reading it…" with named steps |
| Explain this | Explain in plain words |
| Deletion receipt | Receipt |
| Search in | Ask about |

A copy check (`scripts/copy-check.mjs`, run in `npm run lint`) fails on these words and on em dashes in user-visible strings, like Calwyn's `scripts/surface-copy-policy.mjs`.

## Flows
- Home is the way in: greeting, one box ("Ask about your documents"), what needs you, recent questions. With no documents, Home is a guided first run.
- First run, in named steps with Back and "Not now": 1 Add your first document, 2 Read its summary, 3 Ask your first question, 4 See where the answer came from. Home shows "You stopped part-way, step 2 of 4 · Pick it up" if left.
- One decision per screen with a sensible default already chosen. What Margin guessed is shown as a yes/no ("This looks like a lease. Right?").
- Every press answers: pending label that names the work after 100ms, a receipt toast, Try again on failure. Long work shows named steps, a time ("About 30 seconds") and "You can leave. It carries on."
- Show the cost before acting: "Uses 1 of your 50 questions today."
- Limits always say five things: what is used up, what still works, when it comes back, what is kept, what to do now. The sidebar foot shows what is left in words.
- Errors say what happened, what is safe and one way out ("That's on our side. Your documents are safe." + Try again). Typed text is never lost. Add `error.tsx` and `global-error.tsx`.
- Confirm only what cannot be undone: a question title, one sentence of consequence, then "Delete this lease" and "Keep it" with the safe one focused.

## Passes
1. Foundations: tokens, fonts, primitives (button, field, card, dialog/sheet, toast, pills, meter, skeleton, empty state), shell (sidebar, page head, tab bar), motion, copy check.
2. Documents: list, add flow, reading steps, document page (summary, copies, changes), delete.
3. Asking: Home and first run, answer page, sources sheet, Explain, limits.
4. Edges: landing, sign-in, your data, receipts, not found, errors.
5. Check: every screen in the browser on a computer and a phone, e2e and unit tests updated, a fresh design review; fix and repeat until clean.
