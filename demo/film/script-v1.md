# Margin demo film: "Four things Margin does"

Gate 1: script and beat sheet. Waiting for "Approve gate 1".

Made the way Calwyn's film 4 was made: one act, fresh React drawing of the real screens (no screen captures), four numbered points, each opened by a colour flood, timed to music bars, the voice says the why.

**The film in one sentence:** you give Margin three real government reports about AI data centres and water, and it reads them, answers in plain words, shows the exact page, and says so when the reports don't know.

**The example (real, not made up):** three US government PDFs in `demo/pdfs/` (see `SOURCES.md`), added to a local Margin with the real AI on 14 Dec 2026. Every answer, quote and page on screen is what Margin said, saved in `demo/answers.json`.

- *Data Centers and Water: Frequently Asked Questions*, Congressional Research Service R49057, July 2026, 42 pages
- *Data Centers and Their Energy Consumption: FAQ*, CRS R48646, May 2026, 20 pages
- *Best Practices Guide for Energy-Efficient Data Center Design*, DOE/NREL, July 2024, 48 pages

**Shape:** about 40 s, 1920×1080, 60 fps, 112 BPM (one beat 0.536 s). Open 8 beats, four points of 12-14 beats, close 6 beats, end card about 3 s. Feed versions (9:16, 4:5) with captions after the wide cut is approved.

**v2 (gate 4 note, 14 Dec):** point 01 lengthened from 12 to 14 beats so its 20-word summary lead reads at about 3 words a second; everything after it moved 2 beats later. The film is now 74 beats, 39.64 s (2379 frames at 60 fps): open 8, points 14, 14, 14 and 12, close 6, end card 6. The cue list for the sound gate is `cues.json`.

**v3 (gate 5, 14 Dec):** fitted to music B (measured 112.00 BPM, first downbeat at 0.006 s, no drift) and voice 2. Each line is placed so its anchor word lands on the beat where the picture shows it: “pages” with 110 landing (beat 9), “short version” with the summary lead starting to type (17), “The answer” with the answer's lead (33), “marked” with the highlight reaching “17 billion” (48), “instead of guessing” with “I couldn't find this in your documents.” (59.5). The read wasn't squeezed; the beats moved instead: the open is 12 beats (its line is 5 s), point 04 is 14 and the close 8, so the end card starts on beat 76, where the music resolves (two bars, 13 and 14, play twice). The film is 82 beats, 43.93 s (2636 frames). Times below are v3's.

## Beat sheet

| # | Time | Voice | Words on screen | What becomes what | The move | Sound |
|---|---|---|---|---|---|---|
| 0 | 0.0–6.4 | "Three government reports on AI and water. A hundred and ten pages." | Margin | Three PDF covers fan out on cream; the page count ticks up to 110 | Covers slide in one by one (expoOut, 14t), then "Margin" rises | Music in |
| 1 | 6.4–13.9 | "It reads every page, and writes you the short version." | **01** Reads it *for you* | The three covers drop into the documents list; each row's "Reading it…" ticks to ready; one row opens to its summary: "In short: The report estimates that public water systems supplied 97% of U.S. data centers’ on-site water needs as of 2025." | Blue flood; numeral types on and shrinks beside the heading; rows tick; summary lead types on | Duck under voice |
| 2 | 13.9–21.4 | "Ask in your own words. The answer comes from the reports, nothing else." | **02** Ask in *plain words* | Home's box types "How much water do US data centers use?"; the answer arrives: "About 17 billion gallons directly in 2023, according to one study." then "The same study estimated direct use at 5.6 billion gallons in 2014." with the chip "Page 7 of Data Centers and Water" | Green flood; cursor presses Ask; the three waiting steps tick; answer rises line by line | |
| 3 | 21.4–28.9 | "Every answer shows the page, with the exact words marked." | **03** See the *page* | The chip opens the sources panel at page 7; the yellow highlight sweeps across: "One study estimates that in 2023, U.S. data centers directly used approximately 17 billion gallons of water, compared with 5.6 billion gallons in 2014." | Amber flood; cursor presses the chip; the panel slides in; highlight sweeps left to right (the film's anchor move, landing on "17 billion") | Accent on the sweep |
| 4 | 28.9–36.4 | "And when the reports don't say, it tells you, instead of guessing." | **04** Never *guesses* | The box types "How much water does one ChatGPT question use?"; the answer: "I couldn't find this in your documents." then "What I searched": the three reports, each "I looked at every page", ticked | Violet flood; the three rows tick down in order | |
| 5 | 36.4–40.7 | "That's four. What will you ask first?" | | Everything clears to the empty Home box with its blinking cursor | Slow 4% push | Music resolves |
| 6 | 40.7–43.9 | | Margin. Ask your paperwork anything. | End card on cream | "Margin" rises, line fades in | Last chord |

## True to the product

| On screen | Source |
|---|---|
| Summary lead "The report estimates that public water systems supplied 97%…" | `demo/answers.json` → docs[Data Centers and Water].overview.lead (page 8) |
| "About 17 billion gallons directly in 2023, according to one study." and the 2014 point | `demo/answers.json` → answers["How much water do US data centers use?"] |
| Quote and "Page 7 of Data Centers and Water" | same answer's citation; PDF page 7 (printed page 3); chip wording from `src/lib/ui/labels.ts` `chipLabel` |
| "I couldn't find this in your documents.", "What I searched", "I looked at every page" | `src/components/ask/answer-view.tsx` lines 17, 49, 57; answer status `not_found` in `demo/answers.json` |
| "Ask about your documents" (box placeholder), "Reading it…", "In short" | `src/components/ask/ask-composer.tsx` 14, `src/components/documents/doc-status.tsx`, `src/app/(app)/documents/[id]/page.tsx` 221 |
| Look: cream ground, warm ink, Sentient titles, Onest UI, yellow `mark.quote`, kind tints | `src/app/globals.css`, `src/lib/fonts/` |

Spare beat if one point needs replacing: "Why are data centers in Arizona a concern for water?" → "A 2026 study found 66 data centers completed or under construction in Central Arizona…" with the Colorado River quote (page 15).

## Decisions for you

1. **The four points** as above: reads it, plain words, the page, never guesses. (My pick; the "never guesses" beat is what sets Margin apart.)
2. **Sound** later, at gate 5: music and voice from ElevenLabs, as in film 4, priced before anything is spent.
3. **No mascot:** film 4 used Billu; Margin's flat illustrations could appear once, on the end card, if you'd like.
