import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AnswerView, type DocChanges } from "@/components/ask/answer-view";
import { AskComposer } from "@/components/ask/ask-composer";
import { questionCost } from "@/components/ask/question-cost";
import { Page } from "@/components/page";
import { Button } from "@/components/ui/button";
import { requireUserId } from "@/lib/auth";
import { db } from "@/lib/db";
import { listDocuments } from "@/lib/documents";
import type { AnswerPayload } from "@/lib/rag/answer";
import { changeName } from "@/lib/ui/labels";
import { versionLabel } from "@/lib/versions";

export const metadata = { title: "Answer" };

export default async function AnswerPage({ params }: PageProps<"/ask/[id]">) {
  const userId = await requireUserId();
  const { id } = await params;
  const [q, docs, cost] = await Promise.all([db.question.findFirst({ where: { id, userId } }), listDocuments(userId), questionCost(userId)]);
  if (!q) notFound();
  const payload = q.answer as unknown as AnswerPayload;
  const versionIds = payload.status === "source_deleted" ? [] : Object.values(payload.sources).flatMap((s) => (s.versionId ? [s.versionId] : []));
  // Documents cited from their main copy that have a change in use: the answer says so under the points that cite them.
  const mainDocIds = payload.status === "source_deleted" ? [] : [...new Set(Object.values(payload.sources).filter((s) => !s.isAmendment).map((s) => s.documentId))];
  const [versionRows, changeRows] = await Promise.all([
    db.documentVersion.findMany({ where: { userId, id: { in: versionIds } }, select: { id: true, active: true, role: true, label: true, fileName: true } }),
    db.documentVersion.findMany({
      where: { userId, documentId: { in: mainDocIds }, role: "amendment", active: true, status: "ready" },
      orderBy: { number: "asc" },
      select: { id: true, documentId: true, number: true, role: true, label: true },
    }),
  ]);
  const inUse = new Set(versionRows.filter((v) => v.active).map((v) => v.id));
  // Each cited change's own name, so its parts are never labelled as pages of the document it changes.
  const changeNames = Object.fromEntries(versionRows.filter((v) => v.role === "amendment").map((v) => [v.id, changeName(v.label, v.fileName)]));
  const changes: DocChanges = {};
  const firsts = await Promise.all(changeRows.map((c) => db.passage.findFirst({ where: { userId, versionId: c.id }, orderBy: { index: "asc" }, select: { id: true } })));
  changeRows.forEach((c, i) => (changes[c.documentId] ??= []).push({ versionId: c.id, label: versionLabel(c), firstPartId: firsts[i]?.id ?? null }));
  const ready = docs.filter((d) => d.status === "ready").map((d) => ({ id: d.id, title: d.title, kind: d.kind }));
  return (
    <Page className="min-h-[calc(100dvh-var(--bottom-nav-h)-4.5rem)] pb-0 md:min-h-dvh md:pb-0">
      <Button variant="ghost" size="xl" className="-ml-3 self-start" asChild>
        <Link href="/ask"><ArrowLeft />New question</Link>
      </Button>
      <div className="flex flex-col gap-1.5">
        <p className="text-[13px] text-muted-foreground">You asked</p>
        <h1 className="font-display text-[26px] leading-[1.2] font-light tracking-[-0.03em] text-balance text-ink md:text-[30px]">{q.question}</h1>
      </div>
      <AnswerView payload={payload} inUse={inUse} changes={changes} changeNames={changeNames} />
      <div className="sticky bottom-(--bottom-nav-h) z-10 mt-auto bg-background pt-2 pb-3 before:pointer-events-none before:absolute before:inset-x-0 before:-top-6 before:h-6 before:bg-linear-to-t before:from-background before:to-transparent md:bottom-0 md:pb-6">
        <AskComposer docs={ready} defaultScope={q.scopeDocumentId} placeholder="Ask a follow-up" showScope={false} cost={cost} />
      </div>
    </Page>
  );
}
