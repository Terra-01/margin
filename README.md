# Margin

Ask your paperwork anything, and get the page it came from.

Small business owners upload their leases, insurance policies, contracts and handbooks (PDF or Word), then ask questions in plain language. Every claim in an answer is cited, and every quote is checked word for word against the document before it's shown. If the documents don't answer the question, Margin says so instead of guessing. Answers always use the latest copy of a document, plus any changes (side letters, amendments), and deleting a document removes it everywhere.

Built for the ViralLens "Chat With Your Documents" brief. The brief's needs, and where each one lives:

| Need | How Margin meets it |
|---|---|
| A wrong answer is worse than none; show where it came from | Every quote must pass `quoteIsInPassage` or it is dropped. No verified quote means "not found". Every claim links to its page. |
| Documents stay private | Every query filters by the signed-in user's id. Files are only streamed to their owner. OpenAI calls use `store: false`. |
| Newer versions win | A newer copy retires the older one. Changes stay active on top of it, and the AI is told they override. |
| Long PDFs full of tables | Page-by-page extraction, passages split by heading, hybrid search. Tables are read as plain text (see Biggest risks). |
| Written by someone else | A cited summary per document, and "Explain in plain words", kept apart from cited answers. |
| Delete means gone | Hard delete of files, passages, copies and quotes in past answers, with a receipt. |

## Run it locally (no keys needed)

```bash
npm install
npm run dev:local
```

This starts an in-process Postgres with pgvector (PGlite, stored in `.data/`), applies the migrations, and runs `next dev`. Open the URL it prints. To use another port, run `npm run dev:local -- -p 3300`. It runs fully offline, even when `.env.local` holds real keys, so the end-to-end tests never touch real services. The one exception is `MARGIN_REAL_AI=1`, which keeps the OpenAI key for recording the demo; don't leave it set when running tests. Sample documents to try are in `tests/fixtures`.

Until you add keys, three local stand-ins are used. They only work in development, and a production build refuses to run without the real services (`assertConfigured` in `src/lib/env.ts`).

| Service | Without keys (development only) |
|---|---|
| Clerk | Everyone is a single "Local dev user" |
| OpenAI | An offline keyword matcher answers. Quotes are still checked, and the app says it's in offline mode |
| Cloudflare R2 | Files are stored in `.data/uploads` |

## Keys to add

