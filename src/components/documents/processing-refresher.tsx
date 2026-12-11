"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Re-render the page every 1.5s while something is being read. */
export function ProcessingRefresher() {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => router.refresh(), 1500);
    return () => clearInterval(t);
  }, [router]);
  return null;
}
