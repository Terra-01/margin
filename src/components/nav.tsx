"use client";
// Calwyn's shell, three forms of one list (Calwyn src/components/layout/app-sidebar.tsx, touch-rail.tsx,
// mobile-tab-bar.tsx): the inset sidebar on the cream ground at 1024px and up, a 72px icon rail from 768px, and a top
// bar with a tab bar below 768px. Layout is decided in CSS, never by a JS breakpoint.
import { FileText, House, Loader2, ShieldCheck, type LucideIcon } from "lucide-react";
import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { Brand } from "@/components/brand";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/ask", label: "Home", icon: House },
  { href: "/documents", label: "Documents", icon: FileText },
  { href: "/data", label: "Your data", icon: ShieldCheck },
];

const isOn = (path: string, href: string) => path === href || path.startsWith(`${href}/`);

/** The pressed link's own wait: the icon turns to a blue spinner while its page opens. */
function NavIcon({ icon: Icon, label, className }: { icon: LucideIcon; label: string; className?: string }) {
  const { pending } = useLinkStatus();
  if (!pending) return <Icon aria-hidden className={className} strokeWidth={1.8} />;
  return (
    <>
      <Loader2 aria-hidden data-pending="true" className={cn(className, "animate-spin text-blue! motion-reduce:animate-none")} />
      <span role="status" className="sr-only">Opening {label}…</span>
    </>
  );
}

/** What is left, in words, and the bar that shows it. */
export function allowance(count: number, limit: number) {
  const left = Math.max(0, limit - count);
  const words = left === 0 ? "No room for more documents" : `${left} ${left === 1 ? "document" : "documents"} left`;
  const tone = left === 0 ? "spent" : count / limit >= 0.8 ? "near" : "calm";
  return { left, words, tone, fraction: limit > 0 ? left / limit : 0 } as const;
}

export function Sidebar({ account, name, count, limit }: { account: React.ReactNode; name: string; count: number; limit: number }) {
  const path = usePathname();
  const left = allowance(count, limit);
  return (
    <aside
      data-shell="sidebar"
      className="sticky top-0 z-40 hidden h-dvh w-(--sidebar-w) shrink-0 flex-col gap-4 bg-canvas px-2.5 pt-3 pb-2.5 shadow-[inset_-1px_0_0_var(--c-hair)] md:flex"
    >
      <div className="flex h-9 items-center px-1.5 max-lg:justify-center max-lg:px-0">
        <Brand href="/ask" labelClassName="max-lg:hidden" />
      </div>
      <nav aria-label="Main">
        <ul className="flex flex-col gap-px max-lg:items-center max-lg:gap-1">
          {ITEMS.map(({ href, label, icon }) => {
            const on = isOn(path, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  data-shell="nav"
                  data-active={on || undefined}
                  aria-current={on ? "page" : undefined}
                  className={cn(
                    "group/nav flex items-center rounded-md text-ink-soft outline-none transition-colors duration-150 hover:bg-wash hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue active:bg-[var(--c-fill-2)]",
                    "lg:h-8 lg:gap-2.5 lg:px-[9px] lg:text-[13.5px] lg:pointer-coarse:h-11 lg:pointer-coarse:text-[15px]",
                    "max-lg:size-11 max-lg:justify-center max-lg:rounded-xl",
                    on && "bg-[var(--c-fill-2)] font-medium text-ink hover:bg-[var(--c-fill-2)]",
                  )}
                >
                  <NavIcon icon={icon} label={label} className={cn("size-4 shrink-0 max-lg:size-5", on ? "text-ink" : "text-muted-foreground group-hover/nav:text-ink")} />
                  <span className="max-lg:sr-only">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div data-shell="account" className="mt-auto flex items-center gap-2.5 rounded-row px-2 pt-2 pb-2.5 max-lg:justify-center max-lg:px-0">
        <span className="relative grid shrink-0 place-items-center">{account}</span>
        <div className="grid min-w-0 flex-1 gap-[5px] max-lg:hidden">
          <span className="truncate text-[13.5px] leading-tight font-medium text-ink">{name}</span>
          <span className={cn("truncate text-[12px] leading-tight tabular-nums", left.tone === "spent" ? "font-medium text-bad-ink" : "text-muted-foreground")}>{left.words}</span>
          <span
            role="meter"
            aria-label="Documents left"
            aria-valuemin={0}
            aria-valuemax={limit}
            aria-valuenow={left.left}
            aria-valuetext={left.words}
            className={cn("relative block h-1 overflow-hidden rounded-[2px]", left.tone === "spent" ? "bg-[color-mix(in_oklab,var(--c-bad)_26%,var(--c-deep))]" : "bg-deep")}
          >
            <span
              className={cn("absolute inset-0 origin-left rounded-[inherit] transition-transform duration-200 ease-[var(--c-ease-out)]", left.tone === "near" ? "bg-amber" : "bg-ink-soft")}
              style={{ transform: `scaleX(${left.fraction})` }}
            />
          </span>
        </div>
      </div>
    </aside>
  );
}

/** The phone's top bar: the name at the left, the account at the right, over the page's blurred ground. */
export function TopBar({ account }: { account: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between bg-[color-mix(in_oklch,var(--c-bg)_92%,transparent)] px-4 backdrop-blur-md md:hidden">
      <Brand href="/ask" />
      {account}
    </header>
  );
}

/** The phone's tab bar, docked at the foot below 768px; the picked tab in blue (a picked state). */
export function TabBar() {
  const path = usePathname();
  return (
    <nav
      data-mobile-tab-bar
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 grid h-(--bottom-nav-h) grid-cols-3 items-start border-t border-hair bg-panel pb-[max(env(safe-area-inset-bottom),0.5rem)] md:hidden"
    >
      {ITEMS.map(({ href, label, icon }) => {
        const on = isOn(path, href);
        return (
          <Link
            key={href}
            href={href}
            data-shell="tab"
            aria-current={on ? "page" : undefined}
            className={cn(
              "flex h-14 flex-col items-center justify-center gap-1 text-[10px] leading-none font-medium outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue",
              on ? "text-blue-ink" : "text-muted-foreground",
            )}
          >
            <NavIcon icon={icon} label={label} className="size-6" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
