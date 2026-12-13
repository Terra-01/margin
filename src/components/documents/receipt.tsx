"use client";
import { Check, ChevronRight, Clock, ReceiptText, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Art } from "@/components/art";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { shortDay } from "./words";

export type Receipt = { id: string; title: string; items: string[]; createdAt: string };

/** A receipt's lines in plain words, as a list of what went. Older receipts were stored in older words, so those are
 *  said the new way here: the items are kept as text. */
const files = (n: string) => `${n === "2" ? "Both files" : `All ${n} files`}: every copy and every change`;
function plain(item: string) {
  return item
    .replace(/^Removed the file$/, "The file")
    .replace(/^Removed all (\d+) files \(every (?:version and amendment|copy and change)\)$/, (_, n: string) => files(n))
    .replace(/^Removed its (?:overview|summary) and everything used to search it$/, "Its summary, and everything I used to search it")
    .replace(/^Removed it from (\d+) past answers?\. They now say “source deleted”\.$/, (_, n: string) =>
      `Its quotes in ${n === "1" ? "1 past answer. It now says" : `${n} past answers. They now say`} “The document behind this answer was deleted.”`)
    .replace(/^No past answers used it$/, "No past answers used it, so none changed");
}

/** Calwyn's house date, "Sun 13 Dec", and its 24-hour time where the moment matters: "Sun 13 Dec, 23:46". */
const day = (iso: string) => shortDay(new Date(iso));
const dayTime = (iso: string) => `${day(iso)}, ${new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false })}`;

export function ReceiptDialog({ receipt, open, onOpenChange, aiProvider }: { receipt: Receipt; open: boolean; onOpenChange: (o: boolean) => void; aiProvider: boolean }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>“{receipt.title}” is gone.</DialogTitle>
          <DialogDescription>Receipt · Deleted {dayTime(receipt.createdAt)}</DialogDescription>
        </DialogHeader>
        <Art name="deleted-gone" decorative className="w-[128px] max-md:w-[104px]" sizes="128px" />
        <div className="flex flex-col gap-2">
          <h3 className="text-[13px] text-ink-soft">What I removed</h3>
          <ul className="flex flex-col divide-y divide-hair rounded-card bg-panel px-4 ring-1 ring-hair">
            {receipt.items.map((t) => (
              <li key={t} className="flex gap-3 py-3 text-[14.5px] leading-snug text-ink">
                <Check className="mt-0.5 size-4 shrink-0 text-good-ink" strokeWidth={2} aria-hidden />
                {plain(t)}
              </li>
            ))}
            {aiProvider && (
              <li className="flex gap-3 py-3 text-[14.5px] leading-snug text-ink-soft">
                <Clock className="mt-0.5 size-4 shrink-0" strokeWidth={1.8} aria-hidden />
                Any short parts I sent to the AI are deleted there within 30 days
              </li>
            )}
          </ul>
        </div>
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
    <div role="status" className="flex flex-wrap items-center gap-3 rounded-card bg-panel p-3 pl-4 ring-1 ring-hair">
      <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-good-wash text-good-ink">
        <Check className="size-4" strokeWidth={2} />
      </span>
      <span className="min-w-0 flex-[1_1_12rem] text-[15px] font-medium text-ink">“{receipt.title}” was deleted. Nothing of it is left.</span>
      <Button variant="outline" size="xl" onClick={() => setOpen(true)}>View receipt</Button>
      <Button variant="ghost" size="icon-xl" aria-label="Dismiss" onClick={() => router.replace("/documents")}><X /></Button>
      <ReceiptDialog receipt={receipt} open={open} onOpenChange={setOpen} aiProvider={aiProvider} />
    </div>
  );
}

/** One receipt in Your data's list: a flat row that opens it. */
export function ReceiptRow({ receipt, aiProvider }: { receipt: Receipt; aiProvider: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex min-h-11 w-full items-center gap-3 rounded-row px-2 py-2 text-left outline-none transition-colors hover:bg-wash focus-visible:outline-2 focus-visible:outline-blue"
      >
        <ReceiptText className="size-4 shrink-0 text-ink-soft" strokeWidth={1.8} aria-hidden />
        {/* On a phone the date sits under the name, so the name keeps the row's width. */}
        <span className="flex min-w-0 flex-1 flex-col md:flex-row md:items-center md:gap-3">
          <span className="min-w-0 truncate text-[14.5px] text-ink md:flex-1">“{receipt.title}”</span>
          <span className="text-[13px] text-ink-soft tabular-nums md:shrink-0">Deleted {day(receipt.createdAt)}</span>
        </span>
        <ChevronRight className="size-4 shrink-0 text-ghost" strokeWidth={1.8} aria-hidden />
      </button>
      <ReceiptDialog receipt={receipt} open={open} onOpenChange={setOpen} aiProvider={aiProvider} />
    </>
  );
}
