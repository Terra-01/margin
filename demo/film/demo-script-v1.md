# Margin demo for ViralLens: walkthrough and the decision

Gate 1: approved 14 Dec 2026 ("Approve gate 1"), with the 2:00 cut below.

What the brief asks for: "A demo video: a short demo, then the one decision you'd defend hardest." So this is a walkthrough, not a trailer: Alex talks through the product one user need at a time, using real US government reports, then defends one decision.

- **Picture:** real recordings of Margin running locally with the real AI (Playwright at 1920×1080, then cursor, zooms and captions added in Remotion). Redrawn screens only where something needs explaining (the problem, privacy, and the decision).
- **Voice:** Alex (eleven_v4), clearly above the music: music about 20 dB under the voice, ducking further under each line; measured before it's approved.
- **Length:** about 2:00. 1920×1080, 60 fps.
- **Documents:** in `demo/pdfs/` (`SOURCES.md`, `SOURCES-2.md`): CRS R49057 *Data Centers and Water* (42 pages), CRS R48646 *Data Centers and Their Energy Consumption* (the Aug 2025 edition, 14 pages, then the May 2026 edition, 20 pages, as its newer copy), DOE *Best Practices Guide for Energy-Efficient Data Center Design* (48 pages, full of tables).
- **Every answer shown is real:** recorded on 14 Dec 2026, saved in `demo/demo-answers.json`. The recording will re-run the same questions live; if an answer's wording differs, the voice line is adjusted, never the answer.

## Beat sheet (v2: the approved 2:00 cut)

Approved at gate 1 with: about 2:00 (tables and privacy one sentence each), sign-up shown as the real landing page and "Get started" then a cut into the app, music as a quiet bed about 20 dB under the voice.

| # | Time | Voice (Alex) | On screen | Picture |
|---|---|---|---|---|
| 0 | 0:00–0:08 | "Contracts, policies, reports. The answer you need is in there somewhere. Margin lets you ask in plain words." | A stack of documents, one line highlighted, then "Margin" | Redrawn |
| 1 | 0:08–0:22 | "Here are three US government reports on AI data centers and water: a hundred and four pages, full of tables. Anyone can sign up and add files, and Margin reads every page." | Landing → Get started → documents list, three uploads, "Reading it…" to ready | Real |
| 2 | 0:22–0:33 | "Most of what we keep was written by someone else, so each one gets a short summary and questions to start with." | Water report summary: "The report says an estimated 97% of U.S. data centers’ on-site water needs came from municipal water systems as of 2025." Terms, suggested questions | Real |
| 3 | 0:33–0:52 | "Ask the way you'd say it. Every point shows its page, with the exact words marked, even when the answer sits in a table." | "How much water do US data centers use?" → "About 17 billion gallons directly in 2023, according to one estimate." → Page 7 chip → panel, quote highlighted; then quick cut: "Which bill offers a tax credit for water recycling at data centers?" → "Three bills propose a 30% investment tax credit…" with the bills table row, page 32 | Real |
| 4 | 0:52–1:02 | "When the reports don't say, Margin tells you. A wrong answer is worse than none." | "How much water does one ChatGPT question use?" → "I couldn't find this in your documents." → "What I searched" | Real |
| 5 | 1:02–1:20 | "The 2025 edition of this report says up to 12% of US electricity by 2028. Add the newer edition, and the old copy stops answering. The new one doesn't give that number, so Margin says so." | "Up to 12% by 2028, according to some projections." (page 4, old copy) → add newer copy → same question → "I couldn't find this in your documents." → Copies: newest used for answers, older kept for records | Real |
| 6 | 1:20–1:32 | "Your documents are yours alone, and the AI stores nothing. Delete means gone, quotes in past answers included, with a receipt." | Your data glimpse → delete "Data Centers and Water" → receipt "“Data Centers and Water” is gone." | Real |
| 7 | 1:32–1:57 | "The decision I'd defend hardest: verified quotes, or no answer. Before anything is shown, every quote is checked word for word against the page it cites. If none can be proven, Margin asks once more, then says it couldn't find it. Sometimes a guess would have been right. For decisions people act on, I'd make that trade every time." | "Verified quotes, or no answer" → a draft's quotes checked against the page → one fails and drops → "I couldn't find this" → `quoteIsInPassage`, `src/lib/domain/text.ts` | Redrawn explainer |
| 8 | 1:57–2:02 | | Margin, the repo link | End card |

## Decisions for you

1. **Sign-up:** locally Clerk is off, so the recording can't show a real sign-up form. Options: show the landing page and "Get started", then cut to the app (my pick), or record sign-up on the deployed site with you signing in.
2. **Length:** about 2:50 for all six needs plus the decision. A tighter 2:00 cut would drop the tables beat into one sentence and shorten the privacy beat.
3. **Music:** quiet bed (music B at about −20 dB under the voice) or no music at all under the walkthrough, with music only on the open and the end card.
