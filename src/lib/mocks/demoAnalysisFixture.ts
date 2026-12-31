import type { AnalysisResult } from "@/types/briefready";

/**
 * Isolated development fixture matching API_CONTRACT.md v1.0.0.
 *
 * IMPORTANT: This is NOT live AI analysis. It is clearly labelled in the UI
 * and exists solely so the frontend workflow can be demonstrated and tested
 * while POST /api/analyze is implemented in Milestone 4.
 */
function locateQuote(text: string, quote: string): {
  quote: string;
  startIndex: number | null;
  endIndex: number | null;
  verificationStatus: "verified" | "unverified";
} {
  const index = text.indexOf(quote);
  if (index === -1) {
    return {
      quote,
      startIndex: null,
      endIndex: null,
      verificationStatus: "unverified",
    };
  }
  return {
    quote,
    startIndex: index,
    endIndex: index + quote.length,
    verificationStatus: "verified",
  };
}

export function getDemoAnalysisFixture(requestText: string): AnalysisResult {
  const text = requestText.trim();

  const evWebsite = locateQuote(text, "5-page website");
  const evThreePages = locateQuote(text, "strictly 3 pages");
  const evModern = locateQuote(text, "modern");
  const evQuickly = locateQuote(text, "quickly");
  const evNoPayments = locateQuote(text, "do not include payments");

  const findings: AnalysisResult["findings"] = [
    {
      id: "finding-deliverable-website",
      field: "deliverables",
      label: "Website Deliverable",
      status: "confirmed",
      value: "Website",
      evidence: evWebsite,
      reason: "The client explicitly requested a website as the core deliverable.",
      provenance: "client_request",
    },
    {
      id: "finding-exclusions-payments",
      field: "exclusions",
      label: "Payments Excluded",
      status: "confirmed",
      value: "Do not include payments",
      evidence: evNoPayments,
      reason: "The client explicitly excluded payment functionality from scope.",
      provenance: "client_request",
    },
    {
      id: "finding-pages-conflict",
      field: "pages",
      label: "Page Count",
      status: "unclear",
      value: "Conflicting: 5 pages vs. strictly 3 pages",
      evidence: evWebsite,
      reason:
        "The request asks for a 5-page website and also states to keep it strictly 3 pages.",
      provenance: "system_check",
    },
    {
      id: "finding-design-modern",
      field: "design",
      label: "Design Direction",
      status: "unclear",
      value: "modern (subjective term)",
      evidence: evModern,
      reason:
        "\"modern\" is subjective and lacks concrete visual references, colors, or brand guidelines.",
      provenance: "client_request",
    },
    {
      id: "finding-deadline-quickly",
      field: "deadlines",
      label: "Timeline & Deadline",
      status: "unclear",
      value: "quickly (no exact date)",
      evidence: evQuickly,
      reason:
        "\"quickly\" does not specify a target launch date, milestone schedule, or turnaround window.",
      provenance: "client_request",
    },
    {
      id: "finding-missing-content",
      field: "content",
      label: "Content Ownership",
      status: "missing",
      value: null,
      evidence: {
        quote: null,
        startIndex: null,
        endIndex: null,
        verificationStatus: "not_applicable",
      },
      reason:
        "It is not specified whether the client provides copy, images, and branding or if content creation is in scope.",
      provenance: "system_check",
    },
    {
      id: "finding-missing-hosting",
      field: "responsibilities",
      label: "Hosting & Deployment",
      status: "missing",
      value: null,
      evidence: {
        quote: null,
        startIndex: null,
        endIndex: null,
        verificationStatus: "not_applicable",
      },
      reason:
        "Ownership of domain setup, hosting environment, and deployment handoff is missing.",
      provenance: "system_check",
    },
    {
      id: "finding-missing-budget",
      field: "budget",
      label: "Budget Range",
      status: "missing",
      value: null,
      evidence: {
        quote: null,
        startIndex: null,
        endIndex: null,
        verificationStatus: "not_applicable",
      },
      reason:
        "No budget or pricing constraint is stated to guide scope decisions.",
      provenance: "system_check",
    },
  ];

  const allEvidence = [
    evWebsite,
    evThreePages,
    evModern,
    evQuickly,
    evNoPayments,
  ];
  const verifiedEvidenceCount = allEvidence.filter(
    (e) => e.verificationStatus === "verified"
  ).length;
  const unverifiedEvidenceCount = allEvidence.filter(
    (e) => e.verificationStatus === "unverified"
  ).length;

  return {
    ok: true,
    originalRequest: text,
    findings,
    contradictions: [
      {
        id: "contradiction-page-count",
        field: "pages",
        title: "Conflicting Page Count",
        description:
          "The request asks for a \"5-page website\" in the first sentence and \"strictly 3 pages\" in the second sentence. Development scope cannot be estimated until one count is confirmed.",
        severity: "high",
        evidenceA: evWebsite,
        evidenceB: evThreePages,
        relatedFindingIds: ["finding-pages-conflict"],
        detectionSource: "both",
        suggestedQuestion: "Should the final website contain 3 pages or 5 pages?",
      },
    ],
    missingDecisions: [
      {
        id: "missing-content-ownership",
        field: "content",
        label: "Content Ownership",
        reason:
          "Determines whether the client supplies text and images or the developer must create them—directly impacting timeline and effort.",
        priority: "medium",
        relatedFindingId: "finding-missing-content",
      },
      {
        id: "missing-hosting",
        field: "responsibilities",
        label: "Hosting & Deployment",
        reason:
          "Clarifies who owns domain configuration, hosting fees, and production deployment.",
        priority: "medium",
        relatedFindingId: "finding-missing-hosting",
      },
      {
        id: "missing-budget",
        field: "budget",
        label: "Budget Range",
        reason:
          "Helps align feature complexity and timeline expectations before starting work.",
        priority: "low",
        relatedFindingId: "finding-missing-budget",
      },
    ],
    questions: [
      {
        id: "q-page-count",
        relatedFindingId: "finding-pages-conflict",
        relatedContradictionId: "contradiction-page-count",
        priority: "high",
        question: "Should the final website contain 3 pages or 5 pages?",
        reason:
          "The request specifies both 5 pages and strictly 3 pages, which blocks scope estimation.",
      },
      {
        id: "q-deadline",
        relatedFindingId: "finding-deadline-quickly",
        relatedContradictionId: null,
        priority: "medium",
        question:
          "What exact launch date or timeframe does \"quickly\" refer to?",
        reason: "A concrete date is required to plan milestones and delivery.",
      },
      {
        id: "q-design",
        relatedFindingId: "finding-design-modern",
        relatedContradictionId: null,
        priority: "medium",
        question:
          "Do you have 2–3 reference websites or brand guidelines showing the \"modern\" style you want?",
        reason:
          "\"modern\" is subjective and can lead to avoidable design revisions without examples.",
      },
      {
        id: "q-content-ownership",
        relatedFindingId: "finding-missing-content",
        relatedContradictionId: null,
        priority: "medium",
        question:
          "Will you provide all page copy and images, or should content creation be included in scope?",
        reason: "Content ownership directly impacts timeline and cost.",
      },
      {
        id: "q-hosting",
        relatedFindingId: "finding-missing-hosting",
        relatedContradictionId: null,
        priority: "low",
        question:
          "Should hosting setup and deployment be included, or will your team manage deployment?",
        reason: "Prevents handoff ambiguity at launch.",
      },
      {
        id: "q-budget",
        relatedFindingId: "finding-missing-budget",
        relatedContradictionId: null,
        priority: "low",
        question: "What target budget range do you have allocated for this build?",
        reason: "Aligns scope trade-offs and delivery expectations.",
      },
    ],
    meta: {
      analyzedAt: new Date().toISOString(),
      requestLength: text.length,
      counts: {
        confirmed: 2,
        unclear: 3,
        missing: 3,
        contradictions: 1,
        missingDecisions: 3,
        questions: 6,
        highPriorityQuestions: 1,
      },
      verificationSummary: {
        verifiedEvidenceCount,
        fuzzyVerifiedEvidenceCount: 0,
        unverifiedEvidenceCount,
      },
    },
  };
}
