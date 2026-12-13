"use client";
import { LoaderCircle, Trash, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export function DeleteDocumentDialog({ documentId, title, versionCount, open, onOpenChange }: { documentId: string; title: string; versionCount: number; open: boolean; onOpenChange: (o: boolean) => void }) {
  const router = useRouter();
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const matches = typed.trim().toLowerCase() === "delete";

  async function remove() {
    setBusy(true);
    setError(null);
    const r = await fetch(`/api/documents/${documentId}`, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ confirm: typed }) });
    const d = (await r.json()) as { receiptId?: string; error?: string };
    if (!r.ok || !d.receiptId) {
      setBusy(false);
      setError(d.error ?? "That didn't work. Please try again.");
      return;
    }
    onOpenChange(false);
    router.push(`/documents?deleted=${d.receiptId}`);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) { setTyped(""); setError(null); } }}>
      <DialogContent className="sm:max-w-md" onOpenAutoFocus={(e) => e.preventDefault()}>
        <DialogHeader className="gap-3">
          <span className="grid size-11 place-items-center rounded-full bg-destructive/10 text-destructive"><Trash className="size-5" aria-hidden /></span>
          <DialogTitle className="text-xl">Delete “{title}” for good?</DialogTitle>
          <DialogDescription className="text-[0.95rem]">There&apos;s no trash or archive. Once it&apos;s gone, it&apos;s gone.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">This removes</p>
          <ul className="flex flex-col gap-2 text-[0.95rem]">
            {[versionCount > 1 ? `All ${versionCount} files: every version and amendment` : "The file", "Its overview and everything used to search it", "Its quotes in past answers. They'll say “source deleted”."].map((t) => (
              <li key={t} className="flex gap-2.5"><X className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden />{t}</li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="confirm-delete" className="block text-sm font-medium">Type <strong className="font-semibold">delete</strong> to confirm</label>
          <Input id="confirm-delete" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" className="h-11" />
        </div>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="outline" size="xl" onClick={() => onOpenChange(false)}>Keep it</Button>
          <Button size="xl" className="bg-destructive text-white hover:bg-destructive/90" disabled={!matches || busy} onClick={remove}>
            {busy && <LoaderCircle className="animate-spin" />}Delete forever
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
