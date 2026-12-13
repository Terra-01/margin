"use client";
import { useRouter } from "next/navigation";
import { createElement, useState } from "react";
import { toast } from "sonner";
import { PendingAnswer } from "./pending-answer";

/** Ask a question and go to its answer. Answers usually take a few seconds. */
export function useAsk() {
  const router = useRouter();
  const [asked, setAsked] = useState<string | null>(null);
  const pending = asked !== null;
  async function ask(question: string, scopeDocumentId: string | null) {
    if (pending) return;
    if (question.trim().length < 3) return toast.error("Type a question first. Anything about your documents.");
    setAsked(question.trim());
    try {
      const r = await fetch("/api/questions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question, scopeDocumentId }) });
      const d = (await r.json()) as { id?: string; error?: string };
      if (!r.ok || !d.id) throw new Error(d.error ?? "Something went wrong. Please try again.");
      router.push(`/ask/${d.id}`);
    } catch (e) {
      toast.error((e as Error).message);
      setAsked(null);
    }
  }
  // Render this wherever the hook is used: the question and live progress, the way chat apps show a reply coming.
  const pendingView = asked ? createElement(PendingAnswer, { question: asked }) : null;
  return { ask, pending, pendingView };
}
