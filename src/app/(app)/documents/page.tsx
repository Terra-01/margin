import { ChevronRight, FolderOpen } from "lucide-react";
import Link from "next/link";
import { AddDocumentButton } from "@/components/documents/add-document-button";
import { DocStatus } from "@/components/documents/doc-status";
import { ProcessingRefresher } from "@/components/documents/processing-refresher";
import { DeletedBanner } from "@/components/documents/receipt";
import { uploadsToday } from "@/components/documents/uploads-used";
import { SOFT_ROW, SOFT_ROW_PRESS } from "@/components/documents/soft-row";
import { Art } from "@/components/art";
import { EmptyState } from "@/components/empty-state";
import { KIND_STYLE, KindTile } from "@/components/kind";
import { Page, PageTitle } from "@/components/page";
import { requireUserId } from "@/lib/auth";
import { db } from "@/lib/db";
import { listDocuments } from "@/lib/documents";
import { KIND_LABEL, KIND_PLURAL, KINDS, type Kind } from "@/lib/domain/kinds";
import { env } from "@/lib/env";
import { cn } from "@/lib/utils";
import { pages } from "@/lib/ui/labels";

export const metadata = { title: "Documents" };

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export default async function DocumentsPage({ searchParams }: PageProps<"/documents">) {
  const userId = await requireUserId();
  const sp = (await searchParams) as { kind?: string; deleted?: string; add?: string };
  const [docs, receipt, uploadsUsed] = await Promise.all([
    listDocuments(userId),
    sp.deleted ? db.deletionReceipt.findFirst({ where: { id: sp.deleted, userId } }) : null,
    uploadsToday(userId),
  ]);
  const kindsPresent = KINDS.filter((k) => docs.some((d) => d.kind === k));
  const filter = kindsPresent.includes(sp.kind as Kind) ? (sp.kind as Kind) : null;
  const shown = filter ? docs.filter((d) => d.kind === filter) : docs;
  const count = (s: string) => docs.filter((d) => d.status === s).length;
  const [ready, reading, failed] = [count("ready"), count("processing"), count("failed")];
  const sub =
    docs.length === 0
      ? "Only you can see what you add."
      : [ready > 0 && `${ready} ready to ask about`, reading > 0 && `${reading} still reading`, failed > 0 && `${failed} couldn't be read`].filter(Boolean).join(" · ");

  return (
    <Page wide>
      <PageTitle title="Documents" sub={sub} action={docs.length > 0 && <AddDocumentButton autoOpen={sp.add === "1"} uploadsUsed={uploadsUsed} />} />
      {receipt && <DeletedBanner receipt={{ id: receipt.id, title: receipt.title, items: receipt.items as string[], createdAt: receipt.createdAt.toISOString() }} aiProvider={env.openai} />}
      {reading > 0 && <ProcessingRefresher />}
      {docs.length === 0 ? (
        <EmptyState art={<Art name="documents-empty" className="w-[168px] max-md:w-[136px]" sizes="168px" />} title="Start with the document you worry about most." actions={<AddDocumentButton autoOpen={sp.add === "1"} uploadsUsed={uploadsUsed} />}>
          A lease or an insurance policy is a good first one. I&apos;ll read it, write a short summary, and answer your questions.
        </EmptyState>
      ) : (
        <>
          {kindsPresent.length > 1 && (
            <nav aria-label="Show one kind" className="flex flex-wrap gap-2">
              {[null, ...kindsPresent].map((k) => {
                const Icon = k ? KIND_STYLE[k].icon : FolderOpen;
                const n = k ? docs.filter((d) => d.kind === k).length : docs.length;
                const on = filter === k;
                return (
                  <Link
                    key={k ?? "all"}
                    href={k ? `/documents?kind=${k}` : "/documents"}
                    aria-current={on ? "page" : undefined}
                    data-press="control"
                    className={cn(
                      "inline-flex h-[34px] shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13.5px] font-medium outline-none max-md:min-h-11 [&_svg]:size-[15px]",
                      "transition-shadow duration-150 ease-[var(--c-ease-out)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue",
                      k ? KIND_STYLE[k].tile : "bg-[var(--c-tint-grey)] text-[color:var(--c-tint-grey-ink)]",
                      on ? "ring-2 ring-current ring-inset" : "hover:ring-1 hover:ring-current/40 hover:ring-inset",
                    )}
                  >
                    <Icon aria-hidden strokeWidth={1.8} />
                    {k ? KIND_PLURAL[k] : "All"}
                    <span className="tabular-nums opacity-75">{n}</span>
                  </Link>
                );
              })}
            </nav>
          )}
          <ul className="flex flex-col gap-2">
            {shown.map((d) => (
              <li key={d.id}>
                <Link href={`/documents/${d.id}`} data-press="row" className={cn(SOFT_ROW, SOFT_ROW_PRESS, "flex min-h-[4.25rem] items-center gap-3.5 outline-none")}>
                  <KindTile kind={d.kind} />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="truncate text-[15px] font-medium text-ink">{d.title}</span>
                    <span className="truncate text-[13.5px] text-ink-soft">
                      {[
                        KIND_LABEL[d.kind as Kind],
                        d.pageCount && pages(d.pageCount),
                        d.versionCount > 1 && plural(d.versionCount, "copy", "copies"),
                        d.amendments > 0 && plural(d.amendments, "change", "changes"),
                      ].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                  {d.status !== "ready" && <DocStatus status={d.status} />}
                  <ChevronRight className="size-[18px] shrink-0 text-faint max-md:hidden" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </Page>
  );
}
