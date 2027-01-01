import type {
  Contradiction,
  Finding,
  MissingDecision,
  Question,
  QuestionPriority,
} from "@/types/briefready";

const PRIORITY_RANK: Record<QuestionPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

/**
 * Merges LLM-generated questions, contradiction questions, and missing-decision
 * questions into a deduplicated list sorted strictly HIGH -> MEDIUM -> LOW.
 */
export function prioritizeQuestions(params: {
  findings: Finding[];
  contradictions: Contradiction[];
  missingDecisions: MissingDecision[];
  aiQuestions: Array<{
    id: string;
    relatedFindingId: string;
    priority: QuestionPriority;
    question: string;
    reason: string;
  }>;
}): Question[] {
  const { findings, contradictions, missingDecisions, aiQuestions } = params;
  const validFindingIds = new Set(findings.map((f) => f.id));
  const result: Question[] = [];
  const seenQuestions = new Set<string>();

  function addQuestion(q: Question) {
    const key = q.question.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    if (!key || seenQuestions.has(key)) return;
    if (!validFindingIds.has(q.relatedFindingId)) return;
    seenQuestions.add(key);
    result.push(q);
  }

  // 1. Contradiction questions (always highest priority)
  for (const c of contradictions) {
    const linkedFindingId =
      c.relatedFindingIds.find((id) => validFindingIds.has(id)) ??
      findings.find((f) => f.field === c.field)?.id;
    if (!linkedFindingId) continue;

    addQuestion({
      id: `q-${c.id}`,
      relatedFindingId: linkedFindingId,
      relatedContradictionId: c.id,
      priority: c.severity === "low" ? "medium" : c.severity,
      question: c.suggestedQuestion,
      reason: c.description,
    });
  }

  // 2. AI-generated questions (skip ones tied to confirmed findings)
  const confirmedFindingIds = new Set(
    findings.filter((f) => f.status === "confirmed").map((f) => f.id)
  );
  for (const aq of aiQuestions) {
    if (confirmedFindingIds.has(aq.relatedFindingId)) continue;
    addQuestion({
      id: aq.id,
      relatedFindingId: aq.relatedFindingId,
      relatedContradictionId: null,
      priority: aq.priority,
      question: aq.question,
      reason: aq.reason,
    });
  }

  // 3. Missing-decision questions
  for (const md of missingDecisions) {
    const alreadyHasForFinding = result.some(
      (q) => q.relatedFindingId === md.relatedFindingId
    );
    if (alreadyHasForFinding) continue;

    addQuestion({
      id: `q-${md.id}`,
      relatedFindingId: md.relatedFindingId,
      relatedContradictionId: null,
      priority: md.priority,
      question: defaultQuestionForDecision(md),
      reason: md.reason,
    });
  }

  return result.sort(
    (a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]
  );
}

function defaultQuestionForDecision(md: MissingDecision): string {
  switch (md.field) {
    case "content":
      return "Will you provide all page copy and images, or should content creation be included in scope?";
    case "responsibilities":
      return "Should hosting setup and deployment be included, or will your team manage deployment?";
    case "budget":
      return "What target budget range do you have allocated for this project?";
    case "deadlines":
      return "What exact launch date or delivery timeframe do you have in mind?";
    default:
      return `Please confirm the decision for: ${md.label}.`;
  }
}
