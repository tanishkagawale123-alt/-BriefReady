"use client";

import { AlertCircle, ArrowRight, RotateCcw, Sparkles, Loader2, Check } from "lucide-react";
import {
  MAX_REQUEST_LENGTH,
  MIN_REQUEST_LENGTH,
  PRIMARY_DEMO_REQUEST,
} from "@/lib/constants";
import { cn } from "@/lib/utils";

const LOADING_STAGES = [
  "Reading project request",
  "Identifying requirements",
  "Checking ambiguity and conflicts",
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
  const canSubmit = trimmedCount >= MIN_REQUEST_LENGTH && !isOverLimit && !isAnalyzing;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl">
          Let&apos;s make your next project crystal clear.
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-text-secondary sm:text-base">
          Paste your client&apos;s request to verify what is confirmed, unclear,
          contradictory, and still needs a decision before implementation begins.
        </p>
      </div>

      <div className="rounded-xl border border-border bg-surface shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3">
          <label
            htmlFor="client-request-input"
            className="text-xs font-semibold uppercase tracking-wide text-text-secondary"
          >
            Original Client Request
          </label>
          <button
            type="button"
            onClick={() => onChange(PRIMARY_DEMO_REQUEST)}
            disabled={isAnalyzing}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-muted px-2.5 py-1 text-xs font-medium text-text-primary transition-colors hover:bg-accent-soft hover:text-accent disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Load Example Request</span>
          </button>
        </div>

        <div className="p-5">
          <textarea
            id="client-request-input"
            value={requestText}
            onChange={(e) => onChange(e.target.value)}
            disabled={isAnalyzing}
            rows={7}
            placeholder={PRIMARY_DEMO_REQUEST}
            className="w-full resize-y rounded-lg border border-border bg-background p-3.5 text-sm leading-relaxed text-text-primary placeholder:text-slate-400 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 disabled:opacity-60"
            aria-describedby="request-char-count request-validation-error"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p
              id="request-char-count"
              className={cn(
                "text-xs tabular-nums",
                isOverLimit ? "font-medium text-danger" : "text-text-secondary"
              )}
            >
              {charCount.toLocaleString()} / {MAX_REQUEST_LENGTH.toLocaleString()}{" "}
              characters
              {trimmedCount > 0 && trimmedCount < MIN_REQUEST_LENGTH && (
                <span className="ml-2 text-warning">
                  (minimum {MIN_REQUEST_LENGTH} characters)
                </span>
              )}
            </p>

            <div className="flex items-center gap-2">
              {isAnalyzing && onCancel && (
                <button
                  type="button"
                  onClick={onCancel}
                  className="rounded-lg border border-border bg-surface px-3 py-2 text-xs font-medium text-text-primary transition-colors hover:bg-surface-muted focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
                >
                  Cancel Analysis
                </button>
              )}
              <button
                type="button"
                onClick={onClear}
                disabled={isAnalyzing || requestText.length === 0}
                className="rounded-lg border border-border bg-surface px-3 py-2 text-xs font-medium text-text-secondary transition-colors hover:bg-surface-muted hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-45"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={onAnalyze}
                disabled={!canSubmit}
                className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span>{isAnalyzing ? "Analyzing…" : "Analyze Request"}</span>
                {isAnalyzing ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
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
              className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-danger-soft px-3.5 py-2.5 text-xs text-danger"
            >
              <span className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error.message}</span>
              </span>
              {error.retryable && (
                <button
                  type="button"
                  onClick={onAnalyze}
                  className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-white px-2.5 py-1 font-medium text-danger hover:bg-red-50"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  Retry
                </button>
              )}
            </div>
          )}
        </div>

        <div className="border-t border-border bg-surface-muted/60 px-5 py-3 text-xs text-text-secondary">
          <strong className="font-medium text-text-primary">
            Development Note:
          </strong>{" "}
          When <code className="rounded bg-surface px-1 py-0.5 text-[11px]">POST /api/analyze</code>{" "}
          is not yet connected, BriefReady uses an isolated, clearly labelled
          development fixture so you can test the full review workflow.
        </div>
      </div>

      {isAnalyzing && (
        <div
          className="rounded-xl border border-border bg-surface p-5 shadow-sm"
          role="status"
          aria-live="polite"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
            Preparing Requirement Review
          </p>
          <ul className="mt-3 space-y-2.5">
            {LOADING_STAGES.map((stage, idx) => {
              const done = idx < loadingStage;
              const current = idx === loadingStage;
              return (
                <li
                  key={stage}
                  className={cn(
                    "flex items-center gap-2.5 text-sm",
                    done
                      ? "text-success"
                      : current
                        ? "font-medium text-text-primary"
                        : "text-slate-400"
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
                    <span className="h-4 w-4 shrink-0 rounded-full border border-slate-300" />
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
