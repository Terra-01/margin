"use client"

import * as React from "react"
import { cn } from "cn"
import { Dialog as DialogPrimitive } from "radix-ui"

import { Button } from "@/components/ui/button"
import { XIcon } from "lucide-react"

// Calwyn's Modal: centred on a computer, a bottom sheet with a handle below 768px. White (raised) at 20px corners,
// lifted by its shadow alone. A dialog fades and rises 8px from 0.98 over 220ms; a sheet slides up on the drawer
// curve over 340ms. Reduced motion keeps only the fade (globals.css).

function Dialog({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 isolate z-50 bg-overlay backdrop-blur-[2px] duration-[var(--c-dialog-duration)] ease-[var(--c-ease-out)] data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
        className
      )}
      {...props}
    />
  )
}

/** The phone's sheet handle, above the first row. */
function DialogHandle() {
  return <span aria-hidden data-slot="dialog-handle" className="mx-auto -mb-1 block h-[5px] w-10 shrink-0 rounded-full bg-[var(--c-fill-2)] md:hidden" />
}

/** The one round close every dialog and sheet shows: 44px under a finger, 40px on a computer. */
function RoundClose({ className }: { className?: string }) {
  return (
    <DialogPrimitive.Close asChild>
      <Button type="button" variant="secondary" size="icon" aria-label="Close" className={cn("size-11 rounded-full md:size-10", className)}>
        <XIcon aria-hidden className="size-5 md:size-[18px]" strokeWidth={1.8} />
      </Button>
    </DialogPrimitive.Close>
  )
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  showCloseButton?: boolean
}) {
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn(
          "fixed z-50 grid w-full gap-5 overflow-y-auto bg-raised text-[15px] text-ink outline-none",
          // A phone: a bottom sheet with a handle, the home indicator's room below.
          "max-md:inset-x-0 max-md:bottom-0 max-md:max-h-[92dvh] max-md:max-w-none! max-md:rounded-t-sheet max-md:px-5 max-md:pt-2.5 max-md:pb-[max(24px,env(safe-area-inset-bottom))] max-md:shadow-lg",
          "max-md:duration-[var(--c-sheet-duration)] max-md:ease-[var(--c-ease-drawer)] max-md:data-open:animate-in max-md:data-open:slide-in-from-bottom max-md:data-closed:animate-out max-md:data-closed:slide-out-to-bottom",
          // A computer: centred, 32px all round.
          "md:top-1/2 md:left-1/2 md:max-h-[88vh] sm:max-w-md md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-dialog md:p-8 md:shadow-lg",
          "md:duration-[var(--c-dialog-duration)] md:ease-[var(--c-ease-out)] md:data-open:animate-in md:data-open:fade-in-0 md:data-open:zoom-in-[var(--c-dialog-scale)] md:data-open:slide-in-from-bottom-[length:var(--c-dialog-rise)] md:data-closed:animate-out md:data-closed:fade-out-0 md:data-closed:zoom-out-[var(--c-dialog-scale)]",
          className
        )}
        {...props}
      >
        <DialogHandle />
        {children}
        {showCloseButton && <RoundClose className="absolute top-[21px] right-3 z-10 md:top-7 md:right-7" />}
      </DialogPrimitive.Content>
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-2 pt-3 pr-12 md:pt-0", className)}
      {...props}
    />
  )
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean
}) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close asChild>
          <Button variant="outline">Close</Button>
        </DialogPrimitive.Close>
      )}
    </div>
  )
}

/** Calwyn's dialog title: Onest 500, 22px on a phone and 28px on a computer. Sentient stays on page titles. */
function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(
        "text-[22px] leading-[1.25] font-medium tracking-[-0.02em] text-ink text-balance md:text-[28px] md:leading-[1.2] md:tracking-[-0.025em]",
        className
      )}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        "text-[15px] leading-[1.55] text-ink-soft text-pretty *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-ink",
        className
      )}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHandle,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
  RoundClose,
}
