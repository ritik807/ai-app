# PathFinder — AI Career Recommendation System

PathFinder is a full-stack AI-based career recommendation web app. A user
enters what they know (skills) and what they care about (interests) — either
as a comma-separated list or as a free-text sentence — and the app returns
the top 3 best-matching careers with a match score, an explanation of why,
the skills they're missing, and a step-by-step learning roadmap.

> Originally specified as a MERN/MongoDB project, this implementation runs on
> a Replit pnpm monorepo (Express + React + Vite + PostgreSQL). The
> recommendation logic, data shape, and UX are identical — only the runtime
> stack differs.

---

## Features

- **Skill-based matching** — top 3 careers ranked by skill overlap with a
  small interest tiebreaker.
- **Free-text NLP input** — type "I love coding in JavaScript and curious
  about machine learning" and the app extracts skills + interests automatically.
- **Career roadmaps** — every recommendation includes an ordered learning
  roadmap so the result is actionable, not just a label.
- **Login / Sign-up** — sessions persisted in PostgreSQL via OIDC.
- **Personal dashboard** — saves every recommendation run for logged-in users
  with progress bars and the most recent top picks at the top.
- **Modern UI** — built with Tailwind, Radix UI, framer-motion, lucide icons.
- **Loading states + error messages** throughout.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, TypeScript, Tailwind, Radix UI, wouter, framer-motion |
| Backend | Node.js, Express 5, TypeScript |
| Database | PostgreSQL via Drizzle ORM |
| Auth | OIDC (PKCE) with sessions in PostgreSQL |
| API contract | OpenAPI 3.1 → orval-generated TanStack Query hooks + Zod validators |
| Tooling | pnpm monorepo, esbuild, drizzle-kit |

---

## How the AI Logic Works

The recommendation engine lives in
`artifacts/api-server/src/services/recommendationService.ts`. It is
deliberately simple, deterministic, and explainable.

### Step 1 — Normalize input

Every skill and interest from the user (and from the career catalog) is
lowercased and trimmed so matching is case-insensitive.

### Step 2 — Skill overlap scoring

For each career in the catalog:

```text
matched   = career.requiredSkills ∩ user.skills
missing   = career.requiredSkills − user.skills
score     = |matched| / |required|       // a number from 0.0 to 1.0
percent   = round(score * 100)
```

### Step 3 — Interest tiebreaker

We also count how many of the career's `relatedInterests` the user listed
(`interestBoost`). This is **only** a tiebreaker — it never overrides a
better skill match.

### Step 4 — Rank and slice

```text
sort by:  score DESC, interestBoost DESC, |matched| DESC, name ASC
return:   top 3
```

### Step 5 — Explain

Each result returns a short human-readable reason — `"Matched 4 out of 6
skills"` — plus the lists of `matchedSkills` and `missingSkills` so the UI
can show "Skills you have" vs. "Skills to learn".

### NLP extraction (free-text mode)

`artifacts/api-server/src/services/extractSkillsService.ts` provides a
lightweight, dependency-free NLP path:

1. Build a vocabulary of every skill + interest in the career catalog.
2. Apply a synonym map (`js → javascript`, `ml → machine learning`, …).
3. Whole-word search the user's text for each vocab term.
4. Return the deduped skills/interests that hit.

The route contract is identical to the rest of the API, so this could be
swapped for an OpenAI / LLM-powered extractor without touching the
frontend.

---

## Project Structure

```
artifacts/
  api-server/       # Express API
    src/
      data/         # Career seed catalog (with roadmaps)
      services/     # recommendationService, extractSkillsService
      routes/       # careers, extract, history, auth, health
      middlewares/  # authMiddleware
      lib/          # OIDC + session helpers
  career-app/       # React + Vite frontend
    src/
      pages/        # home, dashboard, not-found
      components/   # site-header, ui/* (shadcn-style)
lib/
  api-spec/         # openapi.yaml — single source of truth for the API
  api-client-react/ # generated TanStack Query hooks (do not edit)
  api-zod/          # generated Zod request/response schemas (do not edit)
  db/               # Drizzle schemas (auth, recommendations)
  replit-auth-web/  # browser useAuth() hook
```

---

## Running Locally

The repo is wired up to run automatically on Replit. From a fresh clone:

```bash
pnpm install
pnpm --filter @workspace/api-spec run codegen
pnpm --filter @workspace/db run push
# Start each artifact in its own terminal
pnpm --filter @workspace/api-server run dev
pnpm --filter @workspace/career-app run dev
```

The frontend is served at `/` and proxies API calls to the backend at `/api`.

---

## Future Scope

- Replace the keyword-based NLP extractor with an LLM (OpenAI, Anthropic) for
  richer free-text understanding (e.g. "I'm into the science behind AI" →
  `research`, `ai`, `machine learning`).
- Add more careers and finer-grained skill weights (some skills should count
  more than others).
- Add a "compare two careers" view.
- Integrate course/certification recommendations alongside the roadmap.
- Add admin tooling to edit the career catalog without redeploying.
- Mobile companion app (Expo) sharing the same API + auth.

---

## Presentation / Viva Notes

A short pitch you can use during a demo:

> "PathFinder is an AI career recommendation system that takes a user's
> skills and interests — either as a list or in free text — and returns the
> top 3 careers ranked by skill-overlap score. It explains *why* each
> career matches, lists exactly which skills the user is missing, and gives
> a step-by-step roadmap for getting there. Authenticated users get a
> personal dashboard that tracks their history of recommendations over time."

Why each design choice:

- **Skill-overlap scoring** is explainable and defensible — every percentage
  the UI shows can be derived by hand from the career's `requiredSkills`.
- **Interest as tiebreaker** keeps the headline metric (skill match) from
  being polluted by softer signals.
- **Vocabulary-based NLP** keeps the demo fully offline and deterministic
  while still showing the "free text → structured input" flow.
- **OIDC sessions in Postgres** mirrors industry-standard auth (no custom
  password handling, no homemade JWTs).
- **OpenAPI-first** means the frontend and backend can never drift — every
  API call uses generated types and Zod-validated bodies.
