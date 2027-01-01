"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  AlertOctagon,
} from "lucide-react";
import { AppShell, type WorkspaceTab } from "@/components/layout/AppShell";
import { RequestInputPanel } from "@/features/request-input/RequestInputPanel";
import { RequirementReviewPanel } from "@/features/requirement-review/RequirementReviewPanel";
import { EvidenceLensPanel } from "@/features/evidence-lens/EvidenceLensPanel";
import { ContradictionsPanel } from "@/features/contradictions/ContradictionsPanel";
import { ClarificationWorkspace } from "@/features/clarifications/ClarificationWorkspace";
import { ProjectBriefPanel } from "@/features/project-brief/ProjectBriefPanel";
import { analyzeProjectRequest } from "@/lib/api/analyzeClient";
import { buildFinalProjectBrief } from "@/lib/brief/buildProjectBrief";
import { evaluateScopeRisk } from "@/lib/analysis/scopeRiskEvaluator";
import { PRIMARY_DEMO_REQUEST } from "@/lib/constants";
import type {
  AnalysisResult,
  Clarification,
  Contradiction,
  Evidence,
  Finding,
} from "@/types/briefready";

const STAGE_INTERVAL_MS = 600;
const MAX_LOADING_STAGE = 3;

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("input");
  const [requestText, setRequestText] = useState<string>(PRIMARY_DEMO_REQUEST);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingStage, setLoadingStage] = useState(0);
  const [error, setError] = useState<{
    message: string;
    retryable: boolean;
  } | null>(null);

  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [dataSource, setDataSource] = useState<"api" | "fixture" | null>(null);
  const [clarifications, setClarifications] = useState<
    Record<string, Clarification>
  >({});

  const [selectedFindingId, setSelectedFindingId] = useState<string | null>(
    null
  );
  const [activeEvidenceLabel, setActiveEvidenceLabel] = useState<string | null>(
    null
  );
  const [activeEvidenceStatus, setActiveEvidenceStatus] =
    useState<Finding["status"] | null>(null);
  const [activeEvidenceReason, setActiveEvidenceReason] = useState<
    string | null
  >(null);
  const [activeEvidences, setActiveEvidences] = useState<Evidence[]>([]);

  const abortControllerRef = useRef<AbortController | null>(null);
  const stageTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  function stopStageTimer() {
    if (stageTimerRef.current !== null) {
      clearInterval(stageTimerRef.current);
      stageTimerRef.current = null;
    }
  }

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      stopStageTimer();
    };
  }, []);

  async function handleAnalyze() {
    abortControllerRef.current?.abort();
    stopStageTimer();

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setError(null);
    setIsAnalyzing(true);
    setLoadingStage(0);

    stageTimerRef.current = setInterval(() => {
      setLoadingStage((prev) =>
        prev < MAX_LOADING_STAGE ? prev + 1 : prev
      );
    }, STAGE_INTERVAL_MS);

    try {
      const outcome = await analyzeProjectRequest(requestText, {
        useFixtureFallback: process.env.NODE_ENV !== "production",
        signal: controller.signal,
      });

      if (controller.signal.aborted) {
        return;
      }

      if (outcome.error || !outcome.data) {
        setError({
          message: outcome.error?.message ?? "Analysis failed. Please try again.",
          retryable: outcome.error?.retryable ?? true,
        });
        return;
      }

      setAnalysis(outcome.data);
      setDataSource(outcome.source);
      setClarifications({});

      const firstContradiction = outcome.data.contradictions[0];
      if (firstContradiction) {
        setSelectedFindingId(firstContradiction.relatedFindingIds[0] ?? null);
        setActiveEvidenceLabel(firstContradiction.title);
        setActiveEvidenceStatus("unclear");
        setActiveEvidenceReason(firstContradiction.description);
        setActiveEvidences([
          firstContradiction.evidenceA,
          firstContradiction.evidenceB,
        ]);
      } else if (outcome.data.findings[0]) {
        const first = outcome.data.findings[0];
        setSelectedFindingId(first.id);
        setActiveEvidenceLabel(first.label);
        setActiveEvidenceStatus(first.status);
        setActiveEvidenceReason(first.reason);
        setActiveEvidences([first.evidence]);
      }

      setActiveTab("review");
    } finally {
      stopStageTimer();
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        setIsAnalyzing(false);
        setLoadingStage(0);
      }
    }
  }

  function handleCancelAnalyze() {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    stopStageTimer();
    setIsAnalyzing(false);
    setLoadingStage(0);
    setError(null);
  }

  function handleClear() {
    setRequestText("");
    setError(null);
  }

  function handleSelectFinding(finding: Finding) {
    setSelectedFindingId(finding.id);
    setActiveEvidenceLabel(finding.label);
    setActiveEvidenceStatus(finding.status);
    setActiveEvidenceReason(finding.reason);
    setActiveEvidences([finding.evidence]);
  }

  function handleSelectContradiction(contradiction: Contradiction) {
    setSelectedFindingId(contradiction.relatedFindingIds[0] ?? null);
    setActiveEvidenceLabel(contradiction.title);
    setActiveEvidenceStatus("unclear");
    setActiveEvidenceReason(contradiction.description);
    setActiveEvidences([contradiction.evidenceA, contradiction.evidenceB]);
  }

  function handleUpdateClarification(
    finding: Finding,
    update: Partial<
      Pick<Clarification, "clientAnswer" | "resolvedValue" | "resolutionStatus">
    >
  ) {
    setClarifications((prev) => {
      const existing = prev[finding.id];
      return {
        ...prev,
        [finding.id]: {
          relatedFindingId: finding.id,
          originalStatus: existing?.originalStatus ?? finding.status,
          clientAnswer: update.clientAnswer ?? existing?.clientAnswer ?? "",
          resolvedValue:
            update.resolvedValue !== undefined
              ? update.resolvedValue
              : (existing?.resolvedValue ?? ""),
          resolutionStatus:
            update.resolutionStatus ?? existing?.resolutionStatus ?? "pending",
          updatedAt: new Date().toISOString(),
        },
      };
    });
  }

  const generatedBrief = useMemo(() => {
    if (!analysis) return null;
    return buildFinalProjectBrief(analysis, clarifications);
  }, [analysis, clarifications]);

  const scopeRisk = useMemo(() => {
    if (!analysis) return null;
    return evaluateScopeRisk({
      originalRequest: analysis.originalRequest,
      findings: analysis.findings,
      contradictions: analysis.contradictions,
      missingDecisions: analysis.missingDecisions,
    });
  }, [analysis]);

  const unresolvedCount = generatedBrief?.unresolvedItems.length ?? 0;
  const contradictionCount = analysis?.contradictions.length ?? 0;

  return (
    <AppShell
      activeTab={activeTab}
      onTabChange={setActiveTab}
      hasAnalysis={Boolean(analysis)}
      dataSource={dataSource}
      unresolvedCount={unresolvedCount}
      contradictionCount={contradictionCount}
    >
      {activeTab === "input" && (
        <RequestInputPanel
          requestText={requestText}
          onChange={setRequestText}
          onAnalyze={handleAnalyze}
          onCancel={handleCancelAnalyze}
          onClear={handleClear}
          isAnalyzing={isAnalyzing}
          loadingStage={loadingStage}
          error={error}
        />
      )}

      {activeTab === "review" && analysis && (
        <div className="space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-lg font-semibold tracking-tight text-text-primary">
                Analysis complete
              </h2>
              <p className="text-xs text-text-secondary">
                {analysis.findings.length} requirements ·{" "}
                {analysis.questions.length} clarification questions
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <SummaryCard
                label="Confirmed"
                value={
                  analysis.findings.filter((f) => f.status === "confirmed")
                    .length
                }
                tone="text-success"
                Icon={CheckCircle2}
              />
              <SummaryCard
                label="Unclear"
                value={
                  analysis.findings.filter((f) => f.status === "unclear").length
                }
                tone="text-warning"
                Icon={AlertTriangle}
              />
              <SummaryCard
                label="Conflicts"
                value={analysis.contradictions.length}
                tone="text-danger"
                Icon={AlertOctagon}
              />
              <SummaryCard
                label="Decisions"
                value={analysis.missingDecisions.length}
                tone="text-info"
                Icon={HelpCircle}
              />
            </div>
          </div>

          {scopeRisk && scopeRisk.reasons.length > 0 && (
            <div
              className={`rounded-xl border px-4 py-3 text-xs ${
                scopeRisk.level === "high"
                  ? "border-danger/30 bg-danger-soft text-danger"
                  : scopeRisk.level === "medium"
                    ? "border-warning/30 bg-warning-soft text-warning"
                    : "border-success/30 bg-success-soft text-success"
              }`}
              role="status"
            >
              <p className="font-semibold uppercase tracking-wider">
                Scope Risk: {scopeRisk.level}
              </p>
              <ul className="mt-1 space-y-0.5 text-text-primary">
                {scopeRisk.reasons.map((reason) => (
                  <li key={reason}>• {reason}</li>
                ))}
              </ul>
            </div>
          )}

          <EvidenceLensPanel
            originalRequest={analysis.originalRequest}
            activeLabel={activeEvidenceLabel}
            activeStatus={activeEvidenceStatus}
            activeReason={activeEvidenceReason}
            evidences={activeEvidences}
          />

          <ContradictionsPanel
            contradictions={analysis.contradictions}
            missingDecisions={analysis.missingDecisions}
            onSelectContradiction={handleSelectContradiction}
            onJumpToClarify={() => setActiveTab("clarify")}
          />

          <RequirementReviewPanel
            findings={analysis.findings}
            clarifications={clarifications}
            selectedFindingId={selectedFindingId}
            onSelectFinding={handleSelectFinding}
          />
        </div>
      )}

      {activeTab === "clarify" && analysis && (
        <ClarificationWorkspace
          questions={analysis.questions}
          findings={analysis.findings}
          clarifications={clarifications}
          onUpdateClarification={handleUpdateClarification}
          onGoToBrief={() => setActiveTab("brief")}
        />
      )}

      {generatedBrief && (
        <div className={activeTab === "brief" ? undefined : "hidden"}>
          <ProjectBriefPanel
            key={analysis?.meta.analyzedAt ?? "brief"}
            generatedBrief={generatedBrief}
          />
        </div>
      )}
    </AppShell>
  );
}

function SummaryCard({
  label,
  value,
  tone,
  Icon,
}: {
  label: string;
  value: number;
  tone: string;
  Icon: typeof CheckCircle2;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface px-4 py-3.5">
      <div className="flex items-center gap-1.5">
        <Icon className={`h-3.5 w-3.5 shrink-0 ${tone}`} aria-hidden="true" />
        <p className="text-xs font-medium text-text-secondary">{label}</p>
      </div>
      <p className={`mt-1.5 text-2xl font-semibold tabular-nums ${tone}`}>
        {value}
      </p>
    </div>
  );
}
