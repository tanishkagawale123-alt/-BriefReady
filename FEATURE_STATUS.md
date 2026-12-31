# BriefReady — Feature Status & Development Tracker

> **Document Role:** Live tracking board for the exact 10 MVP features, milestones, dependencies, blockers, and team decisions.
> **Status:** Foundation Phase Complete — Pending Team Approval Before Milestone 2
> **Last Updated:** 2026-12-31

### Status Legend

- `⬜ Not Started`
- `🔄 In Progress`
- `🧪 Testing`
- `✅ Complete`
- `🔗 Integrated`

---

## 1. Exact 10 MVP Features

| # | Feature | Description | Primary Owner | Implementation | Testing | Integration | Notes |
| - | - | - | - | - | - | - | - |
| 1 | Project Request Input | Paste raw client request, load example, validate empty/length, Analyze CTA | **Tanishka Bellale** | ✅ Complete | ⬜ Not Started | ⬜ Not Started | Connected to typed API client w/ dev fixture fallback |
| 2 | AI Requirement Analysis | Server-side `POST /api/analyze` structured extraction via LLM + Zod | **Tanishka Gawale** | ⬜ Not Started | ⬜ Not Started | ⬜ Not Started | Pending Milestone 4 |
| 3 | Requirement Classification | Classify findings as `confirmed`, `unclear`, or `missing` (non-color cues) | **Tanishka Gawale** | 🔄 In Progress | ⬜ Not Started | ⬜ Not Started | Frontend UI complete (fixture); backend pending |
| 4 | Evidence Lens | Backend-verified verbatim quotes linked to original request wording | **Tanishka Gawale** | 🔄 In Progress | ⬜ Not Started | ⬜ Not Started | Frontend highlight UI complete; server verification pending |
| 5 | Contradiction / Scope-Risk Detection | Deterministic rules + supporting LLM reasoning for conflicts | **Tanishka Gawale** | 🔄 In Progress | ⬜ Not Started | ⬜ Not Started | Frontend review UI complete; server rules pending |
| 6 | Missing Decisions | Concise, high-impact missing implementation decisions | **Tanishka Gawale** | 🔄 In Progress | ⬜ Not Started | ⬜ Not Started | Frontend display complete; server logic pending |
| 7 | Prioritized Client Questions | Specific, actionable `HIGH` / `MEDIUM` / `LOW` questions | **Tanishka Gawale** | 🔄 In Progress | ⬜ Not Started | ⬜ Not Started | Frontend list + copy complete; server generation pending |
| 8 | Clarification Workspace | Record client answers non-destructively alongside original findings | **Tanishka Bellale** | ✅ Complete | ⬜ Not Started | ⬜ Not Started | Preserves original status & evidence |
| 9 | Editable Project Brief | Generate editable brief strictly from confirmed + resolved values | **Tanishka Bellale** | ✅ Complete | ⬜ Not Started | ⬜ Not Started | Unresolved items = `To be confirmed` |
| 10 | Copy / Export | Simple clipboard copy for prioritized questions and final brief | **Tanishka Bellale** | ✅ Complete | ⬜ Not Started | ⬜ Not Started | Copy + `.txt` download implemented |

*All 10 features are strictly `⬜ Not Started` because the repository currently contains no application code—only foundation documentation.*

---

## 2. Team Responsibilities

| Team Member | Role | Core Focus |
| - | - | - |
| **Tanishka Gawale** | Team Leader | AI, Backend, API Routes (`POST /api/analyze`), Zod Schemas, Evidence Verification, Contradiction Logic, Missing Decisions, Question Prioritization, Integration Coordination, GitHub & Deployment |
| **Tanishka Bellale** | Team Member | Frontend, UI/UX, Request Input, Review Workspace, Clarification Workspace, Editable Brief, Copy/Export, Responsive Layout, Accessibility |
| **Both** | Shared | Testing (Vitest + Playwright), Debugging, Integration Verification, Documentation, Demo Preparation |

---

## 3. Development Milestones

| Milestone | Scope | Status | Notes |
| - | - | - | - |
| **Milestone 1 — Foundation and Architecture** | Repository inspection, `MASTER_BUILD_SPEC.md`, `API_CONTRACT.md`, `FEATURE_STATUS.md` | 🔄 In Progress | Docs drafted; awaiting approval from both team members |
| **Milestone 2 — Base Application** | Next.js App Router, TypeScript, Tailwind CSS, folder structure, `.env.example` | ⬜ Not Started | Starts only after Milestone 1 approval |
| **Milestone 3 — Frontend Foundation** | Shared layout (Sidebar, Header, AppShell), reusable UI, input screen, review workspace shell | ⬜ Not Started | Uses contract-compliant mocks while API is built |
| **Milestone 4 — Backend and AI** | `POST /api/analyze`, LLM integration, structured output, Zod validation, Evidence Lens verification | ⬜ Not Started | Provider & model choice required first |
| **Milestone 5 — Requirement Intelligence** | Deterministic contradiction checks, scope-risk detection, missing decisions, question prioritization | ⬜ Not Started | Target primary demo scenario first |
| **Milestone 6 — Clarification and Brief** | Non-destructive Clarification Workspace, resolved requirements, editable brief, copy/export | ⬜ Not Started | Strictly frontend state for MVP |
| **Milestone 7 — Integration and Testing** | Live frontend/backend integration, Vitest unit tests, API tests, Playwright E2E, error states | ⬜ Not Started | Full edge-case matrix from `MASTER_BUILD_SPEC.md` |
| **Milestone 8 — Final Hackathon Preparation** | UI polish, demo rehearsal, Vercel deployment, final verification | ⬜ Not Started | Use primary demo scenario end-to-end |

