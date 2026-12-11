"use client";
import { Files, MessageCircle, Shield } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/ask", label: "Ask", icon: MessageCircle },
  { href: "/documents", label: "Documents", icon: Files },
  { href: "/data", label: "Your data", icon: Shield },
];

export function SidebarNav() {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {ITEMS.map(({ href, label, icon: Icon }) => {
        const on = path.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={on ? "page" : undefined}
            className={cn(
              "flex h-11 items-center gap-3 rounded-xl px-3 text-[0.95rem] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
              on && "bg-muted text-foreground",
            )}
          >
            <Icon className="size-5" strokeWidth={1.8} aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function BottomNav() {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t bg-background/95 px-2 pt-1 pb-[max(env(safe-area-inset-bottom),0.5rem)] backdrop-blur md:hidden">
      {ITEMS.map(({ href, label, icon: Icon }) => {
        const on = path.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={on ? "page" : undefined}
            className={cn("flex min-h-13 min-w-20 flex-col items-center justify-center gap-1 rounded-xl text-xs font-semibold text-muted-foreground", on && "text-foreground")}
          >
            <Icon className="size-[22px]" strokeWidth={on ? 2.1 : 1.8} aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
