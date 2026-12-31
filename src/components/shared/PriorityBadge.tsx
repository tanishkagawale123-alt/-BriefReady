import type { QuestionPriority } from "@/types/briefready";
import { cn } from "@/lib/utils";

interface PriorityBadgeProps {
  priority: QuestionPriority;
  className?: string;
}

const CONFIG: Record<QuestionPriority, { label: string; classes: string }> = {
  high: {
    label: "High Priority",
    classes: "bg-danger-soft text-danger border-red-200",
  },
  medium: {
    label: "Medium",
    classes: "bg-warning-soft text-warning border-amber-200",
  },
  low: {
    label: "Low",
    classes: "bg-surface-muted text-text-secondary border-slate-200",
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
