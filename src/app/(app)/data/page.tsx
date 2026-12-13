import { Download, ShieldCheck } from "lucide-react";
import { DeleteAccount } from "@/components/delete-account";
import { ReceiptRow } from "@/components/documents/receipt";
import { Page, PageTitle } from "@/components/page";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { requireUserId } from "@/lib/auth";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { DAILY_LIMITS } from "@/lib/limits";

export const metadata = { title: "Your data" };

function Row({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-4 py-5">
      <div className="flex min-w-0 flex-[1_1_16rem] flex-col gap-1">
        <h2 className="font-medium">{title}</h2>
        <div className="text-sm text-muted-foreground text-pretty">{children}</div>
      </div>
      {action}
    </div>
  );
}

export default async function DataPage({ searchParams }: { searchParams: Promise<{ limit?: string }> }) {
  const userId = await requireUserId();
  const exportLimited = (await searchParams).limit === "export";
  const receipts = await db.deletionReceipt.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 20 });
  return (
    <Page>
      <PageTitle title="Your data" />
      <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-muted p-5">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-background text-success"><ShieldCheck className="size-6" aria-hidden /></span>
        <div className="flex min-w-0 flex-[1_1_14rem] flex-col gap-0.5">
          <p className="text-lg font-semibold">Only you can see your documents.</p>
          <p className="text-pretty">There&apos;s no screen anywhere for our team to read them, and they are never used to train AI.</p>
        </div>
      </div>
      <div className="flex flex-col divide-y rounded-2xl border bg-card px-5">
        <Row title="Appearance" action={<ThemeToggle withLabels />}>Light, dark, or match your device.</Row>
        <Row title="What the AI sees">
          {env.openai
            ? "Only the passages needed for an answer are sent to OpenAI, and nothing is stored there by us. They're never used for training. OpenAI may keep them for up to 30 days to check for abuse, then deletes them."
            : "The AI isn't connected yet, so answers use a basic offline mode and nothing leaves this app."}
        </Row>
        <div className="flex flex-col gap-2 py-5">
          <h2 className="font-medium">Deletion receipts</h2>
          {receipts.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nothing deleted yet. When you delete a document, its receipt appears here.</p>
          ) : (
            <div className="-mx-2 flex flex-col">
              {receipts.map((r) => (
                <ReceiptRow key={r.id} receipt={{ id: r.id, title: r.title, items: r.items as string[], createdAt: r.createdAt.toISOString() }} aiProvider={env.openai} />
              ))}
            </div>
          )}
        </div>
        <Row title="Download your data" action={<Button variant="outline" size="xl" asChild><a href="/api/account/export"><Download />Download</a></Button>}>
          Every file you added, plus your overviews, answers and receipts, in one zip.
          {exportLimited && (
            <p role="status" className="mt-1 font-medium text-foreground">
              You&apos;ve downloaded your data {DAILY_LIMITS.export} times in the last day, the limit for now. Please try again tomorrow.
            </p>
          )}
        </Row>
        <Row title="Delete everything" action={<DeleteAccount />}>Your account, every document and every answer. This can&apos;t be undone.</Row>
      </div>
    </Page>
  );
}
