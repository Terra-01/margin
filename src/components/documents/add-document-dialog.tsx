"use client";
import { FileUp, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { KindTile } from "@/components/kind";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Spinner } from "@/components/ui/spinner";
import { KIND_LABEL, KINDS, guessKind, titleFromFileName, type Kind } from "@/lib/domain/kinds";
import { DAILY_LIMITS, MAX_DOCUMENTS, MAX_FILE_BYTES, MAX_PAGES, acceptedType } from "@/lib/limits";
import { cn } from "@/lib/utils";
import { aKind } from "./words";

type Role = "replacement" | "amendment";
type Target = { documentId: string; title: string; kind: Kind; role?: Role };
type Match = { id: string; title: string; kind: Kind } | null;
/** One decision per screen: the file, how it fits a document you have, what kind it is, its name. */
type Step = "file" | "fit" | "kind" | "name";
type Fit = Role | "separate";

const MB = MAX_FILE_BYTES / 1024 / 1024;
const size = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);

/** A choice drawn as a card: the whole card is the press, the picked one wears Calwyn's blue (a picked state). */
const OPTION =
  "flex min-h-11 cursor-pointer items-start gap-3 rounded-row border border-edge bg-raised px-3.5 py-3 text-[15px] leading-snug font-normal transition-colors hover:bg-[var(--c-fill)] has-[[data-state=checked]]:border-blue has-[[data-state=checked]]:bg-blue-soft has-[[data-state=checked]]:shadow-[inset_0_0_0_1px_var(--c-blue)]";

/** A side letter and its like change a document; a year or "new" in the name means a newer copy. Otherwise I don't guess. */
const CHANGE_NAME = /\b(side ?letters?|amendments?|addend(um|a|ums)|variations?|riders?|endorsements?)\b/i;
const NEWER_NAME = /\b((19|20)\d\d|new|newer|updated?|renew(al|ed)?|latest)\b/i;
function guessFit(fileName: string): Role | null {
  const name = fileName.replace(/\.[a-z0-9]+$/i, "").replace(/[_\-.]+/g, " ");
  if (CHANGE_NAME.test(name)) return "amendment";
  if (NEWER_NAME.test(name)) return "replacement";
  return null;
}

/** The cost before acting, with both allowances in one sentence so they aren't mixed up: how many documents you can
 *  keep (a newer copy or a change doesn't take one) and how many files you can add a day. */
function costLine(used: number, newDocument: boolean) {
  const limit = DAILY_LIMITS.upload;
  const allowance = newDocument ? `You can keep ${MAX_DOCUMENTS} documents and add up to ${limit} files a day.` : `You can add up to ${limit} files a day.`;
  if (used >= limit) return `${allowance} You've added all ${limit} today, so you can add more tomorrow.`;
  const left = limit - used - 1;
  return `${allowance} ${left === 0 ? `This is the last of today's ${limit}.` : `This uses 1 of today's ${limit}; ${left} left.`}`;
}

const FITS: { v: Fit; t: string; d: string }[] = [
  { v: "replacement", t: "A newer copy", d: "It takes the old one's place in answers. I'll keep the old one for your records." },
  { v: "amendment", t: "A change to it", d: "Like a side letter. I'll keep both, and the change wins where they disagree." },
  { v: "separate", t: "A different document", d: "I'll keep it on its own." },
];

