import { Account, accountName } from "@/components/account";
import { Sidebar, TabBar, TopBar } from "@/components/nav";
import { SourceProvider } from "@/components/sources/source-context";
import { requireUserId } from "@/lib/auth";
import { countKeptDocuments } from "@/lib/documents";
import { MAX_DOCUMENTS } from "@/lib/limits";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const userId = await requireUserId();
  const count = await countKeptDocuments(userId);
  return (
    <SourceProvider>
      <div data-app-shell="" className="flex min-h-dvh bg-canvas">
        <Sidebar account={<Account />} name={accountName()} count={count} limit={MAX_DOCUMENTS} />
        {/* The work area clips the page head's full-width bar at its edges (`clip`, never `hidden`, so the head sticks). */}
        <div className="flex min-w-0 flex-1 flex-col [overflow-x:clip]">
          <TopBar account={<Account />} />
          <main id="main" className="flex-1 pb-[calc(var(--bottom-nav-h)+1rem)] md:pb-0">{children}</main>
        </div>
        <TabBar />
      </div>
    </SourceProvider>
  );
}
