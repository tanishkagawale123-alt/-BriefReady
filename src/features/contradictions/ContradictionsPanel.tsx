import {
  AlertOctagon,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
} from "lucide-react";
import type { Contradiction, MissingDecision } from "@/types/briefready";
import { PriorityBadge } from "@/components/shared/PriorityBadge";

interface ContradictionsPanelProps {
  contradictions: Contradiction[];
  missingDecisions: MissingDecision[];
  onSelectContradiction: (contradiction: Contradiction) => void;
  onJumpToClarify: () => void;
}

export function ContradictionsPanel({
  contradictions,
  missingDecisions,
  onSelectContradiction,
  onJumpToClarify,
}: ContradictionsPanelProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Scope Conflicts */}
      <div className="lg:col-span-7">
        {contradictions.length > 0 ? (
          <section
            aria-label="Scope Conflicts"
            className="rounded-xl border border-danger/25 bg-surface p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-danger">
                <AlertOctagon
                  className="h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <h3 className="text-sm font-semibold">
                  Scope Conflict ({contradictions.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={onJumpToClarify}
                className="inline-flex items-center gap-1 rounded-md border border-danger/30 bg-danger-soft px-2.5 py-1 text-xs font-medium text-danger transition-colors hover:bg-danger/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-danger"
              >
                <span>Resolve</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {contradictions.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onSelectContradiction(c)}
                  className="w-full rounded-lg border border-border bg-background p-4 text-left transition-colors hover:border-danger/35 focus:outline-none focus-visible:ring-2 focus-visible:ring-danger"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-text-primary">
                      {c.title}
                    </p>
                    <PriorityBadge priority={c.severity} />
                  </div>

                  <div className="mt-3 grid gap-2.5 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
                    <div className="rounded-md border border-border bg-surface px-3 py-2 text-xs">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-text-secondary">
                        Statement A
                      </span>
                      <p className="mt-0.5 font-medium text-text-primary">
                        &ldquo;{c.evidenceA.quote ?? "Not found"}&rdquo;
                      </p>
                    </div>
                    <span className="text-center text-xs font-medium text-text-secondary">
                      vs.
                    </span>
                    <div className="rounded-md border border-border bg-surface px-3 py-2 text-xs">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-text-secondary">
                        Statement B
                      </span>
                      <p className="mt-0.5 font-medium text-text-primary">
                        &ldquo;{c.evidenceB.quote ?? "Not found"}&rdquo;
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-text-secondary">
                    {c.description ||
                      "These requirements conflict and need a client decision."}
                  </p>
                  <p className="mt-2 text-xs font-medium text-danger">
                    Needs clarification: {c.suggestedQuestion}
                  </p>
                </button>
              ))}
            </div>
          </section>
        ) : (
          <section
            aria-label="Scope Conflicts"
            className="rounded-xl border border-success/25 bg-surface p-5"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-success-soft text-success">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-text-primary">
                  No contradictions detected.
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                  The request currently has no detected conflicting requirements
                  or scope risks.
                  {missingDecisions.length === 0 &&
                    " No missing implementation decisions were flagged either."}
                </p>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Missing Decisions */}
      <div className="lg:col-span-5">
        <section
          aria-label="Missing Decisions"
          className="h-full rounded-xl border border-border bg-surface p-5"
        >
          <div className="flex items-center gap-2 text-text-primary">
            <HelpCircle
              className="h-4 w-4 text-info"
              aria-hidden="true"
            />
            <h3 className="text-sm font-semibold">
              Missing Decisions ({missingDecisions.length})
            </h3>
          </div>
          <p className="mt-1 text-xs text-text-secondary">
            Details the client hasn&apos;t specified yet.
          </p>

          {missingDecisions.length === 0 ? (
            <p className="mt-4 rounded-lg border border-border bg-background px-3.5 py-3 text-xs text-text-secondary">
              No critical implementation decisions are missing from this request.
            </p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {missingDecisions.map((md) => (
                <li
                  key={md.id}
                  className="rounded-lg border border-border bg-background px-3.5 py-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-text-primary">
                      {md.label}
                    </span>
                    <PriorityBadge priority={md.priority} />
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                    {md.reason}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
