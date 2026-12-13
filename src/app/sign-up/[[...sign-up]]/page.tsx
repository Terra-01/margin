import { SignUp } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import { CLERK_APPEARANCE } from "@/app/sign-in/appearance";
import { Brand } from "@/components/brand";
import { env } from "@/lib/env";

export const metadata = { title: "Get started" };

export default function Page() {
  if (!env.clerk) redirect("/documents");
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-canvas px-4 py-10">
      <Brand />
      <SignUp appearance={CLERK_APPEARANCE} />
    </main>
  );
}