---

## 4. Key Dependencies

1. **Milestone 1 → Milestone 2:** Both team members approve the three root specification documents.
2. **Milestone 2 → Milestones 3 & 4:** Next.js + TypeScript + Tailwind base scaffold and `src/types/briefready.ts` created.
3. **LLM Provider Selection → Milestone 4:** Team confirms which LLM API provider and model will power `POST /api/analyze`.
4. **API Contract Stability → Parallel Development:** Bellale builds Features 1, 8, 9, 10 using contract-compliant mocks while Gawale builds Features 2–7.
5. **Features 2–7 → Milestone 7 Integration:** Replace frontend mocks with live `POST /api/analyze` calls.

---

## 5. Integration & Testing Checkpoints

### Integration Checkpoints
- [ ] **IC-1:** Shared TypeScript types (`src/types/briefready.ts`) and Zod schemas match `API_CONTRACT.md` v1.0.0.
- [ ] **IC-2:** Frontend mock payload renders all review states (confirmed, unclear, missing, contradiction, verified/unverified evidence, questions).
- [ ] **IC-3:** Live `POST /api/analyze` returns valid `AnalyzeResponse` on the primary demo request.
- [ ] **IC-4:** Error envelopes (`400`, `502`, `504`) render gracefully in the UI with appropriate retry behavior.
- [ ] **IC-5:** Clarification updates propagate to the Editable Project Brief without altering original findings.

### Testing Checkpoints
- [ ] **TC-1:** Vitest suite covers Zod validation, Evidence Lens verification, deterministic contradictions, missing decisions, question priority sorting, and brief generation.
- [ ] **TC-2:** Edge cases verified (empty input, over-length input, page-count conflict, multiple deadlines, vague language, missing info, malformed AI output, fabricated evidence, API timeout, prompt injection).
- [ ] **TC-3:** Playwright E2E verifies full user journey from pasting request → analyzing → clarifying → editing brief → copying output.
- [ ] **TC-4:** `npm run build`, TypeScript check, and responsive viewport review pass cleanly.

---

## 6. Current Blockers & Open Approvals

| Item | Impact | Owner | Status |
| - | - | - | - |
| Approval of `MASTER_BUILD_SPEC.md`, `API_CONTRACT.md`, and `FEATURE_STATUS.md` | Gates Milestone 2 start | Gawale & Bellale | Pending |
| Selection of LLM API provider & model (e.g., Gemini, OpenAI, Anthropic) | Required for Milestone 4 (`POST /api/analyze`) and `.env.example` key name | Gawale & Bellale | Pending |
| Confirmation of base Next.js package versions during Milestone 2 scaffold | Gates Milestone 2 setup | Gawale | Pending |

---

## 7. Decision Log

| Date | Decision | Rationale | Approved By |
| - | - | - | - |
| 2026-12-31 | MVP locked to **exactly 10 features** | Keeps hackathon scope focused, reliable, and demo-ready | Pending sign-off |
| 2026-12-31 | **No database / no authentication** in MVP | Avoids unnecessary infrastructure; clarifications and briefs live in client state | Pending sign-off |
| 2026-12-31 | Docs placed at **repository root** (`MASTER_BUILD_SPEC.md`, `API_CONTRACT.md`, `FEATURE_STATUS.md`) | Single discoverable source of truth per master prompt | Pending sign-off |
| 2026-12-31 | **Single analysis endpoint:** `POST /api/analyze` | Simple, stateless, contract-driven boundary between backend and frontend | Pending sign-off |
| 2026-12-31 | **Deterministic contradiction checks + server-side Evidence Lens verification** | Guarantees trustworthy, auditable output over raw LLM assertions | Pending sign-off |

---

## 8. Change History

| Date | Version | Summary | Author |
| - | - | - | - |
| 2026-12-31 | 1.0.0 | Initial foundation documentation created (`MASTER_BUILD_SPEC.md`, `API_CONTRACT.md`, `FEATURE_STATUS.md`). No application code created. | Foundation Setup |
