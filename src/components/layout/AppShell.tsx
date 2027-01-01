"use client";

import {
  ShieldCheck,
  FileText,
  ClipboardCheck,
  MessageSquareText,
  FileCheck2,
  FlaskConical,
} from "lucide-react";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";
import { ThemeSelector } from "@/components/theme/ThemeProvider";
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
  step: string;
  label: string;
  title: string;
  description: string;
  Icon: typeof FileText;
  requiresAnalysis?: boolean;
}> = [
  {
    id: "input",
    step: "01",
    label: "Request",
    title: "Project Request",
    description: "Paste and analyze a client request",
    Icon: FileText,
  },
  {
    id: "review",
    step: "02",
    label: "Review",
    title: "Review & Evidence",
    description: "Confirmed findings, scope conflicts & Evidence Lens",
    Icon: ClipboardCheck,
    requiresAnalysis: true,
  },
  {
    id: "clarify",
    step: "03",
    label: "Clarify",
    title: "Clarification Workspace",
    description: "Resolve decisions before implementation",
    Icon: MessageSquareText,
    requiresAnalysis: true,
  },
  {
    id: "brief",
    step: "04",
    label: "Brief",
    title: "Project Brief",
    description: "Editable scope document & export",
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
  const activeItem =
    NAV_ITEMS.find((item) => item.id === activeTab) ?? NAV_ITEMS[0];

  return (
    <div className="flex min-h-screen bg-background text-text-primary">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-surface lg:flex">
        <div className="flex h-16 items-center gap-3 border-b border-border px-5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent text-white">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold leading-none tracking-tight text-text-primary">
              {APP_NAME}
            </p>
            <p className="mt-1 truncate text-[11px] leading-none text-text-secondary">
              {APP_TAGLINE}
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Workspace navigation">
          <p className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-text-secondary">
            Workflow
          </p>
          {NAV_ITEMS.map(({ id, step, label, Icon, requiresAnalysis }) => {
            const disabled = Boolean(requiresAnalysis && !hasAnalysis);
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                disabled={disabled}
                onClick={() => onTabChange(id)}
                className={cn(
                  "group relative flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                  active
                    ? "bg-accent-soft font-medium text-accent"
                    : "text-text-secondary hover:bg-surface-muted hover:text-text-primary",
                  disabled &&
                    "cursor-not-allowed opacity-40 hover:bg-transparent hover:text-text-secondary"
                )}
              >
                <span className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "font-mono text-[11px] tabular-nums",
                      active ? "text-accent" : "text-text-secondary/70"
                    )}
                  >
                    {step}
                  </span>
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </span>
                {id === "review" && hasAnalysis && contradictionCount > 0 && (
                  <span
                    className="rounded-md bg-danger-soft px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-danger"
                    title={`${contradictionCount} scope conflict(s)`}
                  >
                    {contradictionCount}
                  </span>
                )}
                {id === "clarify" && hasAnalysis && unresolvedCount > 0 && (
                  <span
                    className="rounded-md bg-warning-soft px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-warning"
                    title={`${unresolvedCount} pending decision(s)`}
                  >
                    {unresolvedCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-border p-4">
          <p className="mb-2 text-[11px] font-medium text-text-secondary">
            Appearance
          </p>
          <ThemeSelector />
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 border-b border-border bg-surface/90 backdrop-blur-sm">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent text-white lg:hidden">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="hidden font-mono text-xs text-text-secondary sm:inline">
                    {activeItem.step}
                  </span>
                  <h1 className="truncate text-base font-semibold tracking-tight text-text-primary">
                    {activeItem.title}
                  </h1>
                </div>
                <p className="hidden truncate text-xs text-text-secondary sm:block">
                  {activeTab === "input" ? APP_TAGLINE : activeItem.description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {dataSource === "fixture" && (
                <div
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-warning/30 bg-warning-soft px-2.5 py-1 text-xs font-medium text-warning"
                  title="Using local development fixture because POST /api/analyze is not connected."
                >
                  <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Dev Fixture Mode</span>
                  <span className="sm:hidden">Fixture</span>
                </div>
              )}
              <div className="lg:hidden">
                <ThemeSelector compact />
              </div>
            </div>
          </div>

          {/* Mobile / Tablet Nav */}
          <nav
            className="flex gap-1 overflow-x-auto border-t border-border px-4 py-2 lg:hidden"
            aria-label="Mobile workspace navigation"
          >
            {NAV_ITEMS.map(({ id, step, label, requiresAnalysis }) => {
              const disabled = Boolean(requiresAnalysis && !hasAnalysis);
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  disabled={disabled}
                  onClick={() => onTabChange(id)}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                    active
                      ? "bg-accent-soft text-accent"
                      : "text-text-secondary hover:bg-surface-muted hover:text-text-primary",
                    disabled && "cursor-not-allowed opacity-40"
                  )}
                >
                  <span className="font-mono text-[10px] opacity-75">{step}</span>
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
