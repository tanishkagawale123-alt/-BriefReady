import type {
  AnalysisResult,
  Contradiction,
  Finding,
} from "@/types/briefready";
import {
  callGeminiAnalyze,
  GeminiClientError,
  type GeminiCallOptions,
} from "@/lib/ai/geminiClient";
import { parseAiAnalysisOutput } from "@/lib/ai/responseParser";
import {
  verifyEvidenceQuote,
  verifyFindingEvidence,
} from "@/lib/verification/evidenceVerifier";
import {
  deduplicateContradictions,
  detectDeterministicContradictions,
} from "@/lib/verification/contradictionDetector";
import { generateMissingDecisions } from "@/lib/analysis/missingDecisionEngine";
import { prioritizeQuestions } from "@/lib/analysis/questionPrioritizer";
import { evaluateScopeRisk } from "@/lib/analysis/scopeRiskEvaluator";
import type { RawAiAnalysis } from "@/lib/validation/analyzeResponseSchema";

export interface RunPipelineOptions {
  gemini?: GeminiCallOptions;
}

/**
 * Full server-side analysis pipeline:
 * 1. Call Gemini (max 1 retry on transient/malformed output)
 * 2. Parse & strictly validate with Zod
 * 3. Verify every evidence quote against originalRequest (Evidence Lens)
 * 4. Run deterministic contradiction detection + merge/deduplicate with LLM contradictions
 * 5. Generate concise missing decisions
 * 6. Prioritize & deduplicate questions (HIGH -> MEDIUM -> LOW)
 * 7. Compute accurate summary metadata
 */
