import { cn } from "cn"

// Calwyn's skeleton: a pulsing wash block, still under reduced motion. Decorative.
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      aria-hidden
      data-slot="skeleton"
      className={cn("animate-pulse rounded-md bg-wash motion-reduce:animate-none", className)}
      {...props}
    />
  )
}

export { Skeleton }
