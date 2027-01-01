import { Eye, CheckCircle2, AlertCircle, MinusCircle } from "lucide-react";
import type { Evidence, RequirementStatus } from "@/types/briefready";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { cn } from "@/lib/utils";

interface EvidenceLensPanelProps {
  originalRequest: string;
  activeLabel: string | null;
  activeStatus?: RequirementStatus | null;
  activeReason?: string | null;
  evidences: Evidence[];
}

interface HighlightRange {
  start: number;
  end: number;
  status: Evidence["verificationStatus"];
}

function getVerificationLabel(status: Evidence["verificationStatus"]) {
  switch (status) {
    case "verified":
      return "Source verified";
    case "fuzzy_verified":
      return "Fuzzy verified";
    case "unverified":
      return "Unverified";
    case "not_applicable":
      return "Not applicable";
  }
}

export function EvidenceLensPanel({
  originalRequest,
  activeLabel,
  activeStatus,
  activeReason,
  evidences,
}: EvidenceLensPanelProps) {
  const ranges: HighlightRange[] = evidences
    .filter(
      (ev) =>
        ev.startIndex !== null &&
        ev.endIndex !== null &&
        ev.startIndex >= 0 &&
        ev.endIndex <= originalRequest.length &&
        ev.endIndex > ev.startIndex
    )
    .map((ev) => ({
      start: ev.startIndex as number,
      end: ev.endIndex as number,
      status: ev.verificationStatus,
    }))
    .sort((a, b) => a.start - b.start);

  const segments: Array<{ text: string; highlighted: boolean }> = [];
  let cursor = 0;

  for (const range of ranges) {
    if (range.start < cursor) continue;
    if (range.start > cursor) {
      segments.push({
        text: originalRequest.slice(cursor, range.start),
        highlighted: false,
      });
    }
    segments.push({
      text: originalRequest.slice(range.start, range.end),
      highlighted: true,
    });
    cursor = range.end;
  }

  if (cursor < originalRequest.length) {
    segments.push({
      text: originalRequest.slice(cursor),
      highlighted: false,
    });
  }

  const primaryEvidence = evidences[0] ?? null;

  return (
    <section
      aria-label="Evidence Lens"
      className="overflow-hidden rounded-xl border border-border bg-surface"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3.5">
        <div className="flex items-center gap-2">
          <Eye className="h-4 w-4 text-accent" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-text-primary">
            Evidence Lens
          </h3>
          <span className="hidden text-xs text-text-secondary sm:inline">
            · Source traceability
          </span>
        </div>
        {activeLabel && (
          <span className="truncate rounded-md bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent">
            {activeLabel}
          </span>
        )}
      </div>

      <div className="grid divide-y divide-border md:grid-cols-2 md:divide-x md:divide-y-0">
        {/* LEFT: Original Request */}
        <div className="p-5">
          <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
            Original Request
          </p>
          <blockquote className="rounded-lg border border-border bg-background p-4 text-sm leading-relaxed text-text-primary">
            {segments.map((seg, idx) =>
              seg.highlighted ? (
                <mark
                  key={idx}
                  className="rounded bg-accent-soft px-1 py-0.5 font-medium text-text-primary ring-1 ring-accent/40"
                >
                  {seg.text}
                </mark>
              ) : (
                <span key={idx}>{seg.text}</span>
              )
            )}
          </blockquote>
        </div>

        {/* RIGHT: Selected Finding & Evidence */}
        <div className="p-5">
          <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
            Selected Finding &amp; Evidence
          </p>

          {activeLabel && (
            <div className="mb-3 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                {activeStatus && <StatusBadge status={activeStatus} />}
                <p className="text-sm font-semibold text-text-primary">
                  {activeLabel}
                </p>
              </div>
              {activeReason && (
                <p className="text-xs leading-relaxed text-text-secondary">
                  {activeReason}
                </p>
              )}
            </div>
          )}

          <div className="space-y-2.5">
            {evidences.length === 0 && (
              <p className="flex items-center gap-1.5 text-xs text-text-secondary">
                <MinusCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Select a finding or scope conflict below to inspect its source
                wording.
              </p>
            )}
            {evidences.map((ev, idx) => (
              <div
                key={idx}
                className={cn(
                  "flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs",
                  ev.verificationStatus === "verified" ||
                    ev.verificationStatus === "fuzzy_verified"
                    ? "border-success/25 bg-success-soft text-success"
                    : ev.verificationStatus === "unverified"
                      ? "border-warning/25 bg-warning-soft text-warning"
                      : "border-info/25 bg-info-soft text-info"
                )}
              >
                {ev.verificationStatus === "verified" ||
                ev.verificationStatus === "fuzzy_verified" ? (
                  <CheckCircle2
                    className="mt-0.5 h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
                ) : ev.verificationStatus === "unverified" ? (
                  <AlertCircle
                    className="mt-0.5 h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
                ) : (
                  <MinusCircle
                    className="mt-0.5 h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
                )}
                <div className="min-w-0 space-y-1">
                  <p className="font-semibold">
                    {getVerificationLabel(ev.verificationStatus)}
                  </p>
                  {ev.quote && (
                    <p className="break-words text-text-primary">
                      &ldquo;{ev.quote}&rdquo;
                    </p>
                  )}
                  {ev.verificationStatus === "unverified" && (
                    <p className="text-[11px] text-text-secondary">
                      Quote could not be matched verbatim in the original
                      request.
                    </p>
                  )}
                  {ev.verificationStatus === "not_applicable" && (
                    <p className="text-[11px] text-text-secondary">
                      No client wording exists for this missing decision.
                    </p>
                  )}
                </div>
              </div>
            ))}
            {primaryEvidence &&
              primaryEvidence.verificationStatus === "not_applicable" && (
                <p className="text-[11px] text-text-secondary">
                  BriefReady never fabricates quotes for missing requirements.
                </p>
              )}
          </div>
        </div>
      </div>
    </section>
  );
}
