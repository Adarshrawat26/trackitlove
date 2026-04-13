import { cn } from "@/lib/utils"
import { PRIORITY_COLORS } from "@/lib/utils"

interface BadgeProps {
  label: string
  className?: string
}

export function Badge({ label, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        className
      )}
    >
      {label}
    </span>
  )
}

export function PriorityBadge({ priority }: { priority: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        PRIORITY_COLORS[priority] || PRIORITY_COLORS.MEDIUM
      )}
    >
      {priority}
    </span>
  )
}