/** The one place files are added: new documents, newer copies and changes, and spotting a newer copy of one you have. */
export function AddDocumentDialog({ target, trigger, open: openProp, onOpenChange, uploadsUsed = 0 }: { target?: Target; trigger?: React.ReactNode; open?: boolean; onOpenChange?: (o: boolean) => void; uploadsUsed?: number }) {
  const router = useRouter();
  const [openState, setOpenState] = useState(false);
  const open = openProp ?? openState;
  const [step, setStep] = useState<Step>("file");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [match, setMatch] = useState<Match>(null);
  const [fit, setFit] = useState<Fit | null>(target?.role ?? null);
  const [kind, setKind] = useState<Kind>(target?.kind ?? "other");
  const [picking, setPicking] = useState(false);
  const [title, setTitle] = useState("");
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);

  function reset() {
    setStep("file"); setFile(null); setError(null); setChecking(false); setMatch(null); setFit(target?.role ?? null);
    setKind(target?.kind ?? "other"); setPicking(false); setTitle(""); setLabel(""); setBusy(false);
  }
  const setOpen = (o: boolean) => {
    if (busy && !o) return;
    (onOpenChange ?? setOpenState)(o);
  };

  async function pick(f: File | undefined) {
    if (!f) return;
    setError(null);
    if (!acceptedType(f)) return setError("I can only read PDF and Word (.docx) files for now. Try a different file.");
    if (f.size > MB * 1024 * 1024) return setError(`This file is ${size(f.size)}, and I can take up to ${MB} MB. Try a smaller copy.`);
    setFile(f);
    if (target) {
      setFit(target.role ?? guessFit(f.name));
      return setStep("fit");
    }
    setChecking(true);
    let guess: { kind: Kind; title: string; match: Match } = { kind: guessKind(f.name), title: titleFromFileName(f.name), match: null };
    try {
      const r = await fetch("/api/documents/match", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fileName: f.name }) });
      if (r.ok) guess = (await r.json()) as typeof guess;
    } catch {
      // The guess is a help, not a must: carry on with the file name's.
    }
    setChecking(false);
    setKind(guess.kind); setTitle(guess.title); setMatch(guess.match); setPicking(guess.kind === "other");
    setFit(guessFit(f.name));
    setStep(guess.match ? "fit" : "kind");
  }

  const versionOf = target ?? (match && fit && fit !== "separate" ? { documentId: match.id, title: match.title, kind: match.kind } : null);
  const role: Role = fit === "amendment" ? "amendment" : "replacement";

  function back() {
    setError(null);
    if (step === "name") return setStep("kind");
    if (step === "kind" && match) return setStep("fit");
    setFile(null); setMatch(null); setStep("file");
  }

  async function submit() {
    if (!file) return;
    setBusy(true);
    setError(null);
    const form = new FormData();
    form.set("file", file);
    form.set("kind", versionOf?.kind ?? kind);
    if (versionOf) {
      form.set("documentId", versionOf.documentId);
      form.set("role", role);
      if (role === "amendment" && label.trim()) form.set("label", label.trim());
    } else if (title.trim()) form.set("title", title.trim());
    let d: { documentId?: string; error?: string } = {};
    let ok = false;
    try {
      const r = await fetch("/api/documents", { method: "POST", body: form });
      ok = r.ok;
      d = r.status >= 500 ? { error: "I couldn't add it. That's on my side, and nothing was changed. Please try again." } : await r.json().catch(() => ({}));
    } catch {
      d = { error: "I couldn't add it. Check your connection, then try again." };
    }
    if (!ok || !d.documentId) {
      setBusy(false);
      setError(d.error ?? "I couldn't add it. Nothing was changed. Please try again.");
      return;
    }
    // No toast: the page it opens shows how the file is doing, including when I couldn't read it.
    setBusy(false);
    setOpen(false);
    router.push(`/documents/${d.documentId}${versionOf ? "?tab=versions" : ""}`);
    router.refresh();
  }

  const head: Record<Step, { title: string; line: string }> = {
    file: { title: target ? `Add to “${target.title}”` : "Add a document", line: `A PDF or Word file of up to ${MAX_PAGES} pages, about ${MB} MB. Only you can see it.` },
    fit: target
      ? { title: "Is this a newer copy, or a change?", line: `It goes with “${target.title}”.` }
      : { title: `How does this go with “${match?.title}”?`, line: "Its name is close to one you already have." },
    kind: picking
      ? { title: "What kind of document is it?", line: "Pick the closest one." }
      : { title: `This looks like ${aKind(kind)}. Right?`, line: "I guessed from the file name." },
    name: { title: "What should I call it?", line: "This is the name you'll see in your list." },
  };
  const cost = <p className="text-[13.5px] text-ink-soft">{costLine(uploadsUsed, !versionOf)}</p>;
  const backButton = (
    <Button variant="ghost" size="xl" onClick={back} disabled={busy} className="sm:mr-auto">Back</Button>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      {/* On a computer the steps scroll inside a clipped inner box, so a scrollbar never shows past the rounded corner. */}
      <DialogContent className="sm:max-w-lg md:max-w-[34rem] md:overflow-hidden md:p-0" onCloseAutoFocus={reset}>
        <div className="max-md:contents md:grid md:max-h-[88vh] md:gap-4 md:overflow-y-auto md:p-8">
          <DialogHeader>
            <DialogTitle>{head[step].title}</DialogTitle>
            <DialogDescription>{head[step].line}</DialogDescription>
          </DialogHeader>

          {step === "file" && !checking && (
            <label
              htmlFor="file-input"
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => { e.preventDefault(); setDragging(false); pick(e.dataTransfer.files[0]); }}
              className={cn(
                "flex cursor-pointer flex-col items-center gap-3 rounded-card border-[1.5px] border-dashed border-edge bg-panel px-4 py-9 text-center transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blue",
                dragging && "border-ink bg-wash",
              )}
            >
              <span aria-hidden className="grid size-14 place-items-center rounded-full bg-raised text-ink shadow-[var(--sh-sm)]"><FileUp className="size-6" strokeWidth={1.7} /></span>
              <span className="text-[15px] font-medium text-ink max-md:hidden">Drop a file here, or</span>
              <span className="inline-flex h-[var(--control-height)] items-center rounded-[var(--control-radius)] bg-[var(--control-action-fill)] px-4 text-[14px] font-medium text-[var(--control-action-text)]">Choose a file</span>
              <input id="file-input" type="file" className="sr-only" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
            </label>
          )}

          {file && (
            <div className="flex items-center gap-3 rounded-row bg-panel p-2.5 pl-3 ring-1 ring-hair">
              <KindTile kind={versionOf?.kind ?? kind} size="sm" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-[14.5px] font-medium text-ink">{file.name}</span>
                <span className="text-[13px] text-ink-soft">{size(file.size)}</span>
              </span>
              {checking ? (
                <span role="status" className="flex items-center gap-2 pr-2 text-[13.5px] text-ink-soft"><Spinner />Checking what this is…</span>
              ) : (
                <Button variant="ghost" size="icon" aria-label="Choose a different file" disabled={busy} onClick={() => { setFile(null); setMatch(null); setStep("file"); setError(null); }}>
                  <X />
                </Button>
              )}
            </div>
          )}

          {step === "fit" && (
            <div className="flex flex-col gap-3">
              <RadioGroup value={fit ?? ""} onValueChange={(v) => setFit(v as Fit)} aria-label="What this file is" className="gap-2">
                {FITS.filter((o) => o.v !== "separate" || !target).map((o) => (
                  <Label key={o.v} htmlFor={`fit-${o.v}`} className={OPTION}>
                    <RadioGroupItem id={`fit-${o.v}`} value={o.v} className="mt-0.5" />
                    <span className="flex flex-col gap-0.5">
                      <span className="font-medium text-ink">{o.t}</span>
                      <span className="text-[14px] text-ink-soft">{o.d}</span>
                    </span>
                  </Label>
                ))}
              </RadioGroup>
              {fit === "amendment" && (
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="amend-label">What does it change? (optional)</Label>
                  <Input id="amend-label" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="For example, notice period" maxLength={80} />
                </div>
              )}
            </div>
          )}

          {step === "kind" && picking && (
            <RadioGroup value={kind} onValueChange={(v) => setKind(v as Kind)} aria-label="Kind of document" className="grid-cols-2 gap-2">
              {KINDS.map((k) => (
                <Label key={k} htmlFor={`kind-${k}`} className={cn(OPTION, "items-center")}>
                  <RadioGroupItem id={`kind-${k}`} value={k} />
                  <KindTile kind={k} size="sm" />
                  <span className="font-medium text-ink">{KIND_LABEL[k]}</span>
                </Label>
              ))}
            </RadioGroup>
          )}

          {step === "name" && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="doc-title">Name</Label>
              <Input id="doc-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={140} autoFocus />
            </div>
          )}

          {error && <p role="alert" className="rounded-row bg-amber-wash p-3 text-[14px] text-amber-ink text-pretty">{error}</p>}

          {step === "fit" && (
            <>
              {fit && fit !== "separate" && cost}
              <DialogFooter>
                {backButton}
                {fit === null || fit === "separate" ? (
                  <Button size="xl" disabled={!fit} onClick={() => setStep("kind")}>Continue</Button>
                ) : (
                  <Button size="xl" onClick={submit} pending={busy} pendingLabel="Adding…">{fit === "amendment" ? "Add this change" : "Add this copy"}</Button>
                )}
              </DialogFooter>
            </>
          )}
          {step === "kind" && (
            <DialogFooter>
              {backButton}
              {picking ? (
                <Button size="xl" onClick={() => setStep("name")}>Continue</Button>
              ) : (
                <>
                  <Button variant="outline" size="xl" onClick={() => setPicking(true)}>Not quite</Button>
                  <Button size="xl" onClick={() => setStep("name")}>Yes</Button>
                </>
              )}
            </DialogFooter>
          )}
          {step === "name" && (
            <>
              {cost}
              <DialogFooter>
                {backButton}
                <Button size="xl" onClick={submit} pending={busy} pendingLabel="Adding…" disabled={!title.trim()}>Add this document</Button>
              </DialogFooter>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
