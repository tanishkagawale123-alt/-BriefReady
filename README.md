# BriefReady

**AI-powered requirement verification and project brief clarification platform.**

> *"Know what your client actually wants before you start building."*

---

## Problem Statement

Freelancers and small development teams routinely receive informal, messy client requests containing vague terminology (*"modern"*, *"quickly"*), contradictory instructions (*"5-page website"* vs. *"strictly 3 pages"*), and missing implementation decisions. Guessing leads to scope creep, rework, and misaligned expectations.

**BriefReady** acts as a verification layer between an unstructured client request and implementation—helping developers clearly distinguish what the client actually decided from what remains uncertain, contradictory, or missing.

## Core Principle

**NEVER TURN AN ASSUMPTION INTO A REQUIREMENT.**

## Technology Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Lucide React
- **Backend:** Next.js Route Handlers (`POST /api/analyze`, server-side TypeScript)
- **Validation:** Zod (strict request and AI output schemas)
- **AI Integration:** Google Gemini API (server-side REST, configurable model)
- **Verification:** Server-side Evidence Lens (exact & fuzzy index matching) + deterministic contradiction detector + explainable scope-risk evaluator
- **Testing:** Vitest (unit & route-handler tests with mocked Gemini)
- **Deployment:** Vercel

## Team & Responsibilities

| Member | Role | Focus |
| - | - | - |
| **Tanishka Gawale** | Team Leader | Backend, AI, API (`POST /api/analyze`), Zod schemas, Evidence Lens verification, contradiction logic, scope-risk evaluation, integration, GitHub & deployment |
| **Tanishka Bellale** | Team Member | Frontend, UI/UX, Request Input, Review Workspace, Clarification Workspace, Editable Brief, Copy/Export, responsiveness & accessibility |

Both members share responsibility for testing, debugging, documentation, and demo readiness.

## Current Status

- **Integrated on `main` (`7ba506b`):** Frontend + Backend + AI pipeline + Evidence Lens + Contradiction & Scope-Risk Detector + Clarification Workspace + Editable Project Brief + Copy/Export.
- **Automated tests:** 5 Vitest test files (26/26 passing, mocked Gemini).
- **Live AI:** Ready for Google Gemini once `GEMINI_API_KEY` is configured in `.env.local` (or Vercel Environment Variables). See [FEATURE_STATUS.md](./FEATURE_STATUS.md) for per-feature status.

## Setup Instructions

```bash
# Install dependencies
npm install

# Create local environment file
cp .env.example .env.local
# Add your GEMINI_API_KEY to .env.local

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Configuration

See [`.env.example`](./.env.example) for required server-side variables:

| Variable | Required | Default | Purpose |
| - | - | - | - |
| `GEMINI_API_KEY` | Yes (for live AI) | — | Server-side Google Gemini API key |
| `GEMINI_MODEL` | No | `gemini-2.0-flash` | Configurable Gemini model name |
| `GEMINI_TIMEOUT_MS` | No | `20000` | Outbound Gemini timeout (ms) |

Never commit `.env.local` or expose secret keys with `NEXT_PUBLIC_`.

## Development & Verification Commands

| Command | Purpose |
| - | - |
| `npm run dev` | Start Next.js development server |
| `npm run typecheck` | Run TypeScript strict type checking |
| `npm run lint` | Run ESLint |
| `npm test` | Run Vitest unit & API route tests (mocked Gemini) |
| `npm run build` | Build production bundle |
| `npm run start` | Run production server |

## Deployment (Vercel)

1. Import the GitHub repository into Vercel (auto-detects Next.js).
2. Add `GEMINI_API_KEY` (and optional `GEMINI_MODEL`, `GEMINI_TIMEOUT_MS`) in Vercel Project Settings → Environment Variables.
3. Production builds disable automatic development-fixture fallback (`useFixtureFallback: process.env.NODE_ENV !== "production"`).

## Known Limitations

- **No database or authentication** by MVP design; clarifications and brief edits live in browser session state.
- **No Playwright E2E suite yet**; automated verification currently covers unit and route-handler tests via Vitest.

## Documentation (Source of Truth)

- [MASTER_BUILD_SPEC.md](./MASTER_BUILD_SPEC.md) — Product scope, exact 10 MVP features, architecture, security & UX rules
- [API_CONTRACT.md](./API_CONTRACT.md) — Frontend/backend contract for `POST /api/analyze` and shared schemas
- [FEATURE_STATUS.md](./FEATURE_STATUS.md) — Feature progress, milestones, ownership, and decision log
