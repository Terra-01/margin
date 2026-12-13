# Margin illustrations

Direction: 3 — flat-grain (see docs/art-directions/PROMPTS.md), re-generated with a fully transparent background so each image works on light and dark screens. All 12 made with ChatGPT image generation in one chat, 2026-12-13. Downloaded as RGBA PNG; anything over 1280px on the long side scaled down with `sips -Z 1280`, then to 1024px with `sips -Z 1024`. Every file was checked: corner pixels are fully transparent (alpha 0) and 42–72% of pixels are fully transparent.

**Night versions (public/art/dark/).** Each picture has a dark-theme twin of the same name, made by `node scripts/art-dark.mjs` (sharp, already a Next dependency). It moves only the low-saturation neutrals, along one line: near-black ink becomes the dark theme's ink (#ECE9E3) and cream paper becomes a dark warm panel (#2A2823), so grain and soft edges carry over and solid ink shapes read as light ones. Sage, dusty blue and the yellow highlight keep their hue (sage and blue about 10% darker, yellow at full light so it still glows); alpha is kept. `Art` (src/components/art.tsx) renders both and the `.dark` class shows one; both stay lazy, so only the visible one loads. Re-run the script after changing or adding a picture.

**Alpha cleanup (2026-12-13).** The same script checks each picture for haze: pixels with alpha under 60 that are more than 3px from anything solid. home-start.png had it over 33% of the picture (a faint box and glow behind the objects) and was cleared to alpha 0; every other picture has under 2%, which is anti-aliasing and intended soft detail, and was left alone. home-start.png was also cropped to its objects (1024 × 682 → 1024 × 384) so the strip can span a phone's column.

Shared style line (the PROMPTS.md flat-grain line, with the cream background swapped for transparency and the grain kept on the shapes; aspect varies per image):

> modern flat editorial vector spot illustration, bold simple geometric shapes, limited palette of warm near-black ink #1C1A15 on a fully TRANSPARENT background (PNG with alpha channel: no backdrop, no background colour, no paper square, no shadow plate), soft sage green and soft dusty blue tints, plus one small highlighter-yellow #F5D547 accent; subtle print grain / noise texture on the shapes themselves, slight flat offset shadows, crisp edges, contemporary premium SaaS editorial feel, not childish, not cartoonish. No text, letters, numbers or symbols anywhere (pages show only abstract horizontal lines). No logos, no people, no faces. Single centered subject with generous empty space around it.

Follow-up prompts (all but the first) start with this prefix:

> Create a new image in exactly the same style as the previous images (match the last one: dusty blue line bars, one yellow bar, solid near-black main object with grain, sage green surfaces, dusty blue flat offset shadow), again with a fully TRANSPARENT background (PNG with alpha).

In the prompts below, `{STYLE}` is the style line and `{PREFIX}` is that prefix. The prompts are otherwise exact.

## landing-hero.png

- **Screen / placement:** Landing page hero
- **Alt text:** A stack of business papers in a tray, the top page lifted with one line highlighted in yellow and a speech bubble pointing at it.
- **Size:** 1024 × 682 px
- **Alpha:** yes (transparent background)
- **Prompt:**

> Create an image with a fully TRANSPARENT background (PNG with alpha). Subject: a neat stack of business papers (a lease, an insurance policy) with one page lifted slightly above the stack showing a single line highlighted in yellow, and a small speech bubble beside it with a short pointer aimed at that highlighted line. Style: {STYLE} Landscape 3:2.

Revision (one round, this is the version used):

> Close, but please revise it to match my reference style more closely, keeping the TRANSPARENT background (PNG with alpha). In the reference: page lines are short thick rounded bars in soft dusty blue (not black), with exactly one bar in highlighter yellow #F5D547; only 3 to 4 bars per page; the pages are cream with a thin crisp near-black outline; the main solid object (here the bottom of the stack or a folder holding it) is a solid filled near-black #1C1A15 shape with fine grain; secondary surfaces are soft sage green; the flat offset shadow is a soft dusty blue shape directly under the object; three short yellow burst marks above the highlighted line. Fewer wobbly outlines, calmer and more geometric. Same subject, landscape 3:2, no text, no people.

## sign-in.png

- **Screen / placement:** Sign-in and sign-up side panel
- **Alt text:** A closed folder with a padlock and a key resting on top.
- **Size:** 819 × 1024 px
- **Alpha:** yes (transparent background)
- **Prompt:**

> Create a new image in exactly the same style as the previous images (match the last one: dusty blue line bars, one yellow bar, solid near-black main object with grain, sage green surfaces, dusty blue flat offset shadow), again with a fully TRANSPARENT background (PNG with alpha). Subject: a closed document folder lying flat, with a small padlock on its clasp and a small key resting on top of the folder, conveying that only you can open it. Style: {STYLE} Portrait 4:5.

## home-start.png

- **Screen / placement:** Home, getting-started list
- **Alt text:** A page going into a tray, a short summary card, and a speech bubble with a page behind it.
- **Size:** 1024 × 384 px (cropped from 1024 × 682, and haze cleared; see above)
- **Alpha:** yes (transparent background)
- **Prompt:**

