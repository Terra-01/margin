import { ChevronRight, FolderOpen } from "lucide-react";
import Link from "next/link";
import { AddDocumentButton } from "@/components/documents/add-document-button";
import { DeletedBanner } from "@/components/documents/receipt";
import { EmptyState } from "@/components/empty-state";
import { KindDot, KindTile } from "@/components/kind";
import { Page, PageTitle } from "@/components/page";
import { StatusPill } from "@/components/status";
import { requireUserId } from "@/lib/auth";
import { db } from "@/lib/db";
import { listDocuments } from "@/lib/documents";
import { KIND_LABEL, KIND_PLURAL, KINDS, type Kind } from "@/lib/domain/kinds";
import { env } from "@/lib/env";
import { cn } from "@/lib/utils";

export const metadata = { title: "Documents" };

export default async function DocumentsPage({ searchParams }: PageProps<"/documents">) {
  const userId = await requireUserId();
  const sp = (await searchParams) as { kind?: string; deleted?: string; add?: string };
  const [docs, receipt] = await Promise.all([
    listDocuments(userId),
    sp.deleted ? db.deletionReceipt.findFirst({ where: { id: sp.deleted, userId } }) : null,
  ]);
  const kindsPresent = KINDS.filter((k) => docs.some((d) => d.kind === k));
  const filter = kindsPresent.includes(sp.kind as Kind) ? (sp.kind as Kind) : null;
  const shown = filter ? docs.filter((d) => d.kind === filter) : docs;
  const counts = { ready: docs.filter((d) => d.status === "ready").length, reading: docs.filter((d) => d.status === "processing").length, failed: docs.filter((d) => d.status === "failed").length };
  const sub = docs.length === 0 ? "Nothing here yet. Only you will ever see what you add." : [`${counts.ready} ready to ask about`, counts.reading && `${counts.reading} being read`, counts.failed && `${counts.failed} need${counts.failed === 1 ? "s" : ""} a different copy`].filter(Boolean).join(" · ");

  return (
    <Page>
      <PageTitle title="Documents" sub={sub} action={docs.length > 0 && <AddDocumentButton autoOpen={sp.add === "1"} />} />
      {receipt && <DeletedBanner receipt={{ id: receipt.id, title: receipt.title, items: receipt.items as string[], createdAt: receipt.createdAt.toISOString() }} aiProvider={env.openai} />}
      {docs.length === 0 ? (
        <EmptyState icon={FolderOpen} title="Start with the document you worry about most." actions={<AddDocumentButton autoOpen={sp.add === "1"} />}>
          Most people start with their lease or insurance policy. I&apos;ll read it, write you a short overview, and then you can ask it anything.
          <span className="mt-3 block text-sm">PDF or Word · up to 50 pages · only you can see it</span>
        </EmptyState>
      ) : (
        <>
          {kindsPresent.length > 1 && (
            <nav aria-label="Filter by type" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
              {[null, ...kindsPresent].map((k) => (
                <Link
                  key={k ?? "all"}
                  href={k ? `/documents?kind=${k}` : "/documents"}
                  aria-current={filter === k ? "page" : undefined}
                  className={cn("inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium hover:bg-muted", filter === k && "border-foreground bg-foreground text-background hover:bg-foreground")}
                >
                  {k && <KindDot kind={k} />}
                  {k ? KIND_PLURAL[k] : "All"}
                </Link>
              ))}
            </nav>
          )}
          <ul className="flex flex-col gap-1 rounded-2xl border bg-card p-1.5">
            {shown.map((d) => (
              <li key={d.id}>
                <Link href={`/documents/${d.id}`} className="flex min-h-[4.5rem] items-center gap-3.5 rounded-xl p-3 transition-colors hover:bg-muted">
                  <KindTile kind={d.kind} />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="line-clamp-2 font-medium text-pretty">{d.title}</span>
                    <span className="truncate text-sm text-muted-foreground">
                      {[KIND_LABEL[d.kind as Kind], d.pageCount && `${d.pageCount} pages`, d.amendments > 0 && `${d.amendments} amendment${d.amendments > 1 ? "s" : ""}`, d.versionCount > 1 && `v${d.versionCount}`].filter(Boolean).join(" · ")}
                    </span>
                    <StatusPill status={d.status} className="mt-1.5 w-fit sm:hidden" />
                  </span>
                  <StatusPill status={d.status} className="hidden sm:inline-flex" />
                  <ChevronRight className="hidden size-5 shrink-0 text-muted-foreground sm:block" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </Page>
  );
}
