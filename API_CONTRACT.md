# BriefReady — API Contract

> **Document Role:** Shared technical agreement between Backend/AI (**Tanishka Gawale**) and Frontend/UI (**Tanishka Bellale**).
> **Contract Version:** `1.0.0`
> **Status:** Foundation Draft — Pending Team Approval
> **Base Path:** Same-origin Next.js App Router API (`/api/*`)

---

## 1. Architecture Overview

```text
Frontend (React / Next.js)
   │  POST /api/analyze (JSON)
   ▼
Next.js Route Handler (src/app/api/analyze/route.ts)
   │  Zod Request Validation → Prompt Builder → LLM Call → Zod Output Validation
   │  → Evidence Verification → Deterministic Contradiction Rules
   │  → Missing Decisions → Prioritized Questions
   ▼
Structured JSON Response (AnalyzeResponse)
   │
   ▼
Frontend Client State (Immutable analysis + Clarifications + Editable Brief + Copy)
```

### Persistence Policy (MVP)
- **No database is used.**
- `POST /api/analyze` is stateless and returns the complete initial analysis payload.
- Clarifications (`Clarification[]`) and edited project briefs (`ProjectBrief`) are managed exclusively in **frontend application state** for the active session unless the team formally approves an architectural change.

---

## 2. Endpoint Definitions

### `POST /api/analyze`

Analyzes a raw client project request and returns structured findings, verified evidence, contradictions, missing decisions, and prioritized clarification questions.

- **Method:** `POST`
- **Path:** `/api/analyze`
- **Content-Type:** `application/json`
- **Authentication:** None (out of scope for MVP)
- **Timeout Target:** 25 seconds server-side (LLM call timeout + bounded retry)

*(Optional future health check endpoint is not required for MVP and is intentionally omitted to keep the contract minimal.)*

---

## 3. Request Structure

```ts
export interface AnalyzeRequest {
  requestText: string;
}
```

### Example Request

```json
{
  "requestText": "Build a modern 5-page website quickly. Keep it strictly 3 pages and do not include payments."
}
```

### Input Validation Rules

| Field | Rule | Error Code |
| - | - | - |
| Body | Must be valid JSON object | `INVALID_JSON` |
| `requestText` | Must be a string | `VALIDATION_ERROR` |
| `requestText.trim().length` | Minimum `10` characters (non-empty meaningful request) | `VALIDATION_ERROR` |
| `requestText.length` | Maximum `10000` characters | `VALIDATION_ERROR` |

> Constants should be shared via `src/lib/constants/` (`MIN_REQUEST_LENGTH = 10`, `MAX_REQUEST_LENGTH = 10000`).

---

## 4. Enums & Literal Types

```ts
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

export type FindingStatus = "confirmed" | "unclear" | "missing";

export type EvidenceVerificationStatus =
  | "verified"         // Exact substring match in original request
  | "fuzzy_verified"   // Normalized whitespace/case match in original request
  | "unverified"       // Model quote could not be verified (do NOT show as verified)
  | "not_applicable";  // No quote expected (e.g., missing finding)

export type PriorityLevel = "high" | "medium" | "low";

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
```

---

## 5. Response & Core Schemas (TypeScript)

### 5.1 Evidence Schema

```ts
export interface EvidenceItem {
  quote: string | null;
  startIndex: number | null;
  endIndex: number | null;
  verificationStatus: EvidenceVerificationStatus;
}
```

Rules:
- When `verificationStatus === "verified"`, `startIndex` and `endIndex` point to the exact substring in `originalRequest`.
- When `verificationStatus === "unverified"`, the backend **must not** claim the quote is verified; any affected `confirmed` finding must be downgraded to `unclear` or flagged.
- For `missing` findings, `quote`, `startIndex`, and `endIndex` are `null`, and `verificationStatus` is `"not_applicable"`.

### 5.2 Finding Schema

```ts
export interface Finding {
  id: string;
  field: RequirementCategory;
  label: string;
  status: FindingStatus;
  value: string | null;
  evidence: EvidenceItem;
  reason: string;
  provenance: FindingProvenance;
}
```

### 5.3 Contradiction Schema

