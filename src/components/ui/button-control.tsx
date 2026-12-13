"use client";

import { Slot } from "radix-ui";
import * as React from "react";

import { cn } from "cn";

import { Spinner } from "./spinner";

/** A fast answer never shows the spinner; one that has shown stays long enough to be read. */
const REVEAL_MS = 100;
const HOLD_MS = 300;

/** The client part stays separate so buttonVariants remains callable by server pages. */
export function ButtonControl({
  asChild = false,
  iconOnly = false,
  pending,
  pendingLabel,
  children,
  className,
  style,
  onClick,
  ref,
  ...props
}: React.ComponentProps<"button"> & {
  asChild?: boolean;
  iconOnly?: boolean;
  pending?: boolean;
  pendingLabel?: string;
}) {
  const element = React.useRef<HTMLElement | null>(null);
  // The idle control, read before the pending render paints: its width and whether it starts with an icon.
  const [idle, setIdle] = React.useState<{ width: number; leadingIcon: boolean } | null>(null);
  const [shown, setShown] = React.useState(false);
  const shownAt = React.useRef(0);
  if (!pending && !shown && idle) setIdle(null);
  React.useLayoutEffect(() => {
    const node = element.current;
    if (!pending || idle || !node) return;
    // CSS width excludes a held press's transform.
    const width = parseFloat(getComputedStyle(node).width) || node.getBoundingClientRect().width;
    setIdle({ width, leadingIcon: !iconOnly && node.firstChild instanceof SVGElement });
  }, [pending, idle, iconOnly]);
  React.useEffect(() => {
    if (pending) {
      if (shown) return;
      const timer = setTimeout(() => {
        shownAt.current = performance.now();
        setShown(true);
      }, REVEAL_MS);
      return () => clearTimeout(timer);
    }
    if (!shown) return;
    const timer = setTimeout(
      () => setShown(false),
      Math.max(0, HOLD_MS - (performance.now() - shownAt.current)),
    );
    return () => clearTimeout(timer);
  }, [pending, shown]);
  const busy = !!pending || shown;

  const attach = React.useCallback(
    (node: HTMLElement | null) => {
      element.current = node;
      if (typeof ref === "function") {
        const cleanup = ref(node as HTMLButtonElement | null);
        return () => {
          element.current = null;
          if (typeof cleanup === "function") cleanup();
          else ref(null);
        };
      }
      if (ref) ref.current = node as HTMLButtonElement | null;
      return () => {
        element.current = null;
        if (ref) ref.current = null;
      };
    },
    [ref],
  );

  const blockClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };
  const child =
    asChild && React.isValidElement<React.ComponentProps<"button">>(children) ? children : null;
  const original = child ? child.props.children : children;
  // The start icon stays until the spinner takes its place (or the spinner goes before the label).
  const parts = idle?.leadingIcon ? React.Children.toArray(original) : null;
  const content = !idle ? (
    original
  ) : iconOnly ? (
    shown ? (
      <>
        <Spinner />
        <span className="sr-only">{pendingLabel ?? original}</span>
      </>
    ) : (
      original
    )
  ) : (
    <>
      {shown ? <Spinner /> : parts?.[0]}
      {pendingLabel ?? (parts ? parts.slice(1) : original)}
    </>
  );
  // Never narrower than idle, so the layout doesn't jump; a longer pending label may widen it.
  const frozen = idle ? { minWidth: idle.width } : {};
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      {...props}
      ref={attach}
      data-slot="button"
      data-pending={busy || undefined}
      aria-busy={busy ? true : props["aria-busy"]}
      aria-disabled={busy ? true : props["aria-disabled"]}
      style={{ ...style, ...frozen }}
      className={cn(
        className,
        "data-[pending]:active:translate-y-0! data-[pending]:active:[transform:none]!",
      )}
      onClick={busy ? blockClick : onClick}
    >
      {child
        ? React.cloneElement(child, {
            children: content,
            style: { ...child.props.style, ...frozen },
            // Slot gives ordinary child props precedence, so pending must guard the child too.
            ...(busy
              ? {
                  onClick: blockClick,
                  "aria-busy": true,
                  "aria-disabled": true,
                  "data-pending": true,
                  "data-slot": "button",
                }
              : {}),
          })
        : content}
    </Comp>
  );
}
