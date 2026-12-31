import { Eye, CheckCircle2, AlertCircle, MinusCircle } from "lucide-react";
import type { Evidence } from "@/types/briefready";
import { cn } from "@/lib/utils";

interface EvidenceLensPanelProps {
  originalRequest: string;
  activeLabel: string | null;
  evidences: Evidence[];
}

interface HighlightRange {
  start: number;
  end: number;
  status: Evidence["verificationStatus"];
}

export function EvidenceLensPanel({
  originalRequest,
  activeLabel,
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
      className="rounded-xl border border-border bg-surface shadow-sm"
    >
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <Eye className="h-4 w-4 text-accent" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-text-primary">
            Evidence Lens
          </h3>
        </div>
        {activeLabel && (
          <span className="truncate rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-medium text-accent">
            {activeLabel}
          </span>
        )}
      </div>

      <div className="p-4">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-text-secondary">
          Original Client Request
        </p>

        <blockquote className="rounded-lg border border-border bg-background p-3.5 text-sm leading-relaxed text-text-primary">
          {segments.map((seg, idx) =>
            seg.highlighted ? (
              <mark
                key={idx}
                className="rounded bg-indigo-100 px-1 py-0.5 font-medium text-indigo-950 ring-1 ring-indigo-300"
              >
                {seg.text}
              </mark>
            ) : (
              <span key={idx}>{seg.text}</span>
            )
          )}
        </blockquote>

        <div className="mt-3 space-y-2">
          {evidences.length === 0 && (
            <p className="flex items-center gap-1.5 text-xs text-text-secondary">
              <MinusCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Select a finding or contradiction to highlight its source wording.
            </p>
          )}
          {evidences.map((ev, idx) => (
            <div
              key={idx}
              className={cn(
                "flex items-start gap-2 rounded-lg border px-3 py-2 text-xs",
                ev.verificationStatus === "verified" ||
                  ev.verificationStatus === "fuzzy_verified"
                  ? "border-emerald-200 bg-success-soft text-success"
                  : ev.verificationStatus === "unverified"
                    ? "border-amber-200 bg-warning-soft text-warning"
                    : "border-border bg-surface-muted text-text-secondary"
              )}
            >
              {ev.verificationStatus === "verified" ||
              ev.verificationStatus === "fuzzy_verified" ? (
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : ev.verificationStatus === "unverified" ? (
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <MinusCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
              <div>
                <p className="font-medium">
                  {ev.verificationStatus === "verified" && "Verified exact quote"}
                  {ev.verificationStatus === "fuzzy_verified" &&
                    "Verified normalized quote"}
                  {ev.verificationStatus === "unverified" &&
                    "Unverified — quote could not be matched verbatim"}
                  {ev.verificationStatus === "not_applicable" &&
                    "No client wording exists (missing requirement)"}
                </p>
                {ev.quote && (
                  <p className="mt-0.5 text-text-primary">
                    &ldquo;{ev.quote}&rdquo;
                  </p>
                )}
              </div>
            </div>
          ))}
          {primaryEvidence && primaryEvidence.verificationStatus === "not_applicable" && (
            <p className="text-[11px] text-text-secondary">
              BriefReady never fabricates quotes for missing requirements.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
