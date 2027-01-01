import type {
  Contradiction,
  Finding,
  MissingDecision,
  RequirementCategory,
} from "@/types/briefready";
import { verifyEvidenceQuote } from "@/lib/verification/evidenceVerifier";

interface VagueTermRule {
  term: string;
  regex: RegExp;
  field: RequirementCategory;
  label: string;
  reason: string;
  findingId: string;
  question: string;
}

const VAGUE_TERM_RULES: VagueTermRule[] = [
  {
    term: "modern",
    regex: /\bmodern\b/i,
    field: "design",
    label: "Vague Design Term (\"modern\")",
    reason:
      "\"modern\" is subjective and can lead to avoidable design revisions without concrete references or brand guidelines.",
    findingId: "finding-vague-modern",
    question:
      "Do you have 2–3 reference websites or brand guidelines showing the \"modern\" style you want?",
  },
  {
    term: "simple",
    regex: /\bsimple\b/i,
    field: "design",
    label: "Vague Scope Term (\"simple\")",
    reason:
      "\"simple\" does not define exact page complexity, interactivity, or layout expectations.",
    findingId: "finding-vague-simple",
    question:
      "Which specific features or layout elements do you consider essential to keep the site \"simple\"?",
  },
  {
    term: "quickly",
    regex: /\bquickly\b/i,
    field: "deadlines",
    label: "Vague Timeline Term (\"quickly\")",
    reason:
      "\"quickly\" does not specify a calendar deadline, milestone schedule, or turnaround window.",
    findingId: "finding-vague-quickly",
    question:
      "What exact launch date or timeframe does \"quickly\" refer to?",
  },
  {
    term: "asap",
    regex: /\basap\b/i,
    field: "deadlines",
    label: "Vague Timeline Term (\"ASAP\")",
    reason:
      "\"ASAP\" is ambiguous and does not establish a firm delivery date for planning milestones.",
    findingId: "finding-vague-asap",
    question:
      "What is the earliest realistic launch date you need for the \"ASAP\" delivery?",
  },
];

export interface ScopeRiskAssessment {
  level: "high" | "medium" | "low";
  reasons: string[];
  vagueFindings: Finding[];
  suggestedQuestions: Array<{
    id: string;
    relatedFindingId: string;
    priority: "medium";
    question: string;
    reason: string;
  }>;
}

/**
 * Deterministically evaluates scope risk from contradictions, vague wording,
 * missing decisions, and unverified evidence. Never invents assumptions or
 * mutates confirmed client requirements.
 */
export function evaluateScopeRisk(params: {
  originalRequest: string;
  findings: Finding[];
  contradictions: Contradiction[];
  missingDecisions: MissingDecision[];
}): ScopeRiskAssessment {
  const { originalRequest, findings, contradictions, missingDecisions } = params;
  const vagueFindings: Finding[] = [];
  const suggestedQuestions: ScopeRiskAssessment["suggestedQuestions"] = [];
  const reasons: string[] = [];

  // 1. Detect vague terms deterministically if not already covered by an unclear finding
  for (const rule of VAGUE_TERM_RULES) {
    const match = originalRequest.match(rule.regex);
    if (!match) continue;

    const alreadyFlagged = findings.some(
      (f) =>
        f.field === rule.field &&
        f.status === "unclear" &&
        (f.evidence.quote?.toLowerCase().includes(rule.term) ||
          f.value?.toLowerCase().includes(rule.term) ||
          f.label.toLowerCase().includes(rule.term))
    );
    if (alreadyFlagged) continue;

    const evidence = verifyEvidenceQuote(originalRequest, match[0], {
      expectQuote: true,
    });

    vagueFindings.push({
      id: rule.findingId,
      field: rule.field,
      label: rule.label,
      status: "unclear",
      value: `"${match[0]}" (subjective / vague term)`,
      evidence,
      reason: rule.reason,
      provenance: "system_check",
    });

    suggestedQuestions.push({
      id: `q-vague-${rule.term}`,
      relatedFindingId: rule.findingId,
      priority: "medium",
      question: rule.question,
      reason: rule.reason,
    });
  }

  // 2. Summarize explainable risk factors
  if (contradictions.length > 0) {
    reasons.push(
      `${contradictions.length} contradiction(s) detected that block scope confirmation.`
    );
  }

  const unverifiedCount = findings.filter(
    (f) => f.evidence.verificationStatus === "unverified"
  ).length;
  if (unverifiedCount > 0) {
    reasons.push(
      `${unverifiedCount} finding(s) contain unverified evidence and must be reviewed before development.`
    );
  }

  const totalVague =
    vagueFindings.length +
    findings.filter((f) => f.status === "unclear").length;
  if (totalVague > 0) {
    reasons.push(
      `${totalVague} unclear or vague requirement(s) need concrete acceptance criteria.`
    );
  }

  if (missingDecisions.length > 0) {
    reasons.push(
      `${missingDecisions.length} important implementation decision(s) are missing.`
    );
  }

  const level: ScopeRiskAssessment["level"] =
    contradictions.some((c) => c.severity === "high") || unverifiedCount > 0
      ? "high"
      : totalVague > 0 || missingDecisions.length > 0
        ? "medium"
        : "low";

  return { level, reasons, vagueFindings, suggestedQuestions };
}
