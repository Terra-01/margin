"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Spinner } from "@/components/ui/spinner";

const SHOW_AFTER_MS = 400;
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

/** Every app page while it opens. Home is a centred column and the other pages a left rail, so no page's shape is
 *  drawn here (a guessed title would jump). Nothing for a moment, since most pages arrive at once; then one quiet
 *  line at the top centre, and after 8 seconds a way to try again. */
export default function Loading() {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setShown(true), SHOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);
  return (
    <>
      <div aria-busy="true" className="flex justify-center px-5 pt-16 md:pt-24">
        {shown && (
          <p className="flex items-center gap-2 text-[14px] text-muted-foreground">
            <Spinner className="size-4" />Opening…
          </p>
        )}
      </div>
      <StillLoading />
    </>
  );
}
