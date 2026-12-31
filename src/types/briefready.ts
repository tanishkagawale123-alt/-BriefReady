/**
 * BriefReady — Shared TypeScript Types
 *
 * Strictly aligned with API_CONTRACT.md (v1.0.0).
 * Do not modify field names or enum values without updating API_CONTRACT.md
 * and recording the change in FEATURE_STATUS.md.
 */

export type RequirementCategory =
  | "deliverables"
  | "features"
  | "pages"
  | "design"
  | "deadlines"
  | "budget"
  | "integrations"
  | "content"
  | "responsibilities"
  | "exclusions"
  | "constraints";

export type RequirementStatus = "confirmed" | "unclear" | "missing";

export type EvidenceVerificationStatus =
  | "verified"
  | "fuzzy_verified"
  | "unverified"
  | "not_applicable";

export type QuestionPriority = "high" | "medium" | "low";

export type DetectionSource = "deterministic" | "llm" | "both";

export type FindingProvenance = "client_request" | "system_check";

export type ResolutionStatus = "pending" | "answered" | "deferred";

export type ApiErrorCode =
  | "INVALID_JSON"
  | "VALIDATION_ERROR"
  | "RATE_LIMITED"
  | "AI_TIMEOUT"
  | "AI_SERVICE_ERROR"
  | "AI_OUTPUT_INVALID"
  | "INTERNAL_ERROR";

export interface AnalyzeRequest {
  requestText: string;
}

export interface Evidence {
  quote: string | null;
  startIndex: number | null;
  endIndex: number | null;
  verificationStatus: EvidenceVerificationStatus;
}

export interface Finding {
  id: string;
  field: RequirementCategory;
  label: string;
  status: RequirementStatus;
  value: string | null;
  evidence: Evidence;
  reason: string;
  provenance: FindingProvenance;
}

export interface Contradiction {
  id: string;
  field: RequirementCategory;
  title: string;
  description: string;
  severity: QuestionPriority;
  evidenceA: Evidence;
  evidenceB: Evidence;
  relatedFindingIds: string[];
  detectionSource: DetectionSource;
  suggestedQuestion: string;
}

export interface MissingDecision {
  id: string;
  field: RequirementCategory;
  label: string;
  reason: string;
  priority: QuestionPriority;
  relatedFindingId: string;
}

export interface Question {
  id: string;
  relatedFindingId: string;
  relatedContradictionId: string | null;
  priority: QuestionPriority;
  question: string;
  reason: string;
}

export interface AnalysisMeta {
  analyzedAt: string;
  requestLength: number;
  counts: {
    confirmed: number;
    unclear: number;
    missing: number;
    contradictions: number;
    missingDecisions: number;
    questions: number;
    highPriorityQuestions: number;
  };
  verificationSummary: {
    verifiedEvidenceCount: number;
    fuzzyVerifiedEvidenceCount: number;
    unverifiedEvidenceCount: number;
  };
}

export interface AnalysisResult {
  ok: true;
  originalRequest: string;
  findings: Finding[];
  contradictions: Contradiction[];
  missingDecisions: MissingDecision[];
  questions: Question[];
  meta: AnalysisMeta;
}

export interface Clarification {
  relatedFindingId: string;
  originalStatus: RequirementStatus;
  clientAnswer: string;
  resolutionStatus: ResolutionStatus;
  resolvedValue: string | null;
  updatedAt: string;
}

export interface BriefFieldValue {
  label: string;
  value: string;
  source: "confirmed" | "clarified" | "unresolved";
  relatedFindingIds: string[];
}

export interface FinalProjectBrief {
  projectTitle: string;
  deliverables: BriefFieldValue;
  features: BriefFieldValue;
  pages: BriefFieldValue;
  design: BriefFieldValue;
  deadlines: BriefFieldValue;
  budget: BriefFieldValue;
  integrations: BriefFieldValue;
  content: BriefFieldValue;
  responsibilities: BriefFieldValue;
  exclusions: BriefFieldValue;
  constraints: BriefFieldValue;
  unresolvedItems: Array<{
    relatedFindingId: string;
    label: string;
    reason: string;
  }>;
  isEdited: boolean;
}

export interface ApiError {
  ok: false;
  error: {
    code: ApiErrorCode;
    message: string;
    fieldErrors?: Record<string, string>;
    retryable: boolean;
  };
}

export type AnalyzeApiResponse = AnalysisResult | ApiError;
