import { SignIn } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import { Art } from "@/components/art";
import { Brand } from "@/components/brand";
import { env } from "@/lib/env";
import { CLERK_APPEARANCE } from "../appearance";

export const metadata = { title: "Sign in" };

export default function Page() {
  if (!env.clerk) redirect("/documents");
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-canvas px-4 py-10">
      <Brand />
      <div className="flex items-center gap-16">
        <Art name="sign-in" className="w-[280px] max-lg:hidden" sizes="280px" />
        <SignIn appearance={CLERK_APPEARANCE} />
      </div>
    </main>
  );
}
