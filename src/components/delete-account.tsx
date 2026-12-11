"use client";
import { LoaderCircle, Trash } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

const PHRASE = "delete everything";

export function DeleteAccount() {
  const router = useRouter();
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  async function run() {
    setBusy(true);
    const r = await fetch("/api/account", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ confirm: typed }) });
    if (!r.ok) {
      setBusy(false);
      toast.error(((await r.json()) as { error?: string }).error ?? "That didn't work. Please try again.");
      return;
    }
    router.replace("/");
    router.refresh();
  }
  return (
    <Dialog onOpenChange={(o) => !o && setTyped("")}>
      <DialogTrigger asChild>
        <Button variant="outline" size="xl" className="text-destructive"><Trash />Delete everything…</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md" onOpenAutoFocus={(e) => e.preventDefault()}>
        <DialogHeader className="gap-3">
          <span className="grid size-11 place-items-center rounded-full bg-destructive/10 text-destructive"><Trash className="size-5" aria-hidden /></span>
          <DialogTitle className="text-xl">Delete your account and everything in it?</DialogTitle>
          <DialogDescription className="text-[0.95rem]">Every document, version, answer and receipt, and your sign-in. This can&apos;t be undone.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="confirm-account" className="block text-sm font-medium">Type <strong className="font-semibold">{PHRASE}</strong> to confirm</label>
          <Input id="confirm-account" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" className="h-11" />
        </div>
        <DialogFooter className="gap-2 sm:gap-2">
          <Button size="xl" className="bg-destructive text-white hover:bg-destructive/90" disabled={typed.trim().toLowerCase() !== PHRASE || busy} onClick={run}>
            {busy && <LoaderCircle className="animate-spin" />}Delete everything
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
