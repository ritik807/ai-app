# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Artifacts

- **career-app** (`/`) — "PathFinder" AI Career Recommendation web app (React + Vite). Pages:
  - `/` — Home with Manual + free-text NLP input modes, top-3 recommendations, and roadmaps.
  - `/dashboard` — saved recommendation history (auth-gated).
- **api-server** (`/api`) — Express server. Endpoints:
  - `GET /api/healthz`
  - `GET /api/careers` — full career catalog (with roadmaps), in-memory seed data.
  - `POST /api/recommend` — body `{ skills: string[], interests: string[], rawInput?: string }`.
    Persists to history when authenticated.
  - `POST /api/extract-skills` — NLP: free text → recognized skills/interests.
  - `GET /api/history` — current user's saved recommendation history (401 if not logged in).
  - Auth: `GET /api/auth/user`, `POST /api/auth/signup`, `POST /api/auth/login`,
    `POST /api/auth/logout`.
- **mockup-sandbox** — UI prototyping sandbox (not part of the product).

## AI Recommendation Logic

Lives in `artifacts/api-server/src/services/recommendationService.ts`. Skill-overlap
scoring: `score = matchedSkills / totalRequiredSkills`. Interest overlap is used as a
tiebreaker only. Returns the top 3 careers with `scorePercent`, `matchedSkills`,
`missingSkills`, `explanation`, and the career's `roadmap` (ordered learning steps).

## NLP Extraction

`artifacts/api-server/src/services/extractSkillsService.ts` — vocabulary built from the
career catalog (skills + interests) plus a synonym map (`js → javascript`,
`ml → machine learning`, etc.). Whole-word matching against the user's text. Deterministic
and dependency-free; the contract is identical to what an LLM swap would need.

## Auth

Email + password. Passwords hashed with `bcryptjs` (cost 10). Sessions are stored
server-side in the PostgreSQL `sessions` table and identified by an httpOnly
`sid` cookie (7-day TTL). Email is stored / compared lowercased + trimmed.
Generic `Invalid email or password` is returned for both unknown email and bad
password to avoid user enumeration. Signup auto-creates a session.

- Server: `artifacts/api-server/src/{lib/auth.ts, middlewares/authMiddleware.ts, routes/auth.ts}`.
- Pages: `artifacts/career-app/src/pages/{signup,login}.tsx`, registered in `App.tsx` at `/signup` and `/login`.
- Web hook: `lib/replit-auth-web` exports `useAuth()` returning
  `{ user, isLoading, isAuthenticated, signupWithCredentials, loginWithCredentials, signup (→ /signup), login (→ /login), logout }`.
- Schema: `users.passwordHash` (text) added in `lib/db/src/schema/auth.ts`.

## Database (Drizzle)

- `users` + `sessions` (auth)
- `recommendations` — `{ id, userId FK, skills, interests, rawInput, results, createdAt }`
