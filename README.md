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

- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS, Lucide React
- **Backend:** Next.js Route Handlers (server-side TypeScript)
- **Validation:** Zod
- **AI Integration:** Server-side LLM API *(planned for Milestone 4 — not yet connected)*
- **Testing:** Vitest, React Testing Library, Playwright *(to be configured in Milestone 7)*
- **Deployment:** Vercel

## Team & Responsibilities

| Member | Role | Focus |
| - | - | - |
| **Tanishka Gawale** | Team Leader | Backend, AI, API (`POST /api/analyze`), Zod schemas, Evidence Lens verification, contradiction logic, integration, GitHub & deployment |
| **Tanishka Bellale** | Team Member | Frontend, UI/UX, Request Input, Review Workspace, Clarification Workspace, Editable Brief, Copy/Export, responsiveness & accessibility |

Both members share responsibility for testing, debugging, documentation, and demo readiness.

## Current Status

- **Milestone 1 — Foundation & Architecture:** ✅ Complete (approved specs)
- **Milestone 2 — Base Application Foundation:** 🔄 In Progress (Next.js scaffold, types, config, base shell)
- **Features 1–10:** Not started yet (see [FEATURE_STATUS.md](./FEATURE_STATUS.md))

## Setup Instructions

```bash
# Install dependencies
npm install

# Create local environment file (for future Milestone 4 AI integration)
cp .env.example .env.local

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Configuration

See [`.env.example`](./.env.example) for required server-side placeholders (`LLM_PROVIDER`, `LLM_API_KEY`, `LLM_MODEL`, `LLM_TIMEOUT_MS`). Never commit `.env.local` or expose secrets with `NEXT_PUBLIC_`.

## Development Commands

| Command | Purpose |
| - | - |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle |
| `npm run start` | Run production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript strict type checking |

## Documentation (Source of Truth)

- [MASTER_BUILD_SPEC.md](./MASTER_BUILD_SPEC.md) — Product scope, exact 10 MVP features, architecture, security & UX rules
- [API_CONTRACT.md](./API_CONTRACT.md) — Frontend/backend contract for `POST /api/analyze` and shared schemas
- [FEATURE_STATUS.md](./FEATURE_STATUS.md) — Feature progress, milestones, ownership, and decision log
