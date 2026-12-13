import { Loader2 } from "lucide-react";
import type { ComponentProps } from "react";

import { cn } from "cn";

export function Spinner({ className, ...props }: ComponentProps<typeof Loader2>) {
  return (
    <Loader2
      {...props}
      data-slot="spinner"
      aria-hidden
      className={cn("size-3.5 shrink-0 animate-spin motion-reduce:animate-none", className)}
    />
  );
}
