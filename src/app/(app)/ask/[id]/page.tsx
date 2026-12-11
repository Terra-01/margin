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
  const ready = docs.filter((d) => d.status === "ready").map((d) => ({ id: d.id, title: d.title, kind: d.kind }));
  return (
    <Page className="min-h-[calc(100dvh-8rem)]">
      <Button variant="ghost" size="xl" className="-ml-3 self-start" asChild>
        <Link href="/ask"><ArrowLeft />New question</Link>
      </Button>
      <p className="max-w-[85%] self-end rounded-3xl rounded-br-md bg-muted px-4 py-3 text-pretty">{q.question}</p>
      <AnswerView payload={q.answer as unknown as AnswerPayload} />
      <div className="sticky bottom-24 mt-auto bg-gradient-to-t from-background from-60% to-transparent pt-6 pb-2 md:bottom-0 md:pb-6">
        <AskComposer docs={ready} defaultScope={q.scopeDocumentId} placeholder="Ask a follow-up" showScope={false} />
      </div>
    </Page>
  );
}
