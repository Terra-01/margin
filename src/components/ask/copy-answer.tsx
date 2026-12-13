"use client";
import { Copy } from "lucide-react";
import { copyWithReceipt } from "@/components/sources/copy";
import { Button } from "@/components/ui/button";

export function CopyAnswer({ text }: { text: string }) {
  return (
    <Button variant="ghost" size="xl" onClick={() => copyWithReceipt(text, "Copied, with its sources.")}>
      <Copy />Copy with sources
    </Button>
  );
}
