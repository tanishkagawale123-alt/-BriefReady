import type {
  Finding,
  MissingDecision,
  QuestionPriority,
  RequirementCategory,
} from "@/types/briefready";

interface DecisionCheck {
  field: RequirementCategory;
  label: string;
  reason: string;
  priority: QuestionPriority;
  findingId: string;
  decisionId: string;
  presentRegex: RegExp;
}

const CORE_DECISION_CHECKS: DecisionCheck[] = [
  {
    field: "content",
    label: "Content Ownership",
    reason:
      "Unclear whether the client will supply page copy, images, and branding or if content creation is in scope.",
    priority: "medium",
    findingId: "finding-missing-content",
    decisionId: "missing-content-ownership",
    presentRegex: /\b(copy|content|text|images?|photos?|assets?|brand guidelines)\b/i,
  },
  {
    field: "responsibilities",
    label: "Hosting & Deployment",
    reason:
      "Clarifies who owns domain setup, hosting costs, and production deployment handoff.",
    priority: "medium",
    findingId: "finding-missing-hosting",
    decisionId: "missing-hosting",
    presentRegex: /\b(host(?:ing)?|deploy(?:ment)?|vercel|netlify|domain|server)\b/i,
  },
  {
    field: "budget",
    label: "Budget Range",
    reason:
      "Helps align scope trade-offs and feature complexity before development begins.",
    priority: "low",
    findingId: "finding-missing-budget",
    decisionId: "missing-budget",
    presentRegex: /(?:₹|rs\.?|inr|\$|usd|€|eur|\bbudget\b|\bprice\b|\bcost\b)/i,
  },
  {
    field: "deadlines",
    label: "Exact Deadline",
    reason:
      "No specific calendar date or milestone deadline is provided for delivery planning.",
    priority: "medium",
    findingId: "finding-missing-deadline",
    decisionId: "missing-deadline",
    presentRegex: /\b(\d{1,2}[/-]\d{1,2}|\d+\s*(?:days?|weeks?|months?)|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|tomorrow|next week)\b/i,
  },
];

/**
 * Generates concise, non-repetitive missing decisions for important
 * implementation details absent from both the raw request and extracted findings.
 */
export function generateMissingDecisions(
  originalRequest: string,
  existingFindings: Finding[]
): { missingFindings: Finding[]; missingDecisions: MissingDecision[] } {
  const missingFindings: Finding[] = [];
  const missingDecisions: MissingDecision[] = [];

  for (const check of CORE_DECISION_CHECKS) {
    const alreadyCovered = existingFindings.some(
      (f) => f.field === check.field && f.status !== "missing"
    );
    if (alreadyCovered) continue;

    // If explicitly missing finding already exists from LLM, link to it instead of duplicating
    const existingMissing = existingFindings.find(
      (f) => f.field === check.field && f.status === "missing"
    );
    if (existingMissing) {
      missingDecisions.push({
        id: check.decisionId,
        field: check.field,
        label: existingMissing.label || check.label,
        reason: existingMissing.reason || check.reason,
        priority: check.priority,
        relatedFindingId: existingMissing.id,
      });
      continue;
    }

    if (check.presentRegex.test(originalRequest)) continue;

    missingFindings.push({
      id: check.findingId,
      field: check.field,
      label: check.label,
      status: "missing",
      value: null,
      evidence: {
        quote: null,
        startIndex: null,
        endIndex: null,
        verificationStatus: "not_applicable",
      },
      reason: check.reason,
      provenance: "system_check",
    });

    missingDecisions.push({
      id: check.decisionId,
      field: check.field,
      label: check.label,
      reason: check.reason,
      priority: check.priority,
      relatedFindingId: check.findingId,
    });
  }

  return { missingFindings, missingDecisions };
}
