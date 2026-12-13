import { Download, ReceiptText, Sparkles, SunMoon, Trash2, type LucideIcon } from "lucide-react";
import { Art } from "@/components/art";
import { actionCost } from "@/components/ask/question-cost";
import { DeleteAccount } from "@/components/delete-account";
import { ReceiptRow } from "@/components/documents/receipt";
import { Page, PageTitle } from "@/components/page";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { requireUserId } from "@/lib/auth";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { usedUp } from "@/lib/usage";
import { cn } from "@/lib/utils";

export const metadata = { title: "Your data" };

/** Calwyn's account row: a round tile, a title and one quiet line, the action at the right (under it on a phone). */
function Row({ icon: Icon, title, children, action, below, danger }: { icon: LucideIcon; title: string; children: React.ReactNode; action?: React.ReactNode; below?: React.ReactNode; danger?: boolean }) {
  return (
    <div className="flex items-start gap-3.5 py-4">
      <span aria-hidden className={cn("grid size-[38px] shrink-0 place-items-center rounded-full", danger ? "bg-bad-wash text-bad-ink" : "bg-wash text-ink")}>
        <Icon className="size-[17px]" strokeWidth={1.8} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <div className="flex min-w-0 flex-[1_1_16rem] flex-col gap-0.5">
            <h2 className="text-[15px] leading-[1.35] font-medium text-ink md:text-[14.5px]">{title}</h2>
            <div className="text-[14px] leading-[1.45] text-ink-soft text-pretty md:text-[13.5px]">{children}</div>
          </div>
          {action}
        </div>
        {below}
      </div>
    </div>
  );
}

export default async function DataPage({ searchParams }: { searchParams: Promise<{ limit?: string }> }) {
  const userId = await requireUserId();
  const [{ limit }, receipts, cost] = await Promise.all([
    searchParams,
    db.deletionReceipt.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 20 }),
    actionCost(userId, "export"),
  ]);
  const exportLimited = limit === "export" || cost.usedUp;
  return (
    <Page>
      <PageTitle title="Your data" sub="Only you can see your documents. I don't learn from them, and nor does anyone else." />
      {/* One picture per page: the limit's own, when downloads are used up. */}
      {!exportLimited && (
        <div className="flex justify-center rounded-card bg-panel px-6 py-5 ring-1 ring-hair max-md:py-3">
          <Art name="your-data" className="w-[240px] max-md:w-[152px]" sizes="240px" />
        </div>
      )}
      <div className="flex flex-col divide-y divide-hair border-y border-hair">
        <Row icon={SunMoon} title="Appearance" action={<ThemeToggle withLabels />}>Light, dark, or the same as your device.</Row>
        <Row icon={Sparkles} title="What I send to answer you">
          {env.openai
            ? "When you ask something, I send OpenAI only the parts of your documents I need to answer. They never train on them, and they delete them within 30 days."
            : "Nothing. I'm in a simple offline mode for now, so nothing leaves this app."}
        </Row>
        <Row
          icon={ReceiptText}
          title="Receipts"
          below={receipts.length > 0 && (
            <ul className="-mx-2 mt-2 flex flex-col">
              {receipts.map((r) => (
                <li key={r.id}>
                  <ReceiptRow receipt={{ id: r.id, title: r.title, items: r.items as string[], createdAt: r.createdAt.toISOString() }} aiProvider={env.openai} />
                </li>
              ))}
            </ul>
          )}
        >
          {receipts.length === 0 ? "Nothing deleted yet. When you delete a document, I keep a receipt of what went." : "When you delete a document, I keep a receipt of what went."}
        </Row>
        <Row
          icon={Download}
          title="Download your data"
          action={
            exportLimited ? (
              <Button variant="outline" size="xl" disabled aria-describedby="export-limit">Available tomorrow</Button>
            ) : (
              <Button variant="outline" size="xl" asChild><a href="/api/account/export"><Download />Download</a></Button>
            )
          }
        >
          Every file you added, with its summary, your answers and your receipts, in one zip.{!exportLimited && ` ${cost.text}`}
          {exportLimited && (
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-row bg-amber-wash px-3 py-2">
              <Art name="limit-reached" decorative className="w-[140px] max-md:w-[120px]" sizes="140px" />
              <p id="export-limit" role="status" className="min-w-0 flex-[1_1_12rem] font-medium text-amber-ink">{usedUp("export")}</p>
            </div>
          )}
        </Row>
        <Row icon={Trash2} danger title="Delete everything" action={<DeleteAccount />}>Your account, every document and every answer. This can&apos;t be undone.</Row>
      </div>
    </Page>
  );
}
