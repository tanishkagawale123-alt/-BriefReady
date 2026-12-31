import {
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
} from "lucide-react";
import type { RequirementStatus } from "@/types/briefready";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: RequirementStatus;
  className?: string;
}

const CONFIG: Record<
  RequirementStatus,
  { label: string; classes: string; Icon: typeof CheckCircle2 }
> = {
  confirmed: {
    label: "Confirmed",
    classes: "bg-success-soft text-success border-emerald-200",
    Icon: CheckCircle2,
  },
  unclear: {
    label: "Unclear",
    classes: "bg-warning-soft text-warning border-amber-200",
    Icon: AlertTriangle,
  },
  missing: {
    label: "Missing",
    classes: "bg-surface-muted text-text-secondary border-slate-300",
    Icon: HelpCircle,
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const { label, classes, Icon } = CONFIG[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium",
        classes,
        className
      )}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
