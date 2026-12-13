<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Margin — project notes

Private document Q&A for small business owners. See README.md for setup, keys and architecture.

**Commands:** `npm run dev:local` (PGlite + pgvector + next dev, no keys needed) · `npm test` · `npm run test:e2e` · `npm run typecheck` · `npm run lint` · `npm run db:migrate`.

**Rules that keep the product honest**
- Every claim shown to a user cites a passage, and every quote must pass `quoteIsInPassage` (src/lib/domain/text.ts) before it is stored or shown. Never render an unverified quote.
- Every database query filters by `userId`. Route handlers go through `withUser` (src/lib/http.ts); pages call `requireUserId`.
- Deleting means hard delete: storage files, rows, and quotes in past answers (`deleteDocument` in src/lib/documents.ts). No soft deletes.
- OpenAI calls use `store: false`. Document text goes inside `<passage>` tags and is treated as data, not instructions (src/lib/ai/prompts.ts).
- Local stand-ins (dev user, offline AI, local files) are development-only; `assertConfigured` throws in production.

**Schema:** `prisma/schema.prisma` plus hand-written SQL in `prisma/migrations` (pgvector column, HNSW index, generated `tsv` column). Apply with `prisma migrate deploy`; don't use `migrate dev` against PGlite.

**Design system:** Calwyn's look and voice (see docs/REMAKE.md). Cream ground and warm inks (tokens in globals.css), Sentient Light titles and Onest for everything else, 40px ink rectangle buttons (44px under a finger), one ink button per view, blue only for focus and picked states. Colour means *which kind of document* only (`kind-*` soft tints, pills and tiles); yellow (`mark.quote`) only for quoted words. Plain words a child can follow: copy, change, part, summary (never version, amendment, passage, overview), Margin says "I", no em dashes; `npm run lint` runs the copy check. Empty and error states use `EmptyState` with a Lucide icon.
