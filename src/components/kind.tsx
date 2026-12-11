import { BookOpen, FileText, Handshake, House, ShieldCheck, type LucideIcon } from "lucide-react";
import type { Kind } from "@/lib/domain/kinds";
import { cn } from "@/lib/utils";

export const KIND_STYLE: Record<Kind, { icon: LucideIcon; tile: string; dot: string }> = {
  lease: { icon: House, tile: "bg-kind-lease-tint text-kind-lease", dot: "bg-kind-lease" },
  insurance: { icon: ShieldCheck, tile: "bg-kind-insurance-tint text-kind-insurance", dot: "bg-kind-insurance" },
  contract: { icon: Handshake, tile: "bg-kind-contract-tint text-kind-contract", dot: "bg-kind-contract" },
  handbook: { icon: BookOpen, tile: "bg-kind-handbook-tint text-kind-handbook", dot: "bg-kind-handbook" },
  other: { icon: FileText, tile: "bg-kind-other-tint text-kind-other", dot: "bg-kind-other" },
};

const asKind = (k: string): Kind => (k in KIND_STYLE ? (k as Kind) : "other");

export function KindTile({ kind, size = "md", className }: { kind: string; size?: "sm" | "md" | "lg"; className?: string }) {
  const s = KIND_STYLE[asKind(kind)];
  const Icon = s.icon;
  const box = { sm: "size-8 rounded-lg [&_svg]:size-4", md: "size-11 rounded-xl [&_svg]:size-5", lg: "size-14 rounded-2xl [&_svg]:size-6" }[size];
  return (
    <span aria-hidden className={cn("grid shrink-0 place-items-center", box, s.tile, className)}>
      <Icon strokeWidth={1.8} />
    </span>
  );
}

export function KindDot({ kind, className }: { kind: string; className?: string }) {
  return <span aria-hidden className={cn("inline-block size-2 shrink-0 rounded-full", KIND_STYLE[asKind(kind)].dot, className)} />;
}
