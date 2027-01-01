"use client";

import {
  AlertCircle,
  ArrowRight,
  Check,
  Loader2,
  Lock,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import {
  MAX_REQUEST_LENGTH,
  MIN_REQUEST_LENGTH,
  PRIMARY_DEMO_REQUEST,
} from "@/lib/constants";
import { cn } from "@/lib/utils";

const LOADING_STAGES = [
  "Extracting requirements",
  "Checking source evidence",
  "Detecting contradictions",
  "Preparing clarification questions",
] as const;

interface RequestInputPanelProps {
  requestText: string;
  onChange: (value: string) => void;
  onAnalyze: () => void;
  onCancel?: () => void;
  onClear: () => void;
  isAnalyzing: boolean;
  loadingStage: number;
  error: { message: string; retryable: boolean } | null;
}

export function RequestInputPanel({
  requestText,
  onChange,
  onAnalyze,
  onCancel,
  onClear,
  isAnalyzing,
  loadingStage,
  error,
}: RequestInputPanelProps) {
  const charCount = requestText.length;
  const trimmedCount = requestText.trim().length;
  const isOverLimit = charCount > MAX_REQUEST_LENGTH;
  const canSubmit =
    trimmedCount >= MIN_REQUEST_LENGTH && !isOverLimit && !isAnalyzing;

  const progressPercent = Math.min(
    90,
    Math.round(((loadingStage + 1) / LOADING_STAGES.length) * 85)
  );

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="space-y-3">
        <p className="text-xs font-medium uppercase tracking-wider text-accent">
          Requirement Verification Workspace
        </p>
        <h2 className="text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl">
          Know what you&apos;re building before you build it.
        </h2>
        <p className="max-w-2xl text-sm leading-relaxed text-text-secondary sm:text-base">
          Turn messy client requests into clear, evidence-backed requirements
          and a project brief.
        </p>
      </div>

      <div className="rounded-xl border border-border bg-surface transition-colors">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3.5">
          <label
            htmlFor="client-request-input"
            className="text-xs font-medium uppercase tracking-wider text-text-secondary"
          >
            Original Client Request
          </label>
          <button
            type="button"
            onClick={() => onChange(PRIMARY_DEMO_REQUEST)}
            disabled={isAnalyzing}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-muted px-2.5 py-1 text-xs font-medium text-text-primary transition-colors hover:border-accent/40 hover:bg-accent-soft hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Load Example Request</span>
          </button>
        </div>

        <div className="p-5 sm:p-6">
          <textarea
            id="client-request-input"
            value={requestText}
            onChange={(e) => onChange(e.target.value)}
            disabled={isAnalyzing}
            rows={8}
            placeholder={PRIMARY_DEMO_REQUEST}
            className="w-full resize-y rounded-lg border border-border bg-background p-4 text-sm leading-relaxed text-text-primary placeholder:text-text-secondary/60 transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 disabled:opacity-60"
            aria-describedby="request-char-count request-supporting-copy request-validation-error"
          />

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <p
                id="request-char-count"
                className={cn(
                  "text-xs tabular-nums",
                  isOverLimit
                    ? "font-medium text-danger"
                    : "text-text-secondary"
                )}
              >
                {charCount.toLocaleString()} /{" "}
                {MAX_REQUEST_LENGTH.toLocaleString()} characters
                {trimmedCount > 0 && trimmedCount < MIN_REQUEST_LENGTH && (
                  <span className="ml-2 text-warning">
                    (minimum {MIN_REQUEST_LENGTH} characters)
                  </span>
                )}
              </p>
              <p
                id="request-supporting-copy"
                className="text-xs text-text-secondary"
              >
                We&apos;ll separate confirmed details from ambiguity and scope
                conflicts.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              {isAnalyzing && onCancel && (
                <button
                  type="button"
                  onClick={onCancel}
                  className="rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-medium text-text-primary transition-colors hover:bg-surface-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  Cancel Analysis
                </button>
              )}
              <button
                type="button"
                onClick={onClear}
                disabled={isAnalyzing || requestText.length === 0}
                className="rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-medium text-text-secondary transition-colors hover:bg-surface-muted hover:text-text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-45"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={onAnalyze}
                disabled={!canSubmit}
                className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span>{isAnalyzing ? "Analyzing…" : "Analyze Request"}</span>
                {isAnalyzing ? (
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div
              id="request-validation-error"
              role="alert"
              className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-xs text-danger"
            >
              <span className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error.message}</span>
              </span>
              {error.retryable && (
                <button
                  type="button"
                  onClick={onAnalyze}
                  className="inline-flex items-center gap-1.5 rounded-md border border-danger/30 bg-surface px-2.5 py-1 font-medium text-danger transition-colors hover:bg-danger-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-danger"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  Retry
                </button>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 border-t border-border bg-surface-muted/60 px-5 py-3 text-xs text-text-secondary">
          <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            Requests are processed transiently for requirement verification and
            are never stored in a database.
          </span>
        </div>
      </div>

      {isAnalyzing && (
        <div
          className="rounded-xl border border-border bg-surface p-6"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm font-medium text-text-primary">
              Analyzing your request...
            </p>
            <span className="text-xs tabular-nums text-text-secondary">
              Step {Math.min(loadingStage + 1, LOADING_STAGES.length)} of{" "}
              {LOADING_STAGES.length}
            </span>
          </div>

          <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-surface-muted">
            <div
              className="h-full rounded-full bg-accent transition-all duration-500 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <ul className="mt-4 space-y-2.5">
            {LOADING_STAGES.map((stage, idx) => {
              const done = idx < loadingStage;
              const current = idx === loadingStage;
              return (
                <li
                  key={stage}
                  className={cn(
                    "flex items-center gap-2.5 text-sm transition-colors",
                    done
                      ? "text-success"
                      : current
                        ? "font-medium text-text-primary"
                        : "text-text-secondary/60"
                  )}
                >
                  {done ? (
                    <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : current ? (
                    <Loader2
                      className="h-4 w-4 shrink-0 animate-spin text-accent"
                      aria-hidden="true"
                    />
                  ) : (
                    <span className="h-4 w-4 shrink-0 rounded-full border border-border" />
                  )}
                  <span>{stage}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
