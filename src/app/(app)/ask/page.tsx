import { CircleCheck, FileX, SearchX, TriangleExclamationPoint } from "lucide-react";
import Link from "next/link";
import { AskComposer } from "@/components/ask/ask-composer";
import { QuestionButton } from "@/components/ask/question-button";
import { EmptyState } from "@/components/empty-state";
import { Page, PageTitle } from "@/components/page";
import { Button } from "@/components/ui/button";
import { requireUserId } from "@/lib/auth";
import { db } from "@/lib/db";
import { listDocuments } from "@/lib/documents";
import { Files, Plus } from "lucide-react";

export const metadata = { title: "Ask" };

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning." : h < 18 ? "Good afternoon." : "Good evening.";
};
const STATUS: Record<string, { icon: typeof CircleCheck; label: string }> = {
  answered: { icon: CircleCheck, label: "Answered" },
  conflict: { icon: TriangleExclamationPoint, label: "Documents disagree" },
  not_found: { icon: SearchX, label: "Not found" },
  source_deleted: { icon: FileX, label: "Source deleted" },
};

export default async function AskPage({ searchParams }: PageProps<"/ask">) {
  const userId = await requireUserId();
  const { scope } = (await searchParams) as { scope?: string };
  const [docs, recent] = await Promise.all([
    listDocuments(userId),
    db.question.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 6, select: { id: true, question: true, status: true } }),
  ]);
  const ready = docs.filter((d) => d.status === "ready");
  const scoped = ready.find((d) => d.id === scope);
  const suggestions = (scoped ? [scoped] : ready).flatMap((d) => d.questions.slice(0, scoped ? 3 : 1).map((q) => ({ q, d }))).slice(0, 4);

  if (docs.length === 0)
    return (
      <Page>
        <PageTitle title="Ask" />
        <EmptyState icon={Files} title="Add a document first, then ask it anything." actions={<Button size="xl" asChild><Link href="/documents?add=1"><Plus />Add a document</Link></Button>}>
          I answer only from your own documents, and show you the page every answer comes from.
        </EmptyState>
      </Page>
    );

  return (
    <Page className="min-h-[calc(100dvh-8rem)] justify-center">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{greeting()}</h1>
        <p className="text-lg text-muted-foreground text-pretty">What would you like to know? I answer only from your documents, and show you the page every answer comes from.</p>
      </div>
      <AskComposer docs={ready.map((d) => ({ id: d.id, title: d.title, kind: d.kind }))} defaultScope={scoped?.id ?? null} />
      {suggestions.length > 0 && (
        <section className="flex flex-col gap-2.5">
          <h2 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Try asking</h2>
          {suggestions.map(({ q, d }) => <QuestionButton key={d.id + q} question={q} scope={d.id} kind={d.kind} sub={d.title} />)}
        </section>
      )}
      {recent.length > 0 && (
        <section className="flex flex-col gap-1.5">
          <h2 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Recent questions</h2>
          <ul className="flex flex-col divide-y rounded-2xl border bg-card px-1.5">
            {recent.map((r) => {
              const s = STATUS[r.status] ?? STATUS.answered;
              return (
                <li key={r.id}>
                  <Link href={`/ask/${r.id}`} className="flex min-h-14 items-center gap-3 rounded-xl px-2.5 py-2 hover:bg-muted">
                    <s.icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                    <span className="min-w-0 flex-1 line-clamp-2 text-pretty">{r.question}</span>
                    <span className="shrink-0 text-sm text-muted-foreground">{s.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      <p className="text-sm text-muted-foreground">Answers are drafted by AI from your documents. Not legal, insurance or financial advice.</p>
    </Page>
  );
}
