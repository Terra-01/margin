"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Tab = "summary" | "versions";

/** A document's two sections. Both are drawn on the server, so a press switches at once (Calwyn's track); the address
 *  follows with replaceState, and a link to ?tab=versions (the menu, "See it") still lands on the right one. */
export function DocumentTabs({ count, summary, copies }: { count: number; summary: React.ReactNode; copies: React.ReactNode }) {
  const fromUrl: Tab = useSearchParams().get("tab") === "versions" ? "versions" : "summary";
  const [tab, setTab] = useState<Tab>(fromUrl);
  const [seen, setSeen] = useState<Tab>(fromUrl);
  if (fromUrl !== seen) {
    setSeen(fromUrl);
    setTab(fromUrl);
  }

  function pick(v: string) {
    const next = v as Tab;
    setTab(next);
    const url = new URL(window.location.href);
    if (next === "versions") url.searchParams.set("tab", "versions");
    else url.searchParams.delete("tab");
    window.history.replaceState(null, "", url);
  }

  return (
    <Tabs value={tab} onValueChange={pick} className="gap-6">
      <TabsList aria-label="Document sections" className="w-full sm:w-fit">
        <TabsTrigger value="summary" className="sm:px-4">Summary</TabsTrigger>
        <TabsTrigger value="versions" className="sm:px-4">
          Copies and changes
          <span className="text-[13px] text-ink-soft tabular-nums">{count}</span>
        </TabsTrigger>
      </TabsList>
      <TabsContent value="summary" className="text-base">{summary}</TabsContent>
      <TabsContent value="versions" className="text-base">{copies}</TabsContent>
    </Tabs>
  );
}