> {PREFIX} Subject: three small objects in a gentle left-to-right row, evenly spaced, like three steps: on the left a single page sliding into a low open document tray; in the middle a short summary card with three line bars; on the right a speech bubble with a page peeking out behind it. Style: {STYLE} Landscape 3:2.

## documents-empty.png

- **Screen / placement:** Documents page, empty state
- **Alt text:** An empty document tray with one page arriving from above.
- **Size:** 1024 × 1024 px
- **Alpha:** yes (transparent background)
- **Prompt:**

> {PREFIX} Subject: an empty, tidy document tray (a low open letter tray, solid near-black outside, sage green inside) waiting for its first document, with a single sheet of paper (three bars: blue, yellow, blue) gently arriving from above toward it, a few faint curved motion marks between them and three short yellow burst marks above the page. Style: {STYLE} Square 1:1.

## reading.png

- **Screen / placement:** Reading steps card (document being read)
- **Alt text:** A page with a magnifying glass moving along its lines and a small check mark.
- **Size:** 1024 × 1024 px
- **Alpha:** yes (transparent background)
- **Prompt:**

> {PREFIX} Subject: a single upright page being read carefully: a magnifying glass (near-black rim, pale sage lens) moving along its line bars, the bars it has already passed are gently underlined, and a small round sage-green badge with a simple check tick at the page's corner showing progress. Style: {STYLE} Square 1:1.

## couldnt-read.png

- **Screen / placement:** Document could not be read state
- **Alt text:** A blurry, skewed photocopy beside a clean, crisp page.
- **Size:** 1024 × 1024 px
- **Alpha:** yes (transparent background)
- **Prompt:**

> {PREFIX} Subject: two pages side by side: on the left a blurry, slightly skewed, smudged photocopy-like page with fuzzy grey uneven line bars and a soft greyish tint, tilted at an angle; on the right a clean, crisp, upright page with neat dusty blue line bars and one yellow bar. Style: {STYLE} Square 1:1.

## answer-not-found.png

- **Screen / placement:** Answer: "I couldn't find this"
- **Alt text:** An open folder of searched pages with an empty dashed box and a magnifying glass.
- **Size:** 1024 × 1024 px
- **Alpha:** yes (transparent background)
- **Prompt:**

> {PREFIX} Subject: an open solid near-black folder with a few cream pages fanned out as if carefully searched, a small empty dashed-outline rectangle on the top page where the answer would be, and a magnifying glass (near-black rim, pale sage lens) resting nearby against the folder. Style: {STYLE} Square 1:1.

## your-data.png

- **Screen / placement:** Your data page, top card
- **Alt text:** A small lockbox holding documents, with a key lying outside it.
- **Size:** 1024 × 682 px
- **Alpha:** yes (transparent background)
- **Prompt:**

> {PREFIX} Subject: a small sturdy lockbox (a compact safe, solid near-black with grain) with its lid slightly open, a few cream pages with line bars visible tucked safely inside, and a single small key lying on the ground outside it, to one side. Style: {STYLE} Landscape 3:2.

## deleted-gone.png

- **Screen / placement:** Receipt dialog after deleting
- **Alt text:** A page breaking into small squares that drift away, leaving a small receipt.
- **Size:** 1024 × 1024 px
- **Alpha:** yes (transparent background)
- **Prompt:**

> {PREFIX} Subject: a single page dissolving: its top-right part breaks apart into small square pieces that drift away upward and fade out, and below it a small, neat receipt slip with a zigzag torn bottom edge and a few short line bars remains, as calm proof that the page is gone. Style: {STYLE} Square 1:1.

## not-found.png

- **Screen / placement:** Not-found (404) page
- **Alt text:** An empty folder beside a signpost pointing back toward a small house.
- **Size:** 1024 × 1024 px
- **Alpha:** yes (transparent background)
- **Prompt:**

> {PREFIX} Subject: an empty, flat open folder (solid near-black with grain, sage green inside) with nothing in it, and beside it a small wooden-style signpost (near-black post) with one blank plank shaped like an arrow pointing back the way you came, toward a tiny simple house shape in the distance. Calm, not sad. Style: {STYLE} Square 1:1.

## error.png

- **Screen / placement:** Error pages
- **Alt text:** A small printer with a jammed page being freed by tweezers.
- **Size:** 1024 × 1024 px
- **Alpha:** yes (transparent background)
- **Prompt:**

> {PREFIX} Subject: a small compact desktop printer (solid near-black body with grain, sage green paper tray) with a page jammed and slightly crumpled at its output slot, and a pair of tweezers (floating on their own, no hands) gently pulling the page free. Calm and fixable, not alarming. Style: {STYLE} Square 1:1.

## limit-reached.png

- **Screen / placement:** Limit reached notes
- **Alt text:** A tidy desk at evening with a closed folder, an hourglass and a crescent moon.
- **Size:** 1024 × 682 px
- **Alpha:** yes (transparent background)
- **Prompt:**

> {PREFIX} Subject: a tidy little desk scene at evening, work done for the day: a low desk surface with a closed solid near-black folder resting on it, a small hourglass beside it with its sand settled, and a small crescent moon shape floating above (the moon is the one yellow accent), suggesting come back tomorrow. Quiet, restful. Style: {STYLE} Landscape 3:2.
