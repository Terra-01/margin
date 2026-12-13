import { ChevronRight, CircleCheck, FileWarning, FileX, Scale, SearchX, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Art } from "@/components/art";
import { AskComposer } from "@/components/ask/ask-composer";
import { GettingStarted } from "@/components/ask/getting-started";
import { HomeSection } from "@/components/ask/home-section";
import { QuestionButton } from "@/components/ask/question-button";
import { questionCost } from "@/components/ask/question-cost";
import { Button } from "@/components/ui/button";
import { requireUserId } from "@/lib/auth";
import { db } from "@/lib/db";
import { listDocuments } from "@/lib/documents";

export const metadata = { title: "Home" };

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};
/** A past question's outcome, in plain words with an icon (never colour alone). */
const STATUS: Record<string, { icon: LucideIcon; label: string }> = {
  answered: { icon: CircleCheck, label: "Answered" },
  conflict: { icon: Scale, label: "Your documents disagree" },
  not_found: { icon: SearchX, label: "Not in your documents" },
  source_deleted: { icon: FileX, label: "Its document was deleted" },
};


export default async function HomePage({ searchParams }: PageProps<"/ask">) {
  const userId = await requireUserId();
  const { scope } = (await searchParams) as { scope?: string };
  const [docs, recent, cost, receipt] = await Promise.all([
    listDocuments(userId),
    db.question.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 6, select: { id: true, question: true, status: true } }),
    questionCost(userId),
    db.deletionReceipt.findFirst({ where: { userId }, select: { id: true } }),
  ]);
  const ready = docs.filter((d) => d.status === "ready");
  const scoped = ready.find((d) => d.id === scope);
  const suggestions = (scoped ? [scoped] : ready).flatMap((d) => d.questions.slice(0, scoped ? 3 : 1).map((q) => ({ q, d }))).slice(0, 4);
  const boxShown = docs.length > 0;
  const unreadable = docs.filter((d) => d.status === "failed");
  const outOfQuestions = boxShown && !!cost.usedUp;
  // Someone who has asked a question or deleted a document has been here before: no first run for them, even with
  // no documents left ("Delete everything" clears both, so that starts over).
  const returning = recent.length > 0 || !!receipt;

  return (
    <div className="mx-auto flex w-full max-w-[680px] flex-col gap-10 px-5 pt-8 pb-12 md:pt-16">
      <div className="flex flex-col gap-6">
        <header className="flex flex-col items-center gap-2 text-center">
          <h1 className="font-display text-[30px] leading-[1.15] font-light tracking-[-0.04em] text-balance text-ink md:text-[38px]">{greeting()}</h1>
          <p className="max-w-[32rem] text-[15.5px] leading-[1.5] text-ink-soft text-pretty">
            {boxShown
              ? "Ask me anything about your documents. I answer only from them, and show you the page every answer comes from."
              : returning
                ? "You have no documents right now. Add one and ask me anything about it."
                : "I answer questions from your own documents, and show you the page every answer comes from. Three short steps to start."}
          </p>
          {!boxShown && returning && (
            <Button size="xl" asChild className="mt-4 max-sm:w-full"><Link href="/documents?add=1">Add a document</Link></Button>
          )}
        </header>
        {boxShown && <AskComposer docs={ready.map((d) => ({ id: d.id, title: d.title, kind: d.kind }))} defaultScope={scoped?.id ?? null} cost={cost} />}
        {outOfQuestions && <Art name="limit-reached" decorative className="mx-auto w-[200px] max-md:w-[160px]" sizes="200px" />}
      </div>

      {!returning && <GettingStarted docId={(ready[0] ?? docs[0])?.id ?? null} readyNow={ready.length > 0} asked={recent.length > 0} boxShown={boxShown} art={!outOfQuestions} />}

      {unreadable.length > 0 && (
        <HomeSection title="Needs you">
          <ul className="-mx-3 flex flex-col">
            {unreadable.map((d) => (
              <li key={d.id}>
                <Link href={`/documents/${d.id}`} className="flex min-h-14 items-center gap-3 rounded-row px-3 py-2.5 outline-none transition-colors duration-150 hover:bg-[var(--c-fill)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue active:bg-[var(--c-fill-2)]">
                  <FileWarning className="size-4 shrink-0 text-[color:var(--c-amber-ink)]" strokeWidth={1.8} aria-hidden />
                  <span className="min-w-0 flex-1 text-[15px] text-ink text-pretty">
                    I couldn&apos;t read “{d.title}” · <span className="font-medium underline decoration-[color:var(--c-edge-hover)] underline-offset-[3px]">Try a different file</span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.8} aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </HomeSection>
      )}

      {suggestions.length > 0 && (
        <HomeSection title="Try asking">
          <div className="-mx-3 flex flex-col">
            {suggestions.map(({ q, d }) => <QuestionButton key={d.id + q} question={q} scope={d.id} kind={d.kind} sub={d.title} />)}
          </div>
        </HomeSection>
      )}

      {recent.length > 0 && (
        <HomeSection title="Your recent questions">
          <ul className="-mx-3 flex flex-col">
            {recent.map((r) => {
              const s = STATUS[r.status] ?? STATUS.answered;
              return (
                <li key={r.id}>
                  <Link href={`/ask/${r.id}`} className="flex min-h-14 items-center gap-3 rounded-row px-3 py-2.5 outline-none transition-colors duration-150 hover:bg-[var(--c-fill)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue active:bg-[var(--c-fill-2)]">
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="text-[15px] text-ink line-clamp-2 text-pretty">{r.question}</span>
                      <span className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground">
                        <s.icon className="size-3.5 shrink-0" strokeWidth={1.8} aria-hidden />
                        {s.label}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </HomeSection>
      )}

      {boxShown && <p className="text-center text-[13px] text-muted-foreground text-pretty">I&apos;m an AI, not a lawyer. I only use your documents, and I show you the page every time.</p>}
    </div>
  );
}