```ts
export interface Contradiction {
  id: string;
  field: RequirementCategory;
  title: string;
  description: string;
  severity: PriorityLevel;
  evidenceA: EvidenceItem;
  evidenceB: EvidenceItem;
  relatedFindingIds: string[];
  detectionSource: DetectionSource;
  suggestedQuestion: string;
}
```

### 5.4 Missing Decision Schema

```ts
export interface MissingDecision {
  id: string;
  field: RequirementCategory;
  label: string;
  reason: string;
  priority: PriorityLevel;
  relatedFindingId: string;
}
```

### 5.5 Question Schema

```ts
export interface Question {
  id: string;
  relatedFindingId: string;
  relatedContradictionId: string | null;
  priority: PriorityLevel;
  question: string;
  reason: string;
}
```

### 5.6 Analysis Summary Metadata

```ts
export interface AnalysisMeta {
  analyzedAt: string; // ISO-8601 timestamp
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
```

### 5.7 Successful `POST /api/analyze` Response

```ts
export interface AnalyzeResponse {
  ok: true;
  originalRequest: string;
  findings: Finding[];
  contradictions: Contradiction[];
  missingDecisions: MissingDecision[];
  questions: Question[];
  meta: AnalysisMeta;
}
```

---

## 6. Frontend State Schemas (Clarification & Final Brief)

These structures are **not** persisted to a backend database in the MVP. They are defined here so both developers share one exact shape.

### 6.1 Clarification Schema (Feature 8)

```ts
export interface Clarification {
  relatedFindingId: string;
  originalStatus: FindingStatus; // Snapshot from Finding.status — NEVER mutated
  clientAnswer: string;
  resolutionStatus: ResolutionStatus;
  resolvedValue: string | null;  // Required when resolutionStatus === "answered"
  updatedAt: string;             // ISO-8601 timestamp
}
```

Invariant: Updating a `Clarification` **never** overwrites the original `Finding` or its `evidence`.

### 6.2 Final Editable Project Brief Schema (Feature 9)

```ts
export interface BriefFieldValue {
  label: string;
  value: string; // Confirmed/resolved value, or exact string "To be confirmed"
  source: "confirmed" | "clarified" | "unresolved";
  relatedFindingIds: string[];
}

export interface ProjectBrief {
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
```

Assembly Rule:
- Only `confirmed` findings (from `AnalyzeResponse.findings`) and `answered` clarifications (from `Clarification[]` where `resolvedValue` is non-empty) may populate confirmed/clarified brief fields.
- All other fields default to `"To be confirmed"` with `source: "unresolved"`.

---

## 7. Error Response Structure

All non-2xx responses follow one consistent envelope:

```ts
export interface ApiErrorResponse {
  ok: false;
  error: {
    code: ApiErrorCode;
    message: string; // Safe, human-readable message for UI display
    fieldErrors?: Record<string, string>;
    retryable: boolean;
  };
}
```

### HTTP Status Mapping

| HTTP Status | `error.code` | `retryable` | When Used |
| - | - | - | - |
| `400` | `INVALID_JSON` | `false` | Malformed request body |
| `400` | `VALIDATION_ERROR` | `false` | Empty, too short, too long, or wrong-type `requestText` |
| `429` | `RATE_LIMITED` | `true` | Upstream LLM or route rate limit exceeded |
| `502` | `AI_OUTPUT_INVALID` | `true` | LLM response failed JSON parsing or Zod validation after retry |
| `502` | `AI_SERVICE_ERROR` | `true` | Upstream LLM API returned an error |
| `504` | `AI_TIMEOUT` | `true` | Outbound LLM request timed out |
| `500` | `INTERNAL_ERROR` | `false` | Unexpected server error |

---

## 8. Example Payloads

### 8.1 Example Successful Response (`200 OK`)

Using the primary demo request:
`"Build a modern 5-page website quickly. Keep it strictly 3 pages and do not include payments."`

