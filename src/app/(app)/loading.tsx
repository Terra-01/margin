"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Page } from "@/components/page";
import { Skeleton } from "@/components/ui/skeleton";

const STILL_LOADING_AFTER_MS = 8_000;

/** Calwyn's StillLoading: after about 8 seconds, one line and Try again in the toasts' place. Never red, never blocking. */
function StillLoading() {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setPast(true), STILL_LOADING_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);
  if (!past) return null;
  return createPortal(
    <div role="status" className="pointer-events-none fixed inset-x-0 z-50 flex justify-center px-4" style={{ bottom: "calc(var(--docked-nav-h, 0px) + 16px)" }}>
      <p className="pointer-events-auto flex items-center gap-3 rounded-full bg-ink py-2 pr-2 pl-4 text-sm text-on-ink shadow-md">
        Still loading.
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-full bg-on-ink/15 px-3 py-1 font-medium outline-none hover:bg-on-ink/25 focus-visible:ring-2 focus-visible:ring-on-ink/60"
        >
          Try again
        </button>
      </p>
    </div>,
    document.body,
  );
}

/** Every app page while it reads: the page head (title and its line) over a list of rows, the shape Home, Documents
 *  and Your data share, so nothing jumps when it arrives. */
export default function Loading() {
  return (
    <>
      <Page>
        <div aria-busy="true" className="flex flex-col gap-2.5">
          <Skeleton className="h-8 w-48 rounded-lg" />
          <Skeleton className="h-4 w-72 max-w-full rounded" />
        </div>
        <div className="flex flex-col divide-y divide-hair border-y border-hair">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3.5 py-4">
              <Skeleton className="size-[38px] shrink-0 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/3 rounded" />
                <Skeleton className="h-3 w-2/3 rounded" />
              </div>
            </div>
          ))}
        </div>
      </Page>
      <StillLoading />
    </>
  );
}
