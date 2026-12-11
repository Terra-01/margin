"use client";
import { Columns2 } from "lucide-react";
import { useSources, type SourceRef } from "@/components/sources/source-context";
import { Button } from "@/components/ui/button";

export function CompareButton({ applies, replaced }: { applies: SourceRef; replaced: SourceRef }) {
  const { compare } = useSources();
  return (
    <Button variant="outline" size="xl" onClick={() => compare(applies, replaced)}>
      <Columns2 />Compare side by side
    </Button>
  );
}
