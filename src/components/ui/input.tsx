import * as React from "react"
import { cn } from "cn"

import { FIELD_ELEMENT, FIELD_LINE } from "./field-look"

// Calwyn's field: white, one edge that darkens a step under a pointer, an ink edge drawn inside on focus (so nothing
// moves), red kept through focus on an error; 40px on a computer, 44px and 16px words on a phone.
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        FIELD_ELEMENT,
        FIELD_LINE,
        "file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-ink",
        className
      )}
      {...props}
    />
  )
}

export { Input }
