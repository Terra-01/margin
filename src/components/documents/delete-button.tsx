"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Kind } from "@/lib/domain/kinds";
import { DeleteDocumentDialog } from "./delete-document-dialog";

export function DeleteButton({ documentId, title, kind, versionCount, label = "Delete it" }: { documentId: string; title: string; kind?: Kind; versionCount: number; label?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" size="xl" onClick={() => setOpen(true)}>{label}</Button>
      <DeleteDocumentDialog documentId={documentId} title={title} kind={kind} versionCount={versionCount} open={open} onOpenChange={setOpen} />
    </>
  );
}
