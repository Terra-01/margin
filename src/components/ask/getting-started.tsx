import { Check } from "lucide-react";
import Link from "next/link";
import { Art } from "@/components/art";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FocusBoxButton } from "./focus-box-button";
import { HomeSection } from "./home-section";

type Step = { title: string; line: string; done: boolean; action: React.ReactNode };

/** The first run, in three steps that tick themselves from what already exists. Gone once all three are done, and
 *  never shown to someone returning (Home decides that).
 *  `docId`: the document to read (a ready one if there is one); `readyNow`: whether any document is ready to ask;
 *  `art`: show the three-steps picture (off when Home already shows another). */
export function GettingStarted({ docId, readyNow, asked, boxShown, art = true }: { docId: string | null; readyNow: boolean; asked: boolean; boxShown: boolean; art?: boolean }) {
  const steps: Omit<Step, "action">[] = [
    { title: "Add your first document", line: "A lease, an insurance policy or a contract. PDF or Word.", done: !!docId },
    {
      title: "Read its summary",
      line: docId && !readyNow ? "I'm reading it now. It takes about a minute." : "I read it for you and write down what matters.",
      done: readyNow,
    },
    { title: "Ask your first question", line: "Type it in the box. I'll show you the page every answer comes from.", done: asked },
  ];
  if (steps.every((s) => s.done)) return null;
  const current = steps.findIndex((s) => !s.done);
  // One dark button per view: the current step's, unless the box (with its own dark button) is on the page.
  const variant = (i: number) => (i === current && !boxShown ? "ink" : "outline");
  const actions = [
    <Button key="add" variant={variant(0)} size="xl" asChild><Link href="/documents?add=1">Add a document</Link></Button>,
    docId ? (
      <Button key="read" variant={variant(1)} size="xl" asChild><Link href={`/documents/${docId}`}>Read its summary</Link></Button>
    ) : (
      <Button key="read" variant="outline" size="xl" disabled>Read its summary</Button>
    ),
    <FocusBoxButton key="ask" variant={variant(2)} disabled={!readyNow || !boxShown}>Ask a question</FocusBoxButton>,
  ];
  const done = steps.filter((s) => s.done).length;

  return (
    <HomeSection title="Getting started" meta={`${done} of 3 done`}>
      {art && <Art name="home-start" decorative className="mx-auto my-2 w-full max-w-[400px]" sizes="(max-width: 767px) 100vw, 400px" />}
      <ol className="flex flex-col">
        {steps.map((s, i) => (
          <li key={s.title} aria-current={i === current ? "step" : undefined} className="flex flex-col gap-3 border-b border-hair py-4 last:border-b-0 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 items-start gap-3.5">
              <span
                aria-hidden
                className={cn(
                  "mt-px grid size-7 shrink-0 place-items-center rounded-full text-[13px] font-medium tabular-nums",
                  s.done ? "bg-ink text-[color:var(--c-on-ink)]" : i === current ? "border-[1.5px] border-ink text-ink" : "border-[1.5px] border-edge text-muted-foreground",
                )}
              >
                {s.done ? <Check className="size-4" strokeWidth={2.4} /> : i + 1}
              </span>
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className={cn("text-[16px] font-medium", s.done ? "text-muted-foreground line-through decoration-[color:var(--c-edge-hover)]" : "text-ink")}>
                  {s.title}
                  {s.done && <span className="sr-only">, done</span>}
                </span>
                {!s.done && <span className="text-[14px] leading-snug text-ink-soft text-pretty">{s.line}</span>}
              </span>
            </div>
            {!s.done && <div className="pl-[2.6rem] sm:pl-0 max-sm:[&>*]:w-full">{actions[i]}</div>}
          </li>
        ))}
      </ol>
    </HomeSection>
  );
}
