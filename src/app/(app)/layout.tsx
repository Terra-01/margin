import { Account } from "@/components/account";
import { Brand } from "@/components/brand";
import { BottomNav, SidebarNav } from "@/components/nav";
import { SourceProvider } from "@/components/sources/source-context";
import { ThemeToggle } from "@/components/theme-toggle";
import { requireUserId } from "@/lib/auth";
import { db } from "@/lib/db";
import { MAX_DOCUMENTS } from "@/lib/limits";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const userId = await requireUserId();
  const count = await db.document.count({ where: { userId } });
  return (
    <SourceProvider>
      <div className="flex min-h-dvh">
        <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-7 border-r bg-sidebar px-3 py-5 md:flex">
          <div className="px-2"><Brand href="/ask" /></div>
          <SidebarNav />
          <div className="mt-auto flex flex-col gap-4 px-1">
            <div className="flex flex-col gap-2 rounded-xl border bg-card p-3.5 text-sm">
              <span className="font-medium">{count} of {MAX_DOCUMENTS} documents</span>
              <span aria-hidden className="h-1.5 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-primary" style={{ width: `${Math.round((count / MAX_DOCUMENTS) * 100)}%` }} /></span>
              <span className="text-muted-foreground">Only you can see them.</span>
            </div>
            <ThemeToggle />
            <Account />
          </div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-background/95 px-4 backdrop-blur md:hidden">
            <Brand href="/ask" />
            <Account />
          </header>
          <main className="flex-1 pb-[calc(var(--bottom-nav-h)+1rem)] md:pb-0">{children}</main>
        </div>
        <BottomNav />
      </div>
    </SourceProvider>
  );
}
