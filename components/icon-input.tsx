import * as React from "react"
import type { LucideIcon } from "lucide-react"

import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

export function IconInput({
  icon: Icon,
  placement = "left",
  className,
  ...props
}: {
  icon: LucideIcon
  placement?: "left" | "right"
} & React.ComponentProps<typeof Input>) {
  return (
    <div className="relative">
      <Icon
        className={cn(
          "pointer-events-none absolute top-1/2 size-4 -translate-y-1/2 text-muted-foreground",
          placement === "left" ? "left-2.5" : "right-2.5"
        )}
      />
      <Input
        className={cn(placement === "left" ? "pl-8" : "pr-8", className)}
        {...props}
      />
    </div>
  )
}
