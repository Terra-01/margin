"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

/** Ask a question and go to its answer. Answers usually take a few seconds. */
export function useAsk() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  async function ask(question: string, scopeDocumentId: string | null) {
    if (pending) return;
    if (question.trim().length < 3) return toast.error("Type a question first. Anything about your documents.");
    setPending(true);
    try {
      const r = await fetch("/api/questions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question, scopeDocumentId }) });
      const d = (await r.json()) as { id?: string; error?: string };
      if (!r.ok || !d.id) throw new Error(d.error ?? "Something went wrong. Please try again.");
      router.push(`/ask/${d.id}`);
    } catch (e) {
      toast.error((e as Error).message);
      setPending(false);
    }
  }
  return { ask, pending };
}
