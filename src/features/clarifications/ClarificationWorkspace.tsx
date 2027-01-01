"use client";

import type {
  Clarification,
  Finding,
  Question,
} from "@/types/briefready";
import { PriorityBadge } from "@/components/shared/PriorityBadge";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { CopyButton } from "@/components/shared/CopyButton";
import { formatQuestionsAsText } from "@/lib/brief/buildProjectBrief";
import { cn } from "@/lib/utils";
import { CheckCircle2, ArrowRight, MessageSquareText } from "lucide-react";

interface ClarificationWorkspaceProps {
  questions: Question[];
  findings: Finding[];
  clarifications: Record<string, Clarification>;
  onUpdateClarification: (
    finding: Finding,
    update: Partial<Pick<Clarification, "clientAnswer" | "resolvedValue" | "resolutionStatus">>
  ) => void;
  onGoToBrief: () => void;
}

const PRIORITY_ORDER: Record<Question["priority"], number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export function ClarificationWorkspace({
  questions,
  findings,
  clarifications,
  onUpdateClarification,
  onGoToBrief,
}: ClarificationWorkspaceProps) {
  const sortedQuestions = [...questions].sort(
    (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
  );

  const findingsById = new Map(findings.map((f) => [f.id, f]));
  const allQuestionsText = formatQuestionsAsText(sortedQuestions);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold tracking-tight text-text-primary">
            Clarify before you build.
          </h2>
          <p className="text-xs text-text-secondary sm:text-sm">
            Resolve the decisions that affect scope, delivery, or
            implementation. Original findings are never overwritten.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {sortedQuestions.length > 0 && (
            <CopyButton text={allQuestionsText} label="Copy All Questions" />
          )}
          <button
            type="button"
            onClick={onGoToBrief}
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-accent-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <span>Open Project Brief</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {sortedQuestions.length === 0 ? (
        <div className="rounded-xl border border-border bg-surface px-6 py-12 text-center">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-success-soft text-success">
            <MessageSquareText className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-text-primary">
            No clarification questions right now.
          </h3>
          <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-text-secondary">
            Questions will appear here when the analysis identifies unclear
            requirements, contradictions, or missing decisions that need client
            input.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {sortedQuestions.map((q) => {
            const finding = findingsById.get(q.relatedFindingId);
            if (!finding) return null;

            const existing = clarifications[finding.id];
            const clientAnswer = existing?.clientAnswer ?? "";
            const resolvedValue = existing?.resolvedValue ?? "";
            const resolutionStatus = existing?.resolutionStatus ?? "pending";
            const isAnswered =
              resolutionStatus === "answered" &&
              resolvedValue.trim().length > 0;

            const priorityBorder =
              q.priority === "high"
                ? "border-l-danger"
                : q.priority === "medium"
                  ? "border-l-warning"
                  : "border-l-info";

            return (
              <article
                key={q.id}
                className={cn(
                  "rounded-xl border border-border border-l-2 bg-surface p-5 transition-colors",
                  priorityBorder
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <PriorityBadge priority={q.priority} />
                      <StatusBadge status={finding.status} />
                      <span className="text-xs font-medium text-text-secondary">
                        {finding.label}
                      </span>
                      {isAnswered && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-success/25 bg-success-soft px-2 py-0.5 text-[11px] font-medium text-success">
                          <CheckCircle2
                            className="h-3 w-3"
                            aria-hidden="true"
                          />
                          Resolved
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-semibold text-text-primary">
                      {q.question}
                    </h3>
                    <p className="text-xs leading-relaxed text-text-secondary">
                      <span className="font-medium text-text-primary">
                        Why it matters:
                      </span>{" "}
                      {q.reason}
                    </p>
                  </div>

                  <CopyButton text={q.question} label="Copy" />
                </div>

                <div className="mt-4 grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor={`answer-${finding.id}`}
                      className="block text-xs font-medium text-text-primary"
                    >
                      Client Answer
                    </label>
                    <textarea
                      id={`answer-${finding.id}`}
                      rows={2}
                      value={clientAnswer}
                      onChange={(e) =>
                        onUpdateClarification(finding, {
                          clientAnswer: e.target.value,
                        })
                      }
                      placeholder="e.g., Final website should have 3 pages."
                      className="mt-1.5 w-full rounded-lg border border-border bg-background p-2.5 text-xs text-text-primary placeholder:text-text-secondary/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`resolved-${finding.id}`}
                      className="block text-xs font-medium text-text-primary"
                    >
                      Resolved Brief Value
                    </label>
                    <input
                      id={`resolved-${finding.id}`}
                      type="text"
                      value={resolvedValue}
                      onChange={(e) =>
                        onUpdateClarification(finding, {
                          resolvedValue: e.target.value,
                        })
                      }
                      placeholder="e.g., 3 pages"
                      className="mt-1.5 w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-text-primary placeholder:text-text-secondary/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                    />

                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateClarification(finding, {
                            resolutionStatus: "answered",
                            resolvedValue:
                              resolvedValue.trim() || clientAnswer.trim(),
                          })
                        }
                        disabled={!clientAnswer.trim() && !resolvedValue.trim()}
                        className="rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-accent-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        Mark Resolved
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateClarification(finding, {
                            resolutionStatus: "pending",
                          })
                        }
                        className="rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-secondary transition-colors hover:bg-surface-muted hover:text-text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        Mark Unresolved
                      </button>
                    </div>
                  </div>
                </div>

                <p className="mt-3 text-[11px] text-text-secondary">
                  Original status:{" "}
                  <strong className="font-medium text-text-primary">
                    {finding.status}
                  </strong>
                  {finding.value ? ` — ${finding.value}` : ""} (preserved)
                </p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
