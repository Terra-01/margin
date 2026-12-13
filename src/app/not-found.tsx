import { SearchX } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70dvh] max-w-xl items-center px-4">
      <EmptyState icon={SearchX} title="This page isn't here." className="w-full" actions={<Button size="xl" asChild><Link href="/documents">Go to your documents</Link></Button>}>
        It may have been deleted, or the link is out of date.
      </EmptyState>
    </div>
  );
}
