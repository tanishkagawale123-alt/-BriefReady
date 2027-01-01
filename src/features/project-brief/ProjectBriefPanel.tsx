"use client";

import { useMemo, useState } from "react";
import { Download, RotateCcw } from "lucide-react";
import type { BriefFieldValue, FinalProjectBrief } from "@/types/briefready";
import { CopyButton } from "@/components/shared/CopyButton";
import { formatBriefAsText } from "@/lib/brief/buildProjectBrief";
import { cn } from "@/lib/utils";

interface ProjectBriefPanelProps {
  generatedBrief: FinalProjectBrief;
}

const BRIEF_KEYS: Array<
  keyof Pick<
    FinalProjectBrief,
    | "deliverables"
    | "pages"
    | "features"
    | "design"
    | "integrations"
    | "deadlines"
    | "budget"
    | "content"
    | "responsibilities"
    | "exclusions"
    | "constraints"
  >
> = [
  "deliverables",
  "pages",
  "features",
  "design",
  "integrations",
  "deadlines",
  "budget",
  "content",
  "responsibilities",
  "exclusions",
  "constraints",
];

type BriefEditableKey = "projectTitle" | (typeof BRIEF_KEYS)[number];

export function ProjectBriefPanel({ generatedBrief }: ProjectBriefPanelProps) {
  const [editedOverrides, setEditedOverrides] = useState<
    Partial<Record<BriefEditableKey, string>>
  >({});

  const brief = useMemo<FinalProjectBrief>(() => {
    const next: FinalProjectBrief = {
      ...generatedBrief,
      projectTitle:
        editedOverrides.projectTitle !== undefined
          ? editedOverrides.projectTitle
          : generatedBrief.projectTitle,
      isEdited: Object.keys(editedOverrides).length > 0,
    };

    for (const key of BRIEF_KEYS) {
      const override = editedOverrides[key];
      if (override !== undefined) {
        next[key] = {
          ...generatedBrief[key],
          value: override,
        };
      }
    }

    return next;
  }, [generatedBrief, editedOverrides]);

  const briefText = formatBriefAsText(brief);

  function updateField(
    key: (typeof BRIEF_KEYS)[number],
    value: string
  ) {
    setEditedOverrides((prev) => ({
      ...prev,
      [key]: value,
    }));
  }

  function handleDownload() {
    const blob = new Blob([briefText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "briefready-project-brief.txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-text-primary">
            Editable Project Brief
          </h2>
          <p className="mt-1 text-xs text-text-secondary">
            Built strictly from confirmed requirements and explicitly resolved
            clarifications. Unresolved items remain &ldquo;To be confirmed&rdquo;.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {brief.isEdited && (
            <button
              type="button"
              onClick={() => setEditedOverrides({})}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-secondary hover:bg-surface-muted hover:text-text-primary"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset to Generated
            </button>
          )}
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-primary hover:bg-surface-muted"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download .txt
          </button>
          <CopyButton
            text={briefText}
            label="Copy Final Brief"
            copiedLabel="Brief Copied"
            variant="primary"
          />
        </div>
      </div>

      <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
        <div className="mb-5">
          <label
            htmlFor="brief-project-title"
            className="block text-[11px] font-semibold uppercase tracking-wide text-text-secondary"
          >
            Project Overview / Title
          </label>
          <input
            id="brief-project-title"
            type="text"
            value={brief.projectTitle}
            onChange={(e) =>
              setEditedOverrides((prev) => ({
                ...prev,
                projectTitle: e.target.value,
              }))
            }
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-semibold text-text-primary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {BRIEF_KEYS.map((key) => {
            const field: BriefFieldValue = brief[key];
            return (
              <div key={key}>
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor={`brief-field-${key}`}
                    className="text-xs font-semibold text-text-primary"
                  >
                    {field.label}
                  </label>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-medium",
                      field.source === "clarified"
                        ? "bg-success-soft text-success"
                        : field.source === "confirmed"
                          ? "bg-accent-soft text-accent"
                          : "bg-surface-muted text-text-secondary"
                    )}
                  >
                    {field.source === "clarified"
                      ? "Clarified"
                      : field.source === "confirmed"
                        ? "Confirmed"
                        : "Unresolved"}
                  </span>
                </div>
                <textarea
                  id={`brief-field-${key}`}
                  rows={2}
                  value={field.value}
                  onChange={(e) => updateField(key, e.target.value)}
                  className={cn(
                    "mt-1 w-full resize-y rounded-lg border border-border bg-background p-2.5 text-xs focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20",
                    field.value === "To be confirmed"
                      ? "italic text-text-secondary"
                      : "text-text-primary"
                  )}
                />
              </div>
            );
          })}
        </div>

        {brief.unresolvedItems.length > 0 && (
          <div className="mt-6 rounded-lg border border-amber-200 bg-warning-soft/60 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-warning">
              Pending Decisions ({brief.unresolvedItems.length})
            </h3>
            <ul className="mt-2 space-y-1 text-xs text-text-primary">
              {brief.unresolvedItems.map((item) => (
                <li key={item.relatedFindingId}>
                  • <strong>{item.label}:</strong> To be confirmed
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
