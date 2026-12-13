import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AnswerView } from "@/components/ask/answer-view";
import { AskComposer } from "@/components/ask/ask-composer";
import { questionCost } from "@/components/ask/question-cost";
import { Page } from "@/components/page";
import { Button } from "@/components/ui/button";
import { requireUserId } from "@/lib/auth";
import { db } from "@/lib/db";
import { listDocuments } from "@/lib/documents";
import type { AnswerPayload } from "@/lib/rag/answer";

export const metadata = { title: "Answer" };

export default async function AnswerPage({ params }: PageProps<"/ask/[id]">) {
  const userId = await requireUserId();
  const { id } = await params;
  const [q, docs, cost] = await Promise.all([db.question.findFirst({ where: { id, userId } }), listDocuments(userId), questionCost(userId)]);
  if (!q) notFound();
  const payload = q.answer as unknown as AnswerPayload;
  const versionIds = payload.status === "source_deleted" ? [] : Object.values(payload.sources).flatMap((s) => (s.versionId ? [s.versionId] : []));
  const inUse = new Set((await db.documentVersion.findMany({ where: { userId, id: { in: versionIds }, active: true }, select: { id: true } })).map((v) => v.id));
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
      <AnswerView payload={payload} inUse={inUse} />
      <div className="sticky bottom-(--bottom-nav-h) z-10 mt-auto bg-background pt-2 pb-3 before:pointer-events-none before:absolute before:inset-x-0 before:-top-6 before:h-6 before:bg-linear-to-t before:from-background before:to-transparent md:bottom-0 md:pb-6">
        <AskComposer docs={ready} defaultScope={q.scopeDocumentId} placeholder="Ask a follow-up" showScope={false} cost={cost} />
      </div>
    </Page>
  );
}
