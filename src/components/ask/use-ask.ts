"use client";
import { useRouter } from "next/navigation";
import { createElement, useState } from "react";
import { toast } from "sonner";
import { PendingAnswer } from "./pending-answer";

/** Ask a question and go to its answer. Answers usually take a few seconds. What was typed stays in the box on failure. */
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
      const d = (await r.json().catch(() => ({}))) as { id?: string; error?: string };
      if (r.ok && d.id) return router.push(`/ask/${d.id}`);
      // A 400 is ours to explain (a limit, a question too short); anything else is on our side.
      toast.error(r.status === 400 && d.error ? d.error : "That's on our side. Your documents are safe; try asking again.");
    } catch {
      toast.error("I couldn't reach Margin. Check your connection and try again.");
    }
    setAsked(null);
  }
  // Render this wherever the hook is used: the question and the named steps while the answer is made.
  const pendingView = asked ? createElement(PendingAnswer, { question: asked }) : null;
  return { ask, pending, pendingView };
}