```json
{
  "ok": true,
  "originalRequest": "Build a modern 5-page website quickly. Keep it strictly 3 pages and do not include payments.",
  "findings": [
    {
      "id": "finding-deliverable-website",
      "field": "deliverables",
      "label": "Website Deliverable",
      "status": "confirmed",
      "value": "Website",
      "evidence": {
        "quote": "5-page website",
        "startIndex": 15,
        "endIndex": 29,
        "verificationStatus": "verified"
      },
      "reason": "The client explicitly requested a website.",
      "provenance": "client_request"
    },
    {
      "id": "finding-pages-conflict",
      "field": "pages",
      "label": "Page Count",
      "status": "unclear",
      "value": "Conflicting: 5 pages vs. strictly 3 pages",
      "evidence": {
        "quote": "5-page website",
        "startIndex": 15,
        "endIndex": 29,
        "verificationStatus": "verified"
      },
      "reason": "The request specifies both 5 pages and strictly 3 pages.",
      "provenance": "system_check"
    },
    {
      "id": "finding-design-modern",
      "field": "design",
      "label": "Design Direction",
      "status": "unclear",
      "value": "modern (subjective term)",
      "evidence": {
        "quote": "modern",
        "startIndex": 8,
        "endIndex": 14,
        "verificationStatus": "verified"
      },
      "reason": "\"modern\" is subjective and lacks concrete visual references or style guidance.",
      "provenance": "client_request"
    },
    {
      "id": "finding-deadline-quickly",
      "field": "deadlines",
      "label": "Project Deadline",
      "status": "unclear",
      "value": "quickly (no exact date)",
      "evidence": {
        "quote": "quickly",
        "startIndex": 30,
        "endIndex": 37,
        "verificationStatus": "verified"
      },
      "reason": "\"quickly\" does not specify a calendar date or delivery milestone.",
      "provenance": "client_request"
    },
    {
      "id": "finding-exclusions-payments",
      "field": "exclusions",
      "label": "Payments Excluded",
      "status": "confirmed",
      "value": "Do not include payments",
      "evidence": {
        "quote": "do not include payments",
        "startIndex": 69,
        "endIndex": 92,
        "verificationStatus": "verified"
      },
      "reason": "The client explicitly excluded payment functionality.",
      "provenance": "client_request"
    },
    {
      "id": "finding-missing-content",
      "field": "content",
      "label": "Content Ownership",
      "status": "missing",
      "value": null,
      "evidence": {
        "quote": null,
        "startIndex": null,
        "endIndex": null,
        "verificationStatus": "not_applicable"
      },
      "reason": "The request does not state who will provide page copy, images, and branding assets.",
      "provenance": "system_check"
    },
    {
      "id": "finding-missing-hosting",
      "field": "responsibilities",
      "label": "Hosting & Deployment",
      "status": "missing",
      "value": null,
      "evidence": {
        "quote": null,
        "startIndex": null,
        "endIndex": null,
        "verificationStatus": "not_applicable"
      },
      "reason": "Hosting and deployment ownership are not specified.",
      "provenance": "system_check"
    }
  ],
  "contradictions": [
    {
      "id": "contradiction-page-count",
      "field": "pages",
      "title": "Conflicting Page Count",
      "description": "The request asks for a 5-page website in one sentence and strictly 3 pages in the next.",
      "severity": "high",
      "evidenceA": {
        "quote": "5-page website",
        "startIndex": 15,
        "endIndex": 29,
        "verificationStatus": "verified"
      },
      "evidenceB": {
        "quote": "strictly 3 pages",
        "startIndex": 48,
        "endIndex": 64,
        "verificationStatus": "verified"
      },
      "relatedFindingIds": ["finding-pages-conflict"],
      "detectionSource": "both",
      "suggestedQuestion": "Should the final website contain 3 pages or 5 pages?"
    }
  ],
  "missingDecisions": [
    {
      "id": "missing-content-ownership",
      "field": "content",
      "label": "Content Ownership",
      "reason": "Unclear whether the client will supply text and images or the developer must create them.",
      "priority": "medium",
      "relatedFindingId": "finding-missing-content"
    },
    {
      "id": "missing-hosting",
      "field": "responsibilities",
      "label": "Hosting & Deployment",
      "reason": "Determines who handles domain setup, hosting costs, and deployment.",
      "priority": "medium",
      "relatedFindingId": "finding-missing-hosting"
    }
  ],
  "questions": [
    {
      "id": "q-page-count",
      "relatedFindingId": "finding-pages-conflict",
      "relatedContradictionId": "contradiction-page-count",
      "priority": "high",
      "question": "Should the final website contain 3 pages or 5 pages?",
      "reason": "The original request specifies both 5 pages and strictly 3 pages, which blocks scope estimation."
    },
    {
      "id": "q-deadline",
      "relatedFindingId": "finding-deadline-quickly",
      "relatedContradictionId": null,
      "priority": "medium",
      "question": "What exact launch date or timeframe does \"quickly\" refer to?",
      "reason": "A concrete date is needed to plan milestones and delivery."
    },
    {
      "id": "q-design",
      "relatedFindingId": "finding-design-modern",
      "relatedContradictionId": null,
      "priority": "medium",
      "question": "Do you have 2–3 reference websites or brand guidelines that reflect the \"modern\" style you want?",
      "reason": "\"modern\" is subjective and can lead to design revisions without examples."
    },
    {
      "id": "q-content-ownership",
      "relatedFindingId": "finding-missing-content",
      "relatedContradictionId": null,
      "priority": "medium",
      "question": "Will you provide all page copy and images, or should content creation be included in scope?",
      "reason": "Content ownership directly impacts timeline and pricing."
    },
    {
      "id": "q-hosting",
      "relatedFindingId": "finding-missing-hosting",
      "relatedContradictionId": null,
      "priority": "low",
      "question": "Should hosting setup and deployment be included, or will your team manage deployment?",
      "reason": "Clarifies handoff responsibilities."
    }
  ],
  "meta": {
    "analyzedAt": "2026-12-31T14:15:00.000Z",
    "requestLength": 93,
    "counts": {
      "confirmed": 2,
      "unclear": 3,
      "missing": 2,
      "contradictions": 1,
      "missingDecisions": 2,
      "questions": 5,
      "highPriorityQuestions": 1
    },
    "verificationSummary": {
      "verifiedEvidenceCount": 5,
      "fuzzyVerifiedEvidenceCount": 0,
      "unverifiedEvidenceCount": 0
    }
  }
}
```

