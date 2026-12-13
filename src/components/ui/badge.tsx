import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

// Calwyn's StatePill: a soft tinted pill that is never a press. Green for good news, amber for something due, grey
// for a quiet state.
const badgeVariants = cva(
  "group/badge inline-flex h-6 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent px-2.5 text-[12.5px] font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue [&>svg]:pointer-events-none [&>svg]:size-3.5!",
  {
    variants: {
      variant: {
        default: "bg-[var(--c-tint-grey)] text-[color:var(--c-tint-grey-ink)]",
        grey: "bg-[var(--c-tint-grey)] text-[color:var(--c-tint-grey-ink)]",
        green: "bg-[var(--c-tint-green)] text-[color:var(--c-tint-green-ink)]",
        amber: "bg-[var(--c-tint-amber)] text-[color:var(--c-tint-amber-ink)]",
        secondary: "bg-[var(--c-fill)] text-ink-soft",
        destructive: "bg-bad-wash text-bad-ink",
        outline: "border-edge text-ink-soft",
        ghost: "text-ink-soft",
        link: "text-ink underline decoration-edge underline-offset-4 hover:decoration-current",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
