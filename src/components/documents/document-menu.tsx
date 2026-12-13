"use client";
import { Ellipsis, Files, Trash, Upload } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { Kind } from "@/lib/domain/kinds";
import { AddDocumentDialog } from "./add-document-dialog";
import { DeleteDocumentDialog } from "./delete-document-dialog";
import { KIND_NOUN } from "./words";

export function DocumentMenu({ documentId, title, kind, versionCount, uploadsUsed }: { documentId: string; title: string; kind: Kind; versionCount: number; uploadsUsed?: number }) {
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState(false);
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon-xl" aria-label="More actions"><Ellipsis /></Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuItem onSelect={() => setAdding(true)}><Upload />Add a newer copy or change</DropdownMenuItem>
          <DropdownMenuItem asChild><Link href={`/documents/${documentId}?tab=versions`}><Files />See copies and changes</Link></DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onSelect={() => setDeleting(true)}><Trash />Delete this {KIND_NOUN[kind]}…</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <AddDocumentDialog target={{ documentId, title, kind }} open={adding} onOpenChange={setAdding} uploadsUsed={uploadsUsed} />
      <DeleteDocumentDialog documentId={documentId} title={title} kind={kind} versionCount={versionCount} open={deleting} onOpenChange={setDeleting} />
    </>
  );
}
