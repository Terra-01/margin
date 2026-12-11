import Link from "next/link";

export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5 rounded-lg" aria-label="Margin home">
      <span aria-hidden className="grid size-8 place-items-center rounded-[10px] bg-primary">
        <span className="h-4 w-1 rounded-full bg-primary-foreground" />
      </span>
      <span className="text-xl font-semibold tracking-tight">Margin</span>
    </Link>
  );
}
