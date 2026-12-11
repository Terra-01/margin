"use client";
import { FileUp, Layers, LoaderCircle, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { KindDot, KindTile } from "@/components/kind";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { KIND_LABEL, KINDS, type Kind } from "@/lib/domain/kinds";
import { ACCEPTED, MAX_FILE_BYTES } from "@/lib/limits";
import { cn } from "@/lib/utils";

type Target = { documentId: string; title: string; kind: Kind; role?: "replacement" | "amendment" };
type Match = { id: string; title: string; kind: Kind } | null;

const OPTION = "flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border bg-background p-3.5 font-normal leading-snug";
const OPTION_ON = "border-foreground bg-muted";
const RING = "border-foreground/40";

const size = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);

function RoleChoice({ role, setRole, label, setLabel }: { role: "replacement" | "amendment"; setRole: (r: "replacement" | "amendment") => void; label: string; setLabel: (s: string) => void }) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 font-medium">What is the new file?</legend>
      <RadioGroup value={role} onValueChange={(v) => setRole(v as "replacement" | "amendment")} className="gap-2">
        {[
          { v: "replacement", t: "A replacement", d: "A renewed or re-signed copy. It becomes the current version." },
          { v: "amendment", t: "A change to part of it", d: "A side letter or amendment. Both are kept, and the change wins where they disagree." },
        ].map((o) => (
          <Label key={o.v} htmlFor={`role-${o.v}`} className={cn(OPTION, "items-start", role === o.v && OPTION_ON)}>
            <RadioGroupItem id={`role-${o.v}`} value={o.v} className={cn(RING, "mt-0.5")} />
            <span className="flex flex-col gap-0.5">
              <span className="font-medium">{o.t}</span>
              <span className="text-sm text-muted-foreground">{o.d}</span>
            </span>
          </Label>
        ))}
      </RadioGroup>
      {role === "amendment" && (
        <div className="mt-1 flex flex-col gap-1.5">
          <Label htmlFor="amend-label">What does it change? (optional)</Label>
          <Input id="amend-label" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Notice period" className="h-11" maxLength={80} />
        </div>
      )}
    </fieldset>
  );
}

