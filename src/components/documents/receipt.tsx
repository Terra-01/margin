"use client";
import { Check, CircleCheck, Clock, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export type Receipt = { id: string; title: string; items: string[]; createdAt: string };

export function ReceiptDialog({ receipt, open, onOpenChange, aiProvider }: { receipt: Receipt; open: boolean; onOpenChange: (o: boolean) => void; aiProvider: boolean }) {
  const when = new Date(receipt.createdAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="gap-3">
          <span className="grid size-11 place-items-center rounded-full bg-success-tint text-success"><CircleCheck className="size-5" aria-hidden /></span>
          <DialogTitle className="text-xl">“{receipt.title}” is gone.</DialogTitle>
          <DialogDescription>Deletion receipt · {when}</DialogDescription>
        </DialogHeader>
        <ul className="flex flex-col divide-y rounded-xl border px-4">
          {receipt.items.map((t) => (
            <li key={t} className="flex gap-3 py-3 text-[0.95rem]"><Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />{t}</li>
          ))}
          {aiProvider && (
            <li className="flex gap-3 py-3 text-[0.95rem]"><Clock className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />Short passages sent to our AI provider are erased within 30 days</li>
          )}
        </ul>
        <DialogFooter>
          <Button size="xl" onClick={() => onOpenChange(false)}>Done</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Shown on Documents right after a delete, with the receipt one tap away. */
export function DeletedBanner({ receipt, aiProvider }: { receipt: Receipt; aiProvider: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  return (
    <div role="status" className="flex flex-wrap items-center gap-3 rounded-2xl bg-success-tint p-3 pl-4">
      <Check className="size-5 shrink-0 text-success" aria-hidden />
      <span className="min-w-0 flex-[1_1_12rem] font-medium">“{receipt.title}” was deleted. Nothing of it is left in Margin.</span>
      <Button variant="outline" size="xl" onClick={() => setOpen(true)}>View receipt</Button>
      <Button variant="ghost" size="icon-xl" aria-label="Dismiss" onClick={() => router.replace("/documents")}><X /></Button>
      <ReceiptDialog receipt={receipt} open={open} onOpenChange={setOpen} aiProvider={aiProvider} />
    </div>
  );
}

export function ReceiptRow({ receipt, aiProvider }: { receipt: Receipt; aiProvider: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="flex min-h-12 w-full items-center gap-3 rounded-xl px-2 text-left hover:bg-muted">
        <CircleCheck className="size-5 shrink-0 text-success" aria-hidden />
        <span className="min-w-0 flex-1 truncate">{receipt.title}</span>
        <span className="text-sm text-muted-foreground">{new Date(receipt.createdAt).toLocaleDateString(undefined, { dateStyle: "medium" })}</span>
      </button>
      <ReceiptDialog receipt={receipt} open={open} onOpenChange={setOpen} aiProvider={aiProvider} />
    </>
  );
}
