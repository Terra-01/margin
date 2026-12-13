# Margin

Ask your paperwork anything, and get the page it came from.

Small business owners upload their leases, insurance policies, contracts and handbooks (PDF or Word), then ask questions in plain language. Every claim in an answer is cited, and every quote is checked word for word against the document before it's shown. If the documents don't answer the question, Margin says so instead of guessing. Answers always use the latest version of a document, plus any amendments, and deleting a document removes it everywhere.

## Run it locally (no keys needed)

```bash
npm install
npm run dev:local
```

This starts an in-process Postgres with pgvector (PGlite, stored in `.data/`), applies the migrations, and runs `next dev`. Open the URL it prints. To use another port, run `npm run dev:local -- -p 3300`. It always runs fully offline, even when `.env.local` holds real keys, so the end-to-end tests never touch real services.

Until you add keys, three local stand-ins are used. They only work in development, and a production build refuses to run without the real services.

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
3. Deploy. Document processing runs right after each upload (`after()` in `src/app/api/documents/route.ts`, `maxDuration = 300`). Make sure your Vercel plan allows that duration. A file that is still unread after 10 minutes is marked as failed, with a message asking the user to upload it again.

## Tests

```bash
npm test            # unit tests (Vitest)
npm run test:e2e    # end-to-end on desktop and phone (Playwright; starts the local stack if needed)
npm run typecheck
npm run lint
```

`node scripts/screenshots.mjs` captures every screen (desktop and phone, light and dark) into `.data/shots`. It needs the local stack running on port 3300 and wipes the local dev user's data. `node scripts/make-fixtures.mjs` regenerates the sample documents in `tests/fixtures`.

## How it works

- **Upload** (`POST /api/documents`): checks the type (PDF or .docx), size (4 MB), the 20-document and 100 MB storage limits, and the daily upload limit, stores the original, and creates a version that is still processing.
- **Processing** (`src/lib/processing`):
  1. Extract the text. PDFs are read page by page with unpdf; Word files keep their headings via mammoth.
  2. Reject scans and files over 50 pages.
  3. Split the text into passages by heading and paragraph.
  4. Embed the passages and write an overview. Every overview quote is verified before it's kept.
  5. When it's ready, a replacement retires older versions. Amendments stay active alongside the current version.
- **Asking** (`src/lib/rag`): hybrid search over the user's active passages, combining meaning (pgvector) and words (Postgres full-text), merged with reciprocal rank fusion. The answer comes from OpenAI structured outputs with `store: false`. Citations whose quote isn't word for word in its passage are dropped, and an answer with no surviving citations becomes "not found".
- **Deleting**: removes every file version from storage, all passages and versions, and the document's quotes in past answers, then writes a deletion receipt. There is no trash or soft delete.
- **Privacy**: every query filters by the signed-in user's id. Files are only ever streamed to their owner.

## Not in this version

Scanned PDFs (OCR), spreadsheets, rebuilding tables with vision, sharing, and the "what changed since the last version" summary. Real PDF rendering in the source panel is also missing: it shows the extracted page text with the quote highlighted, plus a link to the original file.
