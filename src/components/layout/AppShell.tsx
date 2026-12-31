"use client";

import {
  ShieldCheck,
  FileText,
  ClipboardCheck,
  MessageSquareText,
  FileCheck2,
  FlaskConical,
} from "lucide-react";
import { APP_NAME, APP_TAGLINE, TEAM_MEMBERS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export type WorkspaceTab = "input" | "review" | "clarify" | "brief";

interface AppShellProps {
  activeTab: WorkspaceTab;
  onTabChange: (tab: WorkspaceTab) => void;
  hasAnalysis: boolean;
  dataSource: "api" | "fixture" | null;
  unresolvedCount: number;
  contradictionCount: number;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: WorkspaceTab;
  label: string;
  description: string;
  Icon: typeof FileText;
  requiresAnalysis?: boolean;
}> = [
  {
    id: "input",
    label: "Request Input",
    description: "Paste & analyze client request",
    Icon: FileText,
  },
  {
    id: "review",
    label: "Review & Evidence",
    description: "Findings, conflicts & Evidence Lens",
    Icon: ClipboardCheck,
    requiresAnalysis: true,
  },
  {
    id: "clarify",
    label: "Clarification",
    description: "Questions & client answers",
    Icon: MessageSquareText,
    requiresAnalysis: true,
  },
  {
    id: "brief",
    label: "Project Brief",
    description: "Editable brief & export",
    Icon: FileCheck2,
    requiresAnalysis: true,
  },
];

export function AppShell({
  activeTab,
  onTabChange,
  hasAnalysis,
  dataSource,
  unresolvedCount,
  contradictionCount,
  children,
}: AppShellProps) {
  const activeItem = NAV_ITEMS.find((item) => item.id === activeTab) ?? NAV_ITEMS[0];

  return (
    <div className="flex min-h-screen bg-background text-text-primary">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-surface lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-border px-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-white">
            <ShieldCheck className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-semibold leading-none tracking-tight text-text-primary">
              {APP_NAME}
            </p>
            <p className="mt-1 text-[11px] leading-none text-text-secondary">
              Project Brief Review
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Workspace navigation">
          {NAV_ITEMS.map(({ id, label, Icon, requiresAnalysis }) => {
            const disabled = Boolean(requiresAnalysis && !hasAnalysis);
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                disabled={disabled}
                onClick={() => onTabChange(id)}
                className={cn(
                  "flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-1",
                  active
                    ? "bg-accent-soft text-accent"
                    : "text-text-secondary hover:bg-surface-muted hover:text-text-primary",
                  disabled && "cursor-not-allowed opacity-45 hover:bg-transparent hover:text-text-secondary"
                )}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </span>
                {id === "review" && hasAnalysis && contradictionCount > 0 && (
                  <span className="rounded-full bg-danger-soft px-1.5 py-0.5 text-[11px] font-semibold text-danger">
                    {contradictionCount}
                  </span>
                )}
                {id === "clarify" && hasAnalysis && unresolvedCount > 0 && (
                  <span className="rounded-full bg-warning-soft px-1.5 py-0.5 text-[11px] font-semibold text-warning">
                    {unresolvedCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-border p-4">
          <span className="inline-flex rounded-full border border-border bg-surface-muted px-2 py-0.5 text-[11px] font-medium text-text-secondary">
            MVP · Milestone 3
          </span>
          <div className="mt-3 space-y-2">
            {TEAM_MEMBERS.map((member) => (
              <div key={member.name}>
                <p className="text-xs font-medium text-text-primary">
                  {member.name}
                </p>
                <p className="text-[11px] leading-snug text-text-secondary">
                  {member.role}
                </p>
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 border-b border-border bg-surface/95 backdrop-blur-sm">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent text-white lg:hidden">
                <ShieldCheck className="h-4.5 w-4.5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h1 className="truncate text-base font-semibold tracking-tight text-text-primary">
                  {activeItem.label}
                </h1>
                <p className="hidden truncate text-xs text-text-secondary sm:block">
                  {activeTab === "input" ? APP_TAGLINE : activeItem.description}
                </p>
              </div>
            </div>

            {dataSource === "fixture" && (
              <div
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-amber-200 bg-warning-soft px-2.5 py-1 text-xs font-medium text-warning"
                title="Using local development fixture because POST /api/analyze is not connected yet."
              >
                <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Dev Fixture Mode</span>
                <span className="sm:hidden">Fixture</span>
              </div>
            )}
          </div>

          {/* Mobile / Tablet Nav */}
          <nav
            className="flex gap-1 overflow-x-auto border-t border-border px-4 py-2 lg:hidden"
            aria-label="Mobile workspace navigation"
          >
            {NAV_ITEMS.map(({ id, label, requiresAnalysis }) => {
              const disabled = Boolean(requiresAnalysis && !hasAnalysis);
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  disabled={disabled}
                  onClick={() => onTabChange(id)}
                  className={cn(
                    "shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                    active
                      ? "bg-accent-soft text-accent"
                      : "text-text-secondary hover:bg-surface-muted",
                    disabled && "cursor-not-allowed opacity-45"
                  )}
                >
                  {label}
                </button>
              );
            })}
          </nav>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