### 8.2 Example Validation Error (`400 Bad Request`)

```json
{
  "ok": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please enter a client request of at least 10 characters.",
    "fieldErrors": {
      "requestText": "Must be between 10 and 10000 characters."
    },
    "retryable": false
  }
}
```

### 8.3 Example AI Failure (`502 Bad Gateway`)

```json
{
  "ok": false,
  "error": {
    "code": "AI_OUTPUT_INVALID",
    "message": "We could not verify the structured analysis response. Please try again.",
    "retryable": true
  }
}
```

---

## 9. Frontend Integration Requirements (Tanishka Bellale)

- Call `POST /api/analyze` using same-origin `fetch`.
- Type responses directly against the interfaces above (stored in `src/types/briefready.ts`).
- When developing UI before the live backend is ready, use clearly isolated mock data in `src/lib/mocks/` that conforms **exactly** to `AnalyzeResponse`.
- Display non-color indicators (`icon + label + styling`) for `confirmed`, `unclear`, `missing`, and `verificationStatus`.
- Never display an `unverified` quote as verified client wording.
- Keep `originalRequest` and `findings` immutable in state; store user-recorded answers in a separate `Clarification[]` collection.
- Handle `ok: false` error envelopes cleanly using `error.message` and offer a retry button only when `error.retryable === true`.

---

## 10. Backend Responsibilities (Tanishka Gawale)

- Implement `POST /api/analyze` with strict Zod request validation.
- Keep all LLM API keys strictly server-side via environment variables.
- Wrap `requestText` in explicit untrusted-data delimiters inside prompts to mitigate prompt injection.
- Validate all LLM outputs with Zod before returning.
- Perform server-side Evidence Lens verification for every quote and compute `startIndex`/`endIndex`.
- Run deterministic contradiction checks alongside supporting LLM analysis.
- Never leak raw stack traces, internal prompt text, or API credentials in error responses.
- Compute `meta.counts` and `meta.verificationSummary` on the server.

---

## 11. Contract Versioning & Change Rules

1. Both developers must agree before changing any field name, enum value, endpoint path, or HTTP status behavior in this file.
2. Any breaking change requires:
   - Updating `API_CONTRACT.md` first (incrementing minor/major version as appropriate).
   - Recording the change in `FEATURE_STATUS.md` → **Decision Log / Change History**.
   - Updating `src/types/briefready.ts`, Zod schemas, and mock data together.
3. Neither frontend nor backend may silently invent undocumented fields for production use.
