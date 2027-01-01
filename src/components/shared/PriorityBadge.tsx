import type { QuestionPriority } from "@/types/briefready";
import { cn } from "@/lib/utils";

interface PriorityBadgeProps {
  priority: QuestionPriority;
  className?: string;
}

const CONFIG: Record<QuestionPriority, { label: string; classes: string }> = {
  high: {
    label: "High Priority",
    classes: "bg-danger-soft text-danger border-danger/25",
  },
  medium: {
    label: "Medium",
    classes: "bg-warning-soft text-warning border-warning/25",
  },
  low: {
    label: "Low",
    classes: "bg-info-soft text-info border-info/25",
  },
};

export function PriorityBadge({ priority, className }: PriorityBadgeProps) {
  const { label, classes } = CONFIG[priority];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium",
        classes,
        className
      )}
    >
      {label}
    </span>
  );
}
