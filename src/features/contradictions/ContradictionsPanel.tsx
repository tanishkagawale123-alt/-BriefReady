import { AlertOctagon, CheckCircle2, HelpCircle } from "lucide-react";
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
    <div className="space-y-4">
      {contradictions.length > 0 ? (
        <section
          aria-label="Contradictions and Scope Risks"
          className="rounded-xl border border-red-200 bg-danger-soft/50 p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-danger">
              <AlertOctagon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <h3 className="text-sm font-semibold">
                Contradiction & Scope Risk ({contradictions.length})
              </h3>
            </div>
            <button
              type="button"
              onClick={onJumpToClarify}
              className="text-xs font-medium text-danger underline-offset-2 hover:underline"
            >
              Resolve in Clarification
            </button>
          </div>

          <div className="mt-3 space-y-3">
            {contradictions.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectContradiction(c)}
                className="w-full rounded-lg border border-red-200 bg-surface p-3.5 text-left transition-shadow hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-danger/40"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-text-primary">
                    {c.title}
                  </p>
                  <PriorityBadge priority={c.severity} />
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">
                  {c.description}
                </p>

                <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                  <div className="rounded-md border border-border bg-background px-2.5 py-1.5 text-xs">
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-text-secondary">
                      Statement A
                    </span>
                    <p className="mt-0.5 font-medium text-text-primary">
                      &ldquo;{c.evidenceA.quote ?? "Not found"}&rdquo;
                    </p>
                  </div>
                  <div className="rounded-md border border-border bg-background px-2.5 py-1.5 text-xs">
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-text-secondary">
                      Statement B
                    </span>
                    <p className="mt-0.5 font-medium text-text-primary">
                      &ldquo;{c.evidenceB.quote ?? "Not found"}&rdquo;
                    </p>
                  </div>
                </div>

                <p className="mt-2.5 text-xs font-medium text-danger">
                  Question: {c.suggestedQuestion}
                </p>
              </button>
            ))}
          </div>
        </section>
      ) : (
        <section
          aria-label="Contradictions and Scope Risks"
          className="rounded-xl border border-emerald-200 bg-success-soft/50 p-4"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-success"
              aria-hidden="true"
            />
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

      {missingDecisions.length > 0 && (
        <section
          aria-label="Missing Decisions"
          className="rounded-xl border border-border bg-surface p-4 shadow-sm"
        >
          <div className="flex items-center gap-2 text-text-primary">
            <HelpCircle className="h-4 w-4 text-text-secondary" aria-hidden="true" />
            <h3 className="text-sm font-semibold">
              Missing Decisions ({missingDecisions.length})
            </h3>
          </div>
          <ul className="mt-3 divide-y divide-border">
            {missingDecisions.map((md) => (
              <li key={md.id} className="py-2.5 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-text-primary">
                    {md.label}
                  </span>
                  <PriorityBadge priority={md.priority} />
                </div>
                <p className="mt-1 text-xs text-text-secondary">{md.reason}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