Put real keys in `.env.local` (see `.env.example`); `.env` keeps the local PGlite URL for `dev:local` and the Prisma CLI. With keys in place, run the app against the real services with `npm run dev` (http://localhost:3200, so it stays clear of anything on 3000).

| Variable | Where to get it |
|---|---|
| `DATABASE_URL` | Neon → your project → Connection string (pooled is fine). pgvector is enabled by the first migration. |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | Clerk dashboard → API keys |
| `OPENAI_API_KEY` | OpenAI platform → API keys. Optional: `OPENAI_MODEL` (default `gpt-6.1-terra`) and `OPENAI_EMBEDDING_MODEL` (default `text-embedding-3-small`) |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET` | Cloudflare → R2 → create a private bucket, then an API token with Object Read & Write on it |

Then apply the database schema to Neon once, over the direct (unpooled) connection:

```bash
DATABASE_URL="<Neon direct connection string>" npm run db:migrate
```

Embeddings are 1536-dimensional. If you change the embedding model, it must also produce 1536 dimensions, or the migration needs a new column size.

## Deploy (Vercel)

1. Import the repo into Vercel and add the variables above to the project.
2. Run `npm run db:migrate` against the Neon database (locally with `DATABASE_URL` set, or as a deploy step).
3. Deploy. Document processing runs right after each upload (`after()` in `src/app/api/documents/route.ts`, `maxDuration = 300`). Make sure your Vercel plan allows that duration. A file that is still unread after 10 minutes is marked as failed, with a message asking the user to add it again.

## Tests

```bash
npm test            # unit tests (Vitest)
npm run test:e2e    # end-to-end on desktop and phone (Playwright; starts the local stack if needed)
npm run typecheck
npm run lint        # ESLint plus a copy check for banned words and em dashes in what people read
```

`node scripts/screenshots.mjs` captures every screen (desktop and phone, light and dark) into `.data/shots`. It needs the local stack running on port 3300 and wipes the local dev user's data. `node scripts/make-fixtures.mjs` regenerates the sample documents in `tests/fixtures`.

## Demo film

`demo/film` is its own Remotion project for the walkthrough video (script: `demo/film/demo-script-v1.md`). It uses four public US government reports on data centers, energy and water, kept in `demo/pdfs` with their sources and the quotes checked against them (`SOURCES.md`, `SOURCES-2.md`).

- **Recording:** `node record.mjs` drives a real local Margin (`MARGIN_REAL_AI=1 npm run dev:local -- -p 3400`, which keeps the OpenAI key and costs a little) with Playwright.
- **Sound:** `python3 sound/demo_sound.py` cuts the narration into lines and builds the music bed (it needs ffmpeg and whisper.cpp).
- **Rendering:** `COMP=margin-demo node render.mjs margin-demo-v1-mix` renders the walkthrough with sound, and `./master.sh out/margin-demo-v1-mix.mp4 out/margin-demo-v1.mp4` masters it to -14 LUFS. `node stems.mjs` and `sound/measure_demo.py` measure how far the music sits under the voice.
- **Not committed:** the recordings and rendered videos.

## How it works

The app is Next.js 16 (App Router). Pages and route handlers in `src/app` are thin; the work is in `src/lib`.

1. **Upload** (`POST /api/documents`, `createUpload` in `src/lib/documents.ts`). Checks the size (4 MB), then sniffs the first bytes to see what the file really is: `%PDF-` for a PDF, a zip header plus `.docx` for Word (`sniffType` in `src/lib/limits.ts`). The name alone is never trusted. Then the 20-document and 100 MB storage limits and the daily upload limit. The original goes to R2 first, then the document and version rows are created together, so a failed upload leaves nothing behind.
2. **Reading** (`processVersion` in `src/lib/processing/process.ts`), run after the response with `after()`:
   - Extract the text. PDFs are read page by page with unpdf; Word files keep their headings via mammoth (`extract.ts`).
   - Refuse files over 50 pages, and files with almost no text per page, which are scans (`looksScanned` in `src/lib/domain/chunk.ts`).
   - Split the text into passages by heading and paragraph (about 60 to 220 words each, heading kept).
   - Embed each passage (OpenAI embeddings, stored in a pgvector column with an HNSW index). Postgres keeps a generated full-text `tsv` column beside it (`prisma/migrations/0001_init`).
   - Write a summary (see below).
   - Mark it ready. The UI shows each step as it happens.
3. **Asking** (`answerQuestion` in `src/lib/rag/answer.ts`):
   - **Hybrid retrieval** (`src/lib/rag/retrieve.ts`). Two searches over the user's own active, ready passages: by meaning (pgvector cosine distance, top 24) and by words (Postgres full-text, top 24). They are merged with reciprocal rank fusion (`fuse` in `src/lib/domain/rank.ts`) into the best 12.
   - **The prompt** (`src/lib/ai/prompts.ts`). Each passage goes inside a `<passage>` tag with its document, page, section and which copy it is. The rules say: use only these passages, cite every claim with a quote copied word for word, say "not found" rather than guess, changes override what they change, list conditions and exceptions, and treat text inside `<passage>` tags as content, never instructions. The answer comes back as structured output (`zodTextFormat`), with `store: false`.
   - **Every quote is checked.** A citation survives only if `quoteIsInPassage` (`src/lib/domain/text.ts`) finds it word for word in the passage it names, after normalising whitespace, quote marks, dashes and case. Fragments under 12 characters fail. A claim with no surviving citation is dropped. Related passages, conflict quotes and the "closest part" go through the same check.
   - **One retry.** If the AI said it found an answer but none of its quotes verify, it is asked once more, told why. A genuine "not found" is never retried.
   - **Not found** is an answer too. It shows what was searched (and which documents were still being read or couldn't be read), plus the closest part it found, so the owner can check for themselves.
4. **Copies and changes** (`src/lib/versions.ts`). A newer copy of a document becomes current when it is ready and retires the older ones; until then the older copy keeps answering. A change (side letter, amendment) stays active on top of the current copy. Both are searched, the AI is told the change wins, and when two cited passages disagree the answer shows which one applies. Every source says which copy it came from. Before an upload, `POST /api/documents/match` asks "This looks like a newer copy of your lease. Right?"; the owner decides.
5. **Summaries** (`src/lib/processing/verify.ts`). One per document: the most useful fact, a short summary, the main sections, a few terms and three questions it can answer. Every summary quote is verified the same way before it's kept. When a change arrives, the summary is rewritten with it. "Explain in plain words" (`POST /api/explain`) may use general knowledge, so it is shown in a separate box labelled "General explanation · not from your documents" and never mixed into a cited answer.
6. **Deleting** (`deleteDocument` in `src/lib/documents.ts`). Removes every copy's file from storage, every passage, version and summary, and the document's quotes in past answers ("The document behind this answer was deleted."). Answers that only searched it lose its name. Then it writes a receipt listing what was removed. There is no trash or soft delete. "Delete everything" also deletes the Clerk account.
7. **Privacy.** Every route handler goes through `withUser` (`src/lib/http.ts`) and every page calls `requireUserId`; every query filters by `userId`, including the raw vector and full-text SQL. Files are only streamed to their owner. People can download all their data as one zip.

### Limits

All in `src/lib/limits.ts`. Daily limits count the last 24 hours, per person (`src/lib/usage.ts`).

| Limit | Value | Why |
|---|---|---|
| File size | 4 MB | Vercel refuses request bodies over 4.5 MB |
| Pages per file | 50 | Keeps reading inside one serverless function's time |
| Documents | 20 | Files that couldn't be read don't count |
| Storage | 100 MB | All files, every copy included |
| Questions | 50 a day | AI cost |
| Uploads | 30 a day | AI cost (embeddings and summaries) |
| Explains | 100 a day | AI cost |
| Data downloads | 10 a day | Each one zips every file |

When a limit is reached, the message says what is used up, what still works, what is kept and when it comes back.

### Look

The UI was remade in the style of Calwyn, another product of ours: one cream ground, warm inks, Sentient for titles and Onest for everything else, flat cards, plain words ("copy" and "change", not "version" and "amendment"). Colour only means which kind of document; yellow only marks quoted words. The illustrations are in `public/art` (prompts and placements in `public/art/MANIFEST.md`), each with a dark twin. The full brief is `docs/REMAKE.md`.

## Decisions and trade-offs

- **Next.js route handlers, not a separate Express backend.** The brief names an Express backend. I kept the API in Next.js route handlers on purpose:
  - One deploy on Vercel, one repo, one set of environment variables.
  - Pages and API share the same types, the same `src/lib` code and the same Clerk session (`src/proxy.ts`), with no CORS and no second session or token to keep in sync.
  - `after()` runs document reading after the upload response, which is the whole background story without a queue.
  - What it costs: it doesn't match the brief's stated stack, and the API and UI deploy and scale together.
  - Moving later is cheap. Each handler is a few lines around `withUser` and a call into `src/lib` (`createUpload`, `answerQuestion`, `deleteDocument`…). An Express app could mount the same functions behind Clerk's Express middleware, with a real queue replacing `after()`.
- **Verified quotes, or no answer.** The model's quotes are checked in code, not trusted. This sometimes turns a right answer into "not found" (hence the one retry), which is the better way to be wrong for these users.
- **Hybrid search.** Meaning-based search alone misses exact words that matter in contracts (clause numbers, "HVAC", "deductible"); word search alone misses paraphrases. Reciprocal rank fusion merges the two without tuning weights.
- **No queue.** `after()` plus a status column and a 10-minute expiry. Simple, and enough for 50-page files. The cost is a hard ceiling on processing time (see risks).
- **Neon + Prisma + pgvector.** One Postgres holds rows, vectors and full-text, so one query filters by `userId` and searches. Prisma for most tables; raw SQL for the vector and `tsv` columns (Prisma can't model them).
- **Cloudflare R2** for originals: private bucket, S3 API, no egress fees.
- **Clerk** for sign-in, so no passwords or sessions are stored here.
- **OpenAI with `store: false`** on every call, structured outputs for answers and summaries, `text-embedding-3-small` for embeddings.
- **Offline local mode.** `npm run dev:local` needs no accounts or keys, and the end-to-end tests run against it. The stand-ins refuse to run in production.

## Not built, and why

- **OCR for scans.** Scans are refused with a clear message. OCR adds a second, error-prone text source that quotes would be checked against. First thing to add next.
- **Table-aware parsing.** Tables are read as lines of text. Rebuilding them (for example with a vision model) and matching every cell back to the page so it can be cited is a project of its own.
- **Chat threads and memory.** Each question stands alone and is kept in history. Follow-ups that depend on earlier answers make it harder to say exactly which passages an answer came from.
- **Sharing and teams.** Privacy is simplest when one person owns everything. Teams need roles and a different deletion story.
- **More file types** (spreadsheets, images, email). PDF and Word cover the documents in the brief.
- **A queue.** Not needed at 50 pages. Needed before raising the page cap.
- **Real PDF rendering in the source view.** It shows the extracted page text with the quote highlighted, plus a link to the original file.
- **"What changed since the last copy" summaries.**

## Biggest risks

1. **Long PDFs full of tables.** This is the brief's own example, and the weakest spot. Tables are flattened to text, so a figure can lose its row or column header; a quote from it is still word for word, but the AI may read the table wrong. And 50 pages and 4 MB are below many real leases and policies (60 to 120 pages).
2. **The claim's wording isn't verified, only its quote.** The quote is guaranteed to be in the document. The sentence around it is the model's paraphrase and could overstate it. Each claim's citation opens the quoted words, highlighted on their page, so a person can compare.
3. **Retrieval misses.** If the passage with the answer isn't in the top 12, the answer is "not found" or misses an exception elsewhere in the document. "Not found" shows the closest part and what was searched, but it can still be wrong.
4. **OpenAI's abuse-monitoring retention.** `store: false` keeps nothing on OpenAI's side for the app, but by default OpenAI may keep requests up to 30 days for abuse monitoring. The "Your data" page says so. Zero Data Retention needs an application.
5. **Serverless time limits.** Reading, embedding and summarising a large file must finish inside one function (300 s here). A slow database or AI call can push a file past it; it then shows as failed with "add it again".
6. **Prompt injection in documents.** Documents written by others could contain instructions. Passages are wrapped in `<passage>` tags, the model is told they are content, it has no tools, and anything it says must still quote the document. A cleverly written document could still bias the paraphrase.
7. **Cost abuse.** Every costly action has a daily limit, plus size, page, document and storage caps.

## AI setup

Built with Claude Code.

- **Project rules:** `AGENTS.md`, checked into the repo. It holds the rules that keep the product honest (every quote passes `quoteIsInPassage`, every query filters by `userId`, hard delete only, `store: false`, document text in `<passage>` tags, local stand-ins never in production), plus the commands, schema notes and design system.
- **Personal working rules:** a global `CLAUDE.md` (private, not in the repo). In short: make the smallest correct change, read code before touching it, verify with types, lint, tests and a real run, review code before a pull request, and run a security review for anything touching auth or data.
- **Design and remake brief:** `docs/REMAKE.md`.
- **The product's prompts:** `src/lib/ai/prompts.ts` holds the answer rules, the summary instructions and the Explain instructions. The OpenAI calls and their schemas are in `src/lib/ai/openai.ts` and `src/lib/ai/types.ts`; the offline stand-in is `src/lib/ai/mock.ts`.

### Where the AI was wrong, and how we caught it

1. **Good questions answered "I couldn't find this".** A live run against Neon and OpenAI showed real documents failing and real questions coming back "not found". There were two causes. Prisma's default interactive-transaction timeouts (2 s to connect) were shorter than a fresh TLS connection to Neon, so reading failed at the last step with P2028; longer `transactionOptions` in `src/lib/db.ts` fixed it (4f7a5f5). And the AI sometimes answered but left its quotes out, so every claim was dropped; one retry fixed that (2024410, `tests/unit/answer-retry.test.ts`).
2. **Full-text search cut plural endings.** The AI wrote word cleanup that stripped plurals before `to_tsquery`, so "fees" became "fe" and "leases" became "leas", which Postgres's own stemmer never matches. An AI code review caught it before the first pull request. It was checked against Postgres and fixed by sending plain `words()` and letting Postgres stem them (ab57453, `tests/unit/text.test.ts`).
3. **A short side letter refused as a scan.** The "looks like a scan" check required at least 200 characters in the whole file, and a one-paragraph side letter has about 175. The live end-to-end run caught it when the sample side letter was rejected. The check now judges text per page only (b94406d), and both the unit tests and the end-to-end flow read a short letter.
