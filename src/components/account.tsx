import { UserButton } from "@clerk/nextjs";
import { env } from "@/lib/env";

/** Clerk's account menu when configured; a plain label for the local dev user otherwise. */
export function Account() {
  if (env.clerk) return <UserButton />;
  return (
    <span className="flex items-center gap-2.5 text-sm">
      <span aria-hidden className="grid size-8 place-items-center rounded-full bg-muted font-semibold">D</span>
      <span className="text-muted-foreground">Local dev user</span>
    </span>
  );
}
