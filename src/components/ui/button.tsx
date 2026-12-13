import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

import { ButtonControl } from "./button-control"

// Calwyn's button (Refined, CO-4): a rectangle with the control's one corner (11px), never a pill; 40px on a computer
// and 44px under a finger or on a phone (`--control-height`, globals.css). Ink is the primary, one per view. A press
// gives with a scale to 0.97 (`--c-press-transform`, off under reduced motion); focus is a 2px blue line outside it.
// Only colour, border and transform animate, so the focus line shows at once.
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-[var(--control-radius)] border border-transparent bg-clip-padding font-medium whitespace-nowrap transition-[color,background-color,border-color,text-decoration-color,transform,opacity] duration-[var(--c-press-ms)] ease-[var(--c-ease-out)] outline-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue active:not-aria-[haspopup]:[transform:var(--c-press-transform)] disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-bad [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // The primary: ink with on-ink words, both flip at night so it stays high contrast.
        default: "bg-[var(--control-action-fill)] text-[var(--control-action-text)] hover:bg-[var(--control-action-hover)]",
        ink: "bg-[var(--control-action-fill)] text-[var(--control-action-text)] hover:bg-[var(--control-action-hover)]",
        // One edge-coloured line on white (raised), the see-through fill over it on hover or open.
        outline:
          "border-edge bg-raised text-ink hover:bg-[linear-gradient(var(--c-fill),var(--c-fill)),linear-gradient(var(--c-raised),var(--c-raised))] aria-expanded:bg-[linear-gradient(var(--c-fill),var(--c-fill)),linear-gradient(var(--c-raised),var(--c-raised))]",
        // The soft button: see-through ink, so it reads the same on the page, a card and a popover.
        secondary: "bg-[var(--c-fill)] text-ink hover:bg-[var(--c-fill-2)] aria-expanded:bg-[var(--c-fill-2)]",
        // The quiet button: ink-2 at rest, the neutral fill under the pointer.
        ghost: "text-ink-soft hover:bg-[var(--c-fill)] hover:text-ink aria-expanded:bg-[var(--c-fill)] aria-expanded:text-ink",
        destructive: "bg-bad-wash text-bad-ink hover:bg-[color-mix(in_oklab,var(--c-bad-wash),var(--c-bad)_12%)]",
        "destructive-solid": "bg-bad-fill text-white hover:bg-[color-mix(in_oklab,var(--c-bad-fill),black_10%)]",
        // Blue is for focus and picked states, so a link is ink, underlined in the edge colour.
        link: "text-ink underline decoration-edge underline-offset-4 hover:decoration-current",
      },
      size: {
        default:
          "h-[var(--control-height)] gap-[var(--control-gap)] px-[var(--control-padding)] text-[length:var(--control-font-size)] leading-5",
        xs: "h-6 gap-1 px-2 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1.5 px-2.5 text-[13px] [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-[var(--control-height)] gap-[var(--control-gap)] px-[var(--control-padding)] text-[length:var(--control-font-size)] leading-5",
        // Margin's main actions: the control's height, a little more room and words a size up (14px, 15px under a finger).
        xl: "h-[var(--control-height)] gap-2 px-[max(var(--control-padding),0.875rem)] text-[length:max(var(--control-font-size),0.875rem)] leading-5",
        icon: "size-[var(--control-height)]",
        "icon-xs": "size-6 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8",
        "icon-lg": "size-[var(--control-height)]",
        "icon-xl": "size-[var(--control-height)] [&_svg:not([class*='size-'])]:size-[18px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  pending,
  pendingLabel,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    /** Working: the press is blocked and, after 100ms, a spinner shows for at least 300ms. */
    pending?: boolean
    /** Names the work while pending ("Deleting…"). */
    pendingLabel?: string
  }) {
  return (
    <ButtonControl
      asChild={asChild}
      iconOnly={size?.startsWith("icon") ?? false}
      pending={pending}
      pendingLabel={pendingLabel}
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
