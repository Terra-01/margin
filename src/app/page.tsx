import { auth } from "@clerk/nextjs/server";
import { Lock, TextQuote, Trash2 } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Art } from "@/components/art";
import { Brand } from "@/components/brand";
import { KindDot } from "@/components/kind";
import { Button } from "@/components/ui/button";
import { env } from "@/lib/env";

const PROMISES = [
  { icon: Lock, title: "Only you see your documents.", text: "No one at Margin can open them, and I never learn from them." },
  { icon: TextQuote, title: "Every answer shows its page.", text: "Tap an answer to see the exact words it came from, highlighted." },
  { icon: Trash2, title: "Delete means gone.", text: "No trash folder, no archive. It goes right away." },
];

export default async function Welcome() {
  await connection();
  if (env.clerk && (await auth()).userId) redirect("/ask");
  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <header className="mx-auto flex h-16 w-full max-w-[calc(1040px+5rem)] items-center px-5 md:h-20 md:px-10">
        <Brand />
      </header>

      <main className="flex flex-1 flex-col gap-14 px-5 pt-8 pb-16 md:gap-20 md:px-10 md:pt-16 md:pb-24">
        <section className="mx-auto flex w-full max-w-[680px] flex-col items-center text-center">
          <h1 className="font-display text-[40px] leading-[1.06] font-light tracking-[-0.04em] text-ink text-balance md:text-[56px]">
            Ask your papers anything.
          </h1>
          <p className="mt-4 max-w-[30rem] text-[17px] leading-[1.5] text-ink-soft text-pretty md:mt-5 md:text-lg">
            Add your lease, insurance or contracts. Ask a question in your own words. I answer, and show you the page the answer came from.
          </p>
          <div className="mt-8 flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
            {env.clerk ? (
              <>
                <Button size="xl" asChild><Link href="/sign-up">Get started</Link></Button>
                <Button size="xl" variant="ghost" asChild><Link href="/sign-in">Sign in</Link></Button>
              </>
            ) : (
              <Button size="xl" asChild><Link href="/documents">Continue (local development)</Link></Button>
            )}
          </div>
        </section>

        {/* What an answer looks like: the question, the answer with its page, and the exact words in yellow. It comes
            first, right under the buttons; the picture sits beside it on a computer and, smaller, below it on a phone. */}
        <div className="mx-auto flex w-full max-w-[960px] flex-col items-center gap-8 md:flex-row md:gap-12">
          <figure aria-label="An example answer" className="flex w-full max-w-[560px] flex-col gap-4 rounded-card bg-panel p-5 ring-1 ring-hair md:p-6">
            <p className="max-w-[85%] self-end rounded-[18px] rounded-br-md bg-raised px-4 py-2.5 text-[15px] text-ink shadow-sm">Who fixes the boiler if it breaks?</p>
            <p className="text-[17px] leading-relaxed text-ink">
              <strong className="font-semibold">Your landlord does.</strong> Your lease says they look after the heating and hot water.
              <span className="ml-1.5 inline-flex h-6 items-center gap-1.5 rounded-tag bg-raised px-2 align-[0.1em] text-[13px] font-medium text-ink-soft ring-1 ring-hair">
                <KindDot kind="lease" />Lease, page 13
              </span>
            </p>
            <figcaption className="border-t border-hair pt-3 text-[14px] leading-relaxed text-ink-soft">
              <mark className="quote">“The Landlord shall keep the heating and hot water systems in good repair.”</mark> Lease, page 13
            </figcaption>
          </figure>
          <Art name="landing-hero" className="w-full max-w-[220px] md:max-w-[340px] md:flex-1" sizes="(max-width: 767px) 220px, 340px" />
        </div>

        <section aria-label="Three promises" className="mx-auto grid w-full max-w-[1040px] gap-3 md:grid-cols-3 md:gap-4">
          {PROMISES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex flex-col gap-3 rounded-card bg-panel p-5 ring-1 ring-hair">
              <span aria-hidden className="grid size-[38px] place-items-center rounded-full bg-wash text-ink">
                <Icon className="size-[17px]" strokeWidth={1.8} />
              </span>
              <div className="flex flex-col gap-1">
                <h2 className="text-[16px] leading-snug font-medium text-ink">{title}</h2>
                <p className="text-[14.5px] leading-[1.5] text-ink-soft text-pretty">{text}</p>
              </div>
            </div>
          ))}
        </section>

        <p className="mx-auto max-w-[680px] text-center text-[13px] text-ink-soft">I&apos;m an AI, not a lawyer. I only use your documents, and I show you the page every time.</p>
      </main>
    </div>
  );
}
