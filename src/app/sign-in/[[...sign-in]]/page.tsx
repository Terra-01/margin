import { SignIn } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import { Brand } from "@/components/brand";
import { env } from "@/lib/env";

export default function Page() {
  if (!env.clerk) redirect("/documents");
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-8 px-4 py-10">
      <Brand />
      <SignIn />
    </div>
  );
}
