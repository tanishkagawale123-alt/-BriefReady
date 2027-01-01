"use client";

import { useState } from "react";
import { CheckCircle2, Inbox } from "lucide-react";
import type {
  Clarification,
  Finding,
  RequirementStatus,
} from "@/types/briefready";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { cn } from "@/lib/utils";

interface RequirementReviewPanelProps {
  findings: Finding[];
  clarifications: Record<string, Clarification>;
  selectedFindingId: string | null;
  onSelectFinding: (finding: Finding) => void;
}

const FILTER_OPTIONS: Array<{ id: "all" | RequirementStatus; label: string }> = [
  { id: "all", label: "All" },
  { id: "confirmed", label: "Confirmed" },
  { id: "unclear", label: "Unclear" },
  { id: "missing", label: "Missing" },
];

const EMPTY_MESSAGES: Record<
  "all" | RequirementStatus,
  { title: string; description: string }
> = {
  all: {
    title: "No requirements found.",
    description:
      "Analyze a client request to inspect extracted requirements and evidence.",
  },
  confirmed: {
    title: "No confirmed requirements yet.",
    description:
      "Requirements explicitly and unambiguously stated by the client will appear here.",
  },
  unclear: {
    title: "No unclear requirements.",
    description:
      "Vague, ambiguous, or conflicting client statements will appear here.",
  },
  missing: {
    title: "No missing requirements.",
    description:
      "Important implementation decisions omitted from the request will appear here.",
  },
};

export function RequirementReviewPanel({
  findings,
  clarifications,
  selectedFindingId,
  onSelectFinding,
}: RequirementReviewPanelProps) {
  const [filter, setFilter] = useState<"all" | RequirementStatus>("all");

  const counts = {
    all: findings.length,
    confirmed: findings.filter((f) => f.status === "confirmed").length,
    unclear: findings.filter((f) => f.status === "unclear").length,
    missing: findings.filter((f) => f.status === "missing").length,
  };

  const visibleFindings =
    filter === "all" ? findings : findings.filter((f) => f.status === filter);

  return (
    <section
      aria-label="Requirement Review"
      className="rounded-xl border border-border bg-surface"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">
            Requirement Findings
          </h3>
          <p className="text-xs text-text-secondary">
            Select any requirement to inspect its source evidence.
          </p>
        </div>

        <div
          className="flex flex-wrap gap-1 rounded-lg border border-border bg-surface-muted p-0.5"
          role="tablist"
          aria-label="Filter findings by status"
        >
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={filter === opt.id}
              onClick={() => setFilter(opt.id)}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                filter === opt.id
                  ? "bg-surface text-text-primary shadow-sm ring-1 ring-border"
                  : "text-text-secondary hover:text-text-primary"
              )}
            >
              {opt.label}{" "}
              <span className="ml-0.5 tabular-nums opacity-75">
                ({counts[opt.id]})
              </span>
            </button>
          ))}
        </div>
      </div>

      {visibleFindings.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-surface-muted text-text-secondary">
            <Inbox className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-3 text-sm font-medium text-text-primary">
            {EMPTY_MESSAGES[filter].title}
          </p>
          <p className="mt-1 text-xs text-text-secondary">
            {EMPTY_MESSAGES[filter].description}
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {visibleFindings.map((finding) => {
            const isSelected = finding.id === selectedFindingId;
            const clarification = clarifications[finding.id];
            const isResolved =
              clarification?.resolutionStatus === "answered" &&
              Boolean(clarification.resolvedValue?.trim());

            const accentBorder =
              finding.status === "confirmed"
                ? "border-l-success"
                : finding.status === "unclear"
                  ? "border-l-warning"
                  : "border-l-info";

            return (
              <li key={finding.id}>
                <button
                  type="button"
                  onClick={() => onSelectFinding(finding)}
                  className={cn(
                    "w-full border-l-2 px-5 py-4 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent",
                    accentBorder,
                    isSelected
                      ? "bg-accent-soft/70"
                      : "hover:bg-surface-muted/60"
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-text-primary">
                        {finding.label}
                      </span>
                      <span className="rounded-md border border-border bg-surface-muted px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-text-secondary">
                        {finding.field}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {isResolved && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-success/25 bg-success-soft px-2 py-0.5 text-[11px] font-medium text-success">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          Clarified
                        </span>
                      )}
                      <StatusBadge status={finding.status} />
                    </div>
                  </div>

                  {finding.value && (
                    <p className="mt-1.5 text-xs font-medium text-text-primary">
                      {finding.value}
                    </p>
                  )}
                  <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                    {finding.reason}
                  </p>

                  {finding.evidence.quote && (
                    <p className="mt-2 truncate text-[11px] text-text-secondary">
                      <span className="font-medium text-text-primary">
                        Evidence:
                      </span>{" "}
                      &ldquo;{finding.evidence.quote}&rdquo;
                    </p>
                  )}

                  {isResolved && clarification && (
                    <p className="mt-2.5 rounded-md border border-success/25 bg-success-soft/70 px-3 py-1.5 text-xs text-success">
                      <span className="font-semibold">Clarified value:</span>{" "}
                      {clarification.resolvedValue}{" "}
                      <span className="text-text-secondary">
                        (original status &ldquo;{clarification.originalStatus}&rdquo; preserved)
                      </span>
                    </p>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
