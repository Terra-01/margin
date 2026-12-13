"use client";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FIELD_LABEL } from "@/components/ui/field-look";
import { Input } from "@/components/ui/input";

const PHRASE = "delete everything";
const FAILED = "That didn't work, so nothing was deleted. Please try again.";

/** Delete everything: a question, one sentence of what goes, the typed phrase, and the safe answer focused. A refusal
 *  is said inside the dialog, so the typed phrase is kept. */
export function DeleteAccount() {
  const router = useRouter();
  const keep = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    setError(null);
    try {
      const r = await fetch("/api/account", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ confirm: typed }) });
      if (!r.ok) {
        setError(((await r.json().catch(() => ({}))) as { error?: string }).error ?? FAILED);
        setBusy(false);
        return;
      }
    } catch {
      setError(FAILED);
      setBusy(false);
      return;
    }
    router.replace("/");
    router.refresh();
  }

  function change(o: boolean) {
    if (busy) return;
    setOpen(o);
    if (!o) {
      setTyped("");
      setError(null);
    }
  }

  return (
    <Dialog open={open} onOpenChange={change}>
      <DialogTrigger asChild>
        <Button variant="outline" size="xl" className="text-bad-ink"><Trash2 />Delete everything…</Button>
      </DialogTrigger>
      <DialogContent
        className="sm:max-w-md"
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          keep.current?.focus();
        }}
      >
        <DialogHeader>
          <DialogTitle>Delete your account and everything in it?</DialogTitle>
          <DialogDescription>Your account, every document and every copy of it, every answer and every receipt go for good. This can&apos;t be undone.</DialogDescription>
        </DialogHeader>
        <div>
          <label htmlFor="confirm-account" className={FIELD_LABEL}>Type <strong className="font-semibold text-ink">{PHRASE}</strong> to confirm</label>
          <Input id="confirm-account" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" aria-invalid={error ? true : undefined} aria-describedby={error ? "confirm-account-error" : undefined} />
          {error && <p id="confirm-account-error" role="alert" className="mt-2 text-[14px] text-bad-ink">{error}</p>}
        </div>
        <DialogFooter>
          <Button ref={keep} variant="outline" size="xl" onClick={() => change(false)} disabled={busy}>Keep my account</Button>
          <Button size="xl" variant="destructive-solid" disabled={typed.trim().toLowerCase() !== PHRASE} pending={busy} pendingLabel="Deleting everything…" onClick={run}>
            Delete everything
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
