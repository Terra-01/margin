import { UserButton } from "@clerk/nextjs";
import { env } from "@/lib/env";

/** Who is signed in: Clerk's avatar and menu when configured; a quiet initial for the local dev user otherwise. People
 *  are flat round initials, ink 2 on deep (Calwyn). */
export function Account() {
  if (env.clerk) return <UserButton />;
  return (
    <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-deep text-[11.5px] font-medium text-ink-soft">D</span>
  );
}

/** The account's name as the sidebar's foot says it. */
export const accountName = () => (env.clerk ? "Your account" : "Local dev user");
