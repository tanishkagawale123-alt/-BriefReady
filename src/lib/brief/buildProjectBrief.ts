import type {
  AnalysisResult,
  BriefFieldValue,
  Clarification,
  FinalProjectBrief,
  Question,
  RequirementCategory,
} from "@/types/briefready";
import { TO_BE_CONFIRMED_LABEL } from "@/lib/constants";

function buildBriefField(
  label: string,
  category: RequirementCategory,
  analysis: AnalysisResult,
  clarifications: Record<string, Clarification>
): BriefFieldValue {
  const categoryFindings = analysis.findings.filter((f) => f.field === category);

  const clarifiedValues: string[] = [];
  const confirmedValues: string[] = [];
  const relatedFindingIds: string[] = [];

  for (const finding of categoryFindings) {
    relatedFindingIds.push(finding.id);
    const clarification = clarifications[finding.id];
    if (
      clarification &&
      clarification.resolutionStatus === "answered" &&
      clarification.resolvedValue &&
      clarification.resolvedValue.trim().length > 0
    ) {
      clarifiedValues.push(clarification.resolvedValue.trim());
    } else if (finding.status === "confirmed" && finding.value) {
      confirmedValues.push(finding.value);
    }
  }

  if (clarifiedValues.length > 0) {
    return {
      label,
      value: [...new Set([...clarifiedValues, ...confirmedValues])].join("; "),
      source: "clarified",
      relatedFindingIds,
    };
  }

  if (confirmedValues.length > 0) {
    return {
      label,
      value: [...new Set(confirmedValues)].join("; "),
      source: "confirmed",
      relatedFindingIds,
    };
  }

  return {
    label,
    value: TO_BE_CONFIRMED_LABEL,
    source: "unresolved",
    relatedFindingIds,
  };
}

/**
 * Deterministically builds a FinalProjectBrief using ONLY:
 * 1. Confirmed original findings
 * 2. Explicitly answered clarifications with non-empty resolvedValue
 *
 * Everything unresolved explicitly reads "To be confirmed".
 */
export function buildFinalProjectBrief(
  analysis: AnalysisResult,
  clarifications: Record<string, Clarification>
): FinalProjectBrief {
  const unresolvedItems = analysis.findings
    .filter((finding) => {
      if (finding.status === "confirmed") return false;
      const c = clarifications[finding.id];
      return !(
        c &&
        c.resolutionStatus === "answered" &&
        c.resolvedValue &&
        c.resolvedValue.trim().length > 0
      );
    })
    .map((finding) => ({
      relatedFindingId: finding.id,
      label: finding.label,
      reason: finding.reason,
    }));

  return {
    projectTitle: "Website Project Brief",
    deliverables: buildBriefField("Deliverables", "deliverables", analysis, clarifications),
    features: buildBriefField("Features", "features", analysis, clarifications),
    pages: buildBriefField("Pages & Structure", "pages", analysis, clarifications),
    design: buildBriefField("Design Direction", "design", analysis, clarifications),
    deadlines: buildBriefField("Timeline & Deadline", "deadlines", analysis, clarifications),
    budget: buildBriefField("Budget", "budget", analysis, clarifications),
    integrations: buildBriefField("Integrations", "integrations", analysis, clarifications),
    content: buildBriefField("Content Ownership", "content", analysis, clarifications),
    responsibilities: buildBriefField("Responsibilities", "responsibilities", analysis, clarifications),
    exclusions: buildBriefField("Exclusions", "exclusions", analysis, clarifications),
    constraints: buildBriefField("Constraints", "constraints", analysis, clarifications),
    unresolvedItems,
    isEdited: false,
  };
}

export function formatBriefAsText(brief: FinalProjectBrief): string {
  const sections: BriefFieldValue[] = [
    brief.deliverables,
    brief.pages,
    brief.features,
    brief.design,
    brief.integrations,
    brief.deadlines,
    brief.budget,
    brief.content,
    brief.responsibilities,
    brief.exclusions,
    brief.constraints,
  ];

  const lines: string[] = [
    `# ${brief.projectTitle}`,
    "",
    ...sections.map((section) => `## ${section.label}\n${section.value}`),
  ];

  if (brief.unresolvedItems.length > 0) {
    lines.push(
      "",
      "## Pending Decisions",
      ...brief.unresolvedItems.map((item) => `- ${item.label}: ${TO_BE_CONFIRMED_LABEL}`)
    );
  }

  return lines.join("\n");
}

export function formatQuestionsAsText(questions: Question[]): string {
  const priorityOrder: Record<Question["priority"], number> = {
    high: 0,
    medium: 1,
    low: 2,
  };

  const sorted = [...questions].sort(
    (a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]
  );

  const lines: string[] = ["# Clarification Questions", ""];
  sorted.forEach((q, idx) => {
    lines.push(
      `${idx + 1}. [${q.priority.toUpperCase()}] ${q.question}\n   Why it matters: ${q.reason}`
    );
  });

  return lines.join("\n\n");
}
