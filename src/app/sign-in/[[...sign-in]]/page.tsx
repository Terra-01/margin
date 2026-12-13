import { SignIn } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import { Brand } from "@/components/brand";
import { env } from "@/lib/env";
import { CLERK_APPEARANCE } from "../appearance";

export const metadata = { title: "Sign in" };

export default function Page() {
  if (!env.clerk) redirect("/documents");
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-canvas px-4 py-10">
      <Brand />
      <SignIn appearance={CLERK_APPEARANCE} />
    </main>
  );
}
