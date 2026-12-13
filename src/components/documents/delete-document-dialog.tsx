"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { Kind } from "@/lib/domain/kinds";
import { KIND_NOUN } from "./words";

/** Confirm what can't be undone: a question, one sentence of what goes, the act and the safe choice (focused). */
export function DeleteDocumentDialog({ documentId, title, kind = "other", versionCount, open, onOpenChange }: { documentId: string; title: string; kind?: Kind; versionCount: number; open: boolean; onOpenChange: (o: boolean) => void }) {
  const router = useRouter();
  const keep = useRef<HTMLButtonElement>(null);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const matches = typed.trim().toLowerCase() === "delete";

  async function remove() {
    setBusy(true);
    setError(null);
    let d: { receiptId?: string; error?: string } = {};
    let ok = false;
    try {
      const r = await fetch(`/api/documents/${documentId}`, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ confirm: typed }) });
      ok = r.ok;
      d = r.status >= 500 ? { error: "I couldn't delete it. That's on my side, and nothing was removed. Please try again." } : await r.json();
    } catch {
      d = { error: "I couldn't delete it. Check your connection, then try again. Nothing was removed." };
    }
    if (!ok || !d.receiptId) {
      setBusy(false);
      setError(d.error ?? "I couldn't delete it. Nothing was removed. Please try again.");
      return;
    }
    onOpenChange(false);
    router.push(`/documents?deleted=${d.receiptId}`);
    router.refresh();
  }

  const files = versionCount > 2 ? `all ${versionCount} of its files` : versionCount === 2 ? "both of its files" : "the file";
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (busy) return;
        onOpenChange(o);
        if (!o) { setTyped(""); setError(null); }
      }}
    >
      <DialogContent className="md:max-w-[30rem]" onOpenAutoFocus={(e) => { e.preventDefault(); keep.current?.focus(); }}>
        <DialogHeader>
          <DialogTitle>Delete “{title}”?</DialogTitle>
          <DialogDescription>
            This removes {files}, its summary and its quotes in past answers, for good. There&apos;s no undo.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="confirm-delete" className="text-sm font-medium text-ink">Type <strong className="font-semibold">delete</strong> to confirm</label>
          <Input id="confirm-delete" value={typed} onChange={(e) => setTyped(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && matches && !busy) remove(); }} autoComplete="off" autoCapitalize="off" spellCheck={false} />
        </div>
        {error && <p role="alert" className="rounded-row bg-bad-wash p-3 text-[14px] text-bad-ink text-pretty">{error}</p>}
        <DialogFooter>
          <Button ref={keep} variant="outline" size="xl" disabled={busy} onClick={() => onOpenChange(false)}>Keep it</Button>
          <Button size="xl" variant="destructive-solid" disabled={!matches} pending={busy} pendingLabel="Deleting…" onClick={remove}>
            Delete this {KIND_NOUN[kind]}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
