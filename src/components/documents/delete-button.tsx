"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DeleteDocumentDialog } from "./delete-document-dialog";

export function DeleteButton({ documentId, title, versionCount, label = "Remove it" }: { documentId: string; title: string; versionCount: number; label?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" size="xl" onClick={() => setOpen(true)}>{label}</Button>
      <DeleteDocumentDialog documentId={documentId} title={title} versionCount={versionCount} open={open} onOpenChange={setOpen} />
    </>
  );
}