export async function runAnalysisPipeline(
  originalRequest: string,
  options: RunPipelineOptions = {}
): Promise<AnalysisResult> {
  const pipelineStart = Date.now();
  const isDev = process.env.NODE_ENV === "development";

  const aiStart = Date.now();
  const [aiResult, deterministicContradictions] = await Promise.all([
    fetchValidatedAiResult(originalRequest, options.gemini),
    Promise.resolve(detectDeterministicContradictions(originalRequest)),
  ]);
  const aiMs = Date.now() - aiStart;

  // Step 3: Verify evidence for every LLM finding (downgrades unverified confirmed findings)
  const verifiedFindings: Finding[] = aiResult.findings.map((f) =>
    verifyFindingEvidence(originalRequest, {
      id: f.id,
      field: f.field,
      label: f.label,
      status: f.status,
      value: f.value,
      evidenceQuote: f.evidenceQuote,
      reason: f.reason,
      provenance: f.status === "missing" ? "system_check" : "client_request",
    })
  );

  // Step 4: Verified LLM contradictions + deterministic contradictions

  const llmContradictions: Contradiction[] = aiResult.contradictions.map(
    (c) => {
      const evidenceA = verifyEvidenceQuote(originalRequest, c.evidenceQuoteA, {
        expectQuote: true,
      });
      const evidenceB = verifyEvidenceQuote(originalRequest, c.evidenceQuoteB, {
        expectQuote: true,
      });
      const relatedFindingIds = verifiedFindings
        .filter((f) => f.field === c.field)
        .map((f) => f.id);

      return {
        id: c.id,
        field: c.field,
        title: c.title,
        description: c.description,
        severity: c.severity,
        evidenceA,
        evidenceB,
        relatedFindingIds,
        detectionSource: "llm",
        suggestedQuestion: c.suggestedQuestion,
      };
    }
  );

  // Ensure deterministic contradictions have valid relatedFindingIds in `findings`
  const allFindings = [...verifiedFindings];
  const mergedContradictions = deduplicateContradictions([
    ...deterministicContradictions,
    ...llmContradictions,
  ]).map((contradiction) => {
    const existingForField = allFindings.find(
      (f) => f.field === contradiction.field
    );
    if (existingForField) {
      return {
        ...contradiction,
        relatedFindingIds: [
          ...new Set([...contradiction.relatedFindingIds, existingForField.id]),
        ],
      };
    }

    const fallbackId = contradiction.relatedFindingIds[0] ?? `finding-${contradiction.field}-conflict`;
    allFindings.push({
      id: fallbackId,
      field: contradiction.field,
      label: contradiction.title,
      status: "unclear",
      value: contradiction.description,
      evidence: contradiction.evidenceA,
      reason: contradiction.description,
      provenance: "system_check",
    });

    return {
      ...contradiction,
      relatedFindingIds: [fallbackId],
    };
  });

  // Step 5: Missing decisions
  const { missingFindings, missingDecisions } = generateMissingDecisions(
    originalRequest,
    allFindings
  );
  allFindings.push(...missingFindings);

  // Step 5b: Deterministic explainable scope-risk & vague-term check
  const riskAssessment = evaluateScopeRisk({
    originalRequest,
    findings: allFindings,
    contradictions: mergedContradictions,
    missingDecisions,
  });
  allFindings.push(...riskAssessment.vagueFindings);

  // Step 6: Prioritized questions
  const questions = prioritizeQuestions({
    findings: allFindings,
    contradictions: mergedContradictions,
    missingDecisions,
    aiQuestions: [
      ...aiResult.questions,
      ...riskAssessment.suggestedQuestions,
    ],
  });

  // Step 7: Accurate metadata
  const verifiedEvidenceCount = allFindings.filter(
    (f) => f.evidence.verificationStatus === "verified"
  ).length;
  const fuzzyVerifiedEvidenceCount = allFindings.filter(
    (f) => f.evidence.verificationStatus === "fuzzy_verified"
  ).length;
  const unverifiedEvidenceCount = allFindings.filter(
    (f) => f.evidence.verificationStatus === "unverified"
  ).length;

  if (isDev) {
    console.info(
      `[analyze] ai=${aiMs}ms total=${Date.now() - pipelineStart}ms findings=${allFindings.length} contradictions=${mergedContradictions.length} questions=${questions.length}`
    );
  }

  return {
    ok: true,
    originalRequest,
    findings: allFindings,
    contradictions: mergedContradictions,
    missingDecisions,
    questions,
    meta: {
      analyzedAt: new Date().toISOString(),
      requestLength: originalRequest.length,
      counts: {
        confirmed: allFindings.filter((f) => f.status === "confirmed").length,
        unclear: allFindings.filter((f) => f.status === "unclear").length,
        missing: allFindings.filter((f) => f.status === "missing").length,
        contradictions: mergedContradictions.length,
        missingDecisions: missingDecisions.length,
        questions: questions.length,
        highPriorityQuestions: questions.filter((q) => q.priority === "high")
          .length,
      },
      verificationSummary: {
        verifiedEvidenceCount,
        fuzzyVerifiedEvidenceCount,
        unverifiedEvidenceCount,
      },
    },
  };
}

async function fetchValidatedAiResult(
  originalRequest: string,
  geminiOptions?: GeminiCallOptions
): Promise<RawAiAnalysis> {
  const maxAttempts = 2; // 1 initial attempt + max 1 retry

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const rawText = await callGeminiAnalyze(originalRequest, geminiOptions);
      return parseAiAnalysisOutput(rawText);
    } catch (err) {
      const isParseError =
        err instanceof Error && err.message.startsWith("AI_OUTPUT_INVALID:");
      const isRetryableGemini =
        err instanceof GeminiClientError &&
        err.retryable &&
        err.code !== "AI_TIMEOUT" &&
        err.code !== "RATE_LIMITED";

      if (attempt < maxAttempts && (isParseError || isRetryableGemini)) {
        continue;
      }

      if (isParseError) {
        throw new GeminiClientError({
          code: "AI_OUTPUT_INVALID",
          message:
            "We could not verify the structured analysis response. Please try again.",
          status: 502,
          retryable: true,
        });
      }

      throw err;
    }
  }

  throw new GeminiClientError({
    code: "INTERNAL_ERROR",
    message: "Unexpected error while analyzing the project request.",
    status: 500,
    retryable: false,
  });
}