/** The one place files are added: new documents, new versions, and spotting a newer copy of an existing one. */
export function AddDocumentDialog({ target, trigger, open: openProp, onOpenChange }: { target?: Target; trigger?: React.ReactNode; open?: boolean; onOpenChange?: (o: boolean) => void }) {
  const router = useRouter();
  const [openState, setOpenState] = useState(false);
  const open = openProp ?? openState;
  const setOpen = (o: boolean) => {
    (onOpenChange ?? setOpenState)(o);
    if (!o) reset();
  };
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [match, setMatch] = useState<Match>(null);
  const [asVersion, setAsVersion] = useState(true);
  const [kind, setKind] = useState<Kind>(target?.kind ?? "other");
  const [title, setTitle] = useState("");
  const [role, setRole] = useState<"replacement" | "amendment">(target?.role ?? "replacement");
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);

  function reset() {
    setFile(null); setError(null); setMatch(null); setAsVersion(true); setTitle(""); setRole(target?.role ?? "replacement"); setLabel(""); setBusy(false);
  }

  async function pick(f: File | undefined) {
    if (!f) return;
    setError(null);
    if (!ACCEPTED.includes(f.type)) return setError("Only PDF and Word (.docx) files can be read for now. Spreadsheets and scans are coming later.");
    if (f.size > MAX_FILE_BYTES) return setError(`This file is ${size(f.size)}. The limit is ${MAX_FILE_BYTES / 1024 / 1024} MB for now.`);
    setFile(f);
    if (target) return;
    setChecking(true);
    try {
      const r = await fetch("/api/documents/match", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fileName: f.name }) });
      const d = (await r.json()) as { kind: Kind; title: string; match: Match };
      setKind(d.kind); setTitle(d.title); setMatch(d.match); setAsVersion(!!d.match);
    } finally {
      setChecking(false);
    }
  }

  const versionOf = target ?? (match && asVersion ? { documentId: match.id, title: match.title, kind: match.kind } : null);

  async function submit() {
    if (!file) return;
    setBusy(true);
    const form = new FormData();
    form.set("file", file);
    form.set("kind", versionOf?.kind ?? kind);
    if (versionOf) {
      form.set("documentId", versionOf.documentId);
      form.set("role", role);
      if (role === "amendment" && label) form.set("label", label);
    } else if (title.trim()) form.set("title", title.trim());
    const r = await fetch("/api/documents", { method: "POST", body: form });
    const d = (await r.json()) as { documentId?: string; error?: string };
    if (!r.ok || !d.documentId) {
      setBusy(false);
      setError(d.error ?? "The upload didn't work. Please try again.");
      return;
    }
    toast.success(versionOf ? "Added. Reading the new version now." : "Added. Reading it now.");
    setOpen(false);
    router.push(`/documents/${d.documentId}${versionOf ? "?tab=versions" : ""}`);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{target ? `New version of ${target.title}` : "Add a document"}</DialogTitle>
          <DialogDescription>PDF or Word · up to 50 pages · only you can see it</DialogDescription>
        </DialogHeader>

        {!file && (
          <label
            htmlFor="file-input"
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); pick(e.dataTransfer.files[0]); }}
            className={cn("flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 border-dashed bg-muted/40 px-4 py-9 text-center transition-colors", dragging && "border-foreground bg-muted")}
          >
            <span className="grid size-14 place-items-center rounded-full bg-background text-foreground shadow-sm"><FileUp className="size-6" strokeWidth={1.7} aria-hidden /></span>
            <span className="font-medium">Drop a file here</span>
            <span className="inline-flex h-11 items-center rounded-full bg-primary px-5 text-[0.95rem] font-medium text-primary-foreground">Choose a file</span>
            <input id="file-input" ref={input} type="file" className="sr-only" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={(e) => pick(e.target.files?.[0])} />
          </label>
        )}

        {file && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-3 rounded-xl border p-3">
              <KindTile kind={versionOf?.kind ?? kind} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-medium">{file.name}</span>
                <span className="text-sm text-muted-foreground">{size(file.size)}</span>
              </span>
              <Button variant="ghost" size="icon-xl" aria-label="Choose a different file" onClick={() => { setFile(null); setMatch(null); }}>
                <X />
              </Button>
            </div>

            {checking && <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" />Checking what this is…</p>}

            {!target && match && !checking && (
              <div className="flex flex-col gap-3 rounded-xl border p-4">
                <p className="flex items-start gap-2.5 font-medium"><Layers className="mt-0.5 size-5 shrink-0" aria-hidden />This looks like a newer copy of “{match.title}”.</p>
                <RadioGroup value={asVersion ? "version" : "separate"} onValueChange={(v) => setAsVersion(v === "version")} className="gap-2">
                  {[{ v: "version", t: "Add it as a new version (answers will use it)" }, { v: "separate", t: "Keep it as a separate document" }].map((o) => (
                    <Label key={o.v} htmlFor={`as-${o.v}`} className={cn(OPTION, (asVersion ? "version" : "separate") === o.v && OPTION_ON)}>
                      <RadioGroupItem id={`as-${o.v}`} value={o.v} className={RING} />{o.t}
                    </Label>
                  ))}
                </RadioGroup>
              </div>
            )}

            {versionOf && !checking && <RoleChoice role={role} setRole={setRole} label={label} setLabel={setLabel} />}

            {!versionOf && !checking && (
              <>
                <div className="flex flex-col gap-2">
                  <span className="font-medium" id="kind-label">What is it?</span>
                  <ToggleGroup type="single" variant="outline" value={kind} onValueChange={(v) => v && setKind(v as Kind)} aria-labelledby="kind-label" className="flex flex-wrap justify-start gap-2">
                    {KINDS.map((k) => (
                      <ToggleGroupItem key={k} value={k} className="h-10 gap-2 rounded-full! border px-3.5 data-[state=on]:bg-foreground data-[state=on]:text-background">
                        <KindDot kind={k} />{KIND_LABEL[k]}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                  <p className="text-sm text-muted-foreground">I guessed from the file name. Change it if I got it wrong.</p>
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="doc-title">Name</Label>
                  <Input id="doc-title" value={title} onChange={(e) => setTitle(e.target.value)} className="h-11" maxLength={140} />
                </div>
              </>
            )}
          </div>
        )}

        {error && <p role="alert" className="rounded-xl bg-warning-tint p-3 text-sm text-warning">{error}</p>}

        {file && (
          <DialogFooter className="gap-2 sm:gap-2">
            <Button variant="outline" size="xl" onClick={() => setOpen(false)}>Cancel</Button>
            <Button size="xl" onClick={submit} disabled={busy || checking}>
              {busy && <LoaderCircle className="animate-spin" />}
              {busy ? "Uploading…" : versionOf ? `Add to ${versionOf.title.length > 24 ? "this document" : versionOf.title}` : "Add document"}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
