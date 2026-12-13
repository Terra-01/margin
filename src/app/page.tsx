import { auth } from "@clerk/nextjs/server";
import { Lock, Quote, Trash } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Brand } from "@/components/brand";
import { KindDot } from "@/components/kind";
import { Button } from "@/components/ui/button";
import { env } from "@/lib/env";

const PROMISES = [
  { icon: Lock, title: "Only you can see your documents", text: "There's no screen anywhere for our team to read them.", cls: "bg-kind-insurance-tint text-kind-insurance" },
  { icon: Quote, title: "Every answer shows its source", text: "Tap any answer to see the exact passage, highlighted.", cls: "bg-kind-lease-tint text-kind-lease" },
  { icon: Trash, title: "Delete means gone", text: "No archive, no trash folder. Gone from Margin right away.", cls: "bg-kind-contract-tint text-kind-contract" },
];

export default async function Welcome() {
  await connection();
  if (env.clerk && (await auth()).userId) redirect("/ask");
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col gap-12 px-5 py-8 sm:px-10 sm:py-12">
      <Brand />
      <div className="grid flex-1 items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
        <div className="flex flex-col gap-7">
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">Ask your paperwork anything. Get the page it came from.</h1>
          <p className="max-w-xl text-lg text-muted-foreground text-pretty">Upload your lease, insurance and contracts. Ask in plain words. Every answer shows exactly where it came from.</p>
          <ul className="flex flex-col gap-4">
            {PROMISES.map(({ icon: Icon, title, text, cls }) => (
              <li key={title} className="flex items-start gap-3.5">
                <span className={`grid size-10 shrink-0 place-items-center rounded-full ${cls}`}><Icon className="size-5" aria-hidden /></span>
                <span className="flex flex-col"><span className="font-medium">{title}</span><span className="text-sm text-muted-foreground">{text}</span></span>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-2 sm:flex-row">
            {env.clerk ? (
              <>
                <Button size="xl" asChild><Link href="/sign-up">Get started</Link></Button>
                <Button size="xl" variant="outline" asChild><Link href="/sign-in">Sign in</Link></Button>
              </>
            ) : (
              <Button size="xl" asChild><Link href="/documents">Continue (local development)</Link></Button>
            )}
          </div>
          <p className="text-sm text-muted-foreground">Answers are drafted by AI, using only your documents. Not legal advice.</p>
        </div>
        <div aria-hidden className="flex flex-col gap-4 rounded-3xl border bg-card p-6 shadow-sm">
          <p className="max-w-[85%] self-end rounded-3xl rounded-br-md bg-muted px-4 py-3">Who fixes the boiler if it breaks?</p>
          <p className="text-lg leading-relaxed">
            <strong className="font-semibold">Your landlord does.</strong> Your lease makes them responsible for heating and hot water
            <span className="mx-1 inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 align-[0.1em] text-[0.8rem] font-semibold"><KindDot kind="lease" />Lease · p.13</span>
          </p>
          <p className="border-t pt-3 text-sm text-muted-foreground">
            <mark className="quote">“The Landlord shall keep the heating and hot water systems in good repair.”</mark> Lease, page 13
          </p>
        </div>
      </div>
    </div>
  );
}
