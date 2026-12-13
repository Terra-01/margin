"use client";
import { Ellipsis, Layers, Trash, Upload } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { Kind } from "@/lib/domain/kinds";
import { AddDocumentDialog } from "./add-document-dialog";
import { DeleteDocumentDialog } from "./delete-document-dialog";

export function DocumentMenu({ documentId, title, kind, versionCount }: { documentId: string; title: string; kind: Kind; versionCount: number }) {
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState(false);
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon-xl" aria-label="More actions"><Ellipsis /></Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuItem className="h-11 gap-2.5" onSelect={() => setAdding(true)}><Upload />Upload new version</DropdownMenuItem>
          <DropdownMenuItem className="h-11 gap-2.5" asChild><Link href={`/documents/${documentId}?tab=versions`}><Layers />See versions</Link></DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="h-11 gap-2.5" variant="destructive" onSelect={() => setDeleting(true)}><Trash />Delete…</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <AddDocumentDialog target={{ documentId, title, kind }} open={adding} onOpenChange={setAdding} />
      <DeleteDocumentDialog documentId={documentId} title={title} versionCount={versionCount} open={deleting} onOpenChange={setDeleting} />
    </>
  );
}
