"use client";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function CopyAnswer({ text }: { text: string }) {
  return (
    <Button variant="ghost" size="xl" onClick={() => navigator.clipboard.writeText(text).then(() => toast.success("Copied, with its sources."))}>
      <Copy />Copy with sources
    </Button>
  );
}
