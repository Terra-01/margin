import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AnswerView } from "@/components/ask/answer-view";
import { AskComposer } from "@/components/ask/ask-composer";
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
  const [q, docs] = await Promise.all([db.question.findFirst({ where: { id, userId } }), listDocuments(userId)]);
  if (!q) notFound();
  const payload = q.answer as unknown as AnswerPayload;
  const versionIds = payload.status === "source_deleted" ? [] : Object.values(payload.sources).flatMap((s) => (s.versionId ? [s.versionId] : []));
  const inUse = new Set((await db.documentVersion.findMany({ where: { userId, id: { in: versionIds }, active: true }, select: { id: true } })).map((v) => v.id));
  const ready = docs.filter((d) => d.status === "ready").map((d) => ({ id: d.id, title: d.title, kind: d.kind }));
  return (
    <Page className="min-h-[calc(100dvh-var(--bottom-nav-h)-1rem)] pb-0 sm:pb-0 md:min-h-dvh">
      <Button variant="ghost" size="xl" className="-ml-4 self-start" asChild>
        <Link href="/ask"><ArrowLeft />New question</Link>
      </Button>
      <p className="max-w-[85%] self-end rounded-3xl rounded-br-md bg-muted px-4 py-3 text-pretty">{q.question}</p>
      <AnswerView payload={payload} inUse={inUse} />
      <div className="sticky bottom-(--bottom-nav-h) z-10 mt-auto bg-background pt-2 pb-3 before:pointer-events-none before:absolute before:inset-x-0 before:-top-6 before:h-6 before:bg-linear-to-t before:from-background before:to-transparent md:bottom-0 md:pb-6">
        <AskComposer docs={ready} defaultScope={q.scopeDocumentId} placeholder="Ask a follow-up" showScope={false} />
      </div>
    </Page>
  );
}
