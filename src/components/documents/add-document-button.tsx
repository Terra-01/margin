"use client";
import { Plus, Upload } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Kind } from "@/lib/domain/kinds";
import { AddDocumentDialog } from "./add-document-dialog";

export function AddDocumentButton({ autoOpen = false, target, label, variant = "default", uploadsUsed }: { uploadsUsed?: number; autoOpen?: boolean; target?: { documentId: string; title: string; kind: Kind; role?: "replacement" | "amendment" }; label?: string; variant?: "default" | "outline" }) {
  const [open, setOpen] = useState(autoOpen);
  return (
    <AddDocumentDialog
      target={target}
      uploadsUsed={uploadsUsed}
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button size="xl" variant={variant}>
          {target ? <Upload /> : <Plus />}
          {label ?? (target ? "Add a newer copy or change" : "Add a document")}
        </Button>
      }
    />
  );
}
