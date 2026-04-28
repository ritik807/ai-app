# Running PathFinder in VS Code

A complete step-by-step guide to set up and run the AI Career Recommendation
System (PathFinder) on your own machine using **VS Code**.

---

## 1. Prerequisites

Install these once on your computer:

| Tool | Version | Download |
|---|---|---|
| **Node.js** | 20 or newer (24 recommended) | https://nodejs.org |
| **pnpm** | 9+ | `npm install -g pnpm` |
| **PostgreSQL** | 14+ (any cloud Postgres also works — Neon, Supabase, Render) | https://www.postgresql.org/download |
| **VS Code** | latest | https://code.visualstudio.com |
| **Git** *(optional)* | — | https://git-scm.com |

Recommended VS Code extensions:
- **ESLint**
- **Prettier**
- **Tailwind CSS IntelliSense**
- **Drizzle ORM** (optional, for schema highlighting)

---

## 2. Get the Code into VS Code

1. **Unzip** the downloaded project folder somewhere convenient
   (e.g. `Desktop/pathfinder`).
2. Open **VS Code**.
3. **File → Open Folder…** → choose the `pathfinder` folder you just unzipped.
4. When VS Code asks "Do you trust the authors of the files in this folder?",
   click **Yes**.

---

## 3. Install Dependencies

Open the integrated terminal in VS Code: **View → Terminal** (or `` Ctrl+` ``),
then run:

```bash
pnpm install
```

This installs all dependencies for every package in the monorepo (frontend,
backend, shared libraries). It will take 1–2 minutes the first time.

---

## 4. Set Up the Database

### Option A — Local PostgreSQL

After installing PostgreSQL, create a database:

```bash
psql -U postgres
CREATE DATABASE pathfinder;
\q
```

Your connection string will look like:
`postgresql://postgres:YOUR_PASSWORD@localhost:5432/pathfinder`

### Option B — Free cloud Postgres

Sign up for [Neon](https://neon.tech) (free tier). Create a project; it gives
you a `postgresql://...` connection string instantly.

---

## 5. Configure Environment Variables

Create a file called **`.env`** in the **project root** (same folder as
`package.json`) with the following contents:

```env
# Required — your Postgres connection string
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/pathfinder

# Required — random string used to sign session cookies.
# Generate one with:  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
SESSION_SECRET=replace-with-a-long-random-string

# Port the Express API server listens on.
PORT=8080
```

The API server automatically loads this `.env` file when it starts.

> **Authentication:** PathFinder uses simple email + password sign-up and
> log-in (passwords stored as bcrypt hashes). It works fully offline — no
> external auth provider required.

---

## 6. Push the Database Schema

Create the tables in your fresh database:

```bash
pnpm --filter @workspace/db run push
```

This creates the `users`, `sessions`, and `recommendations` tables.
You should see "✓ Changes applied" when it finishes.

> If you get `DATABASE_URL must be set`, the Drizzle CLI doesn't auto-load
> `.env`. Run it with the variable inline:
> ```bash
> # macOS / Linux / WSL / Git Bash
> DATABASE_URL="postgresql://..." pnpm --filter @workspace/db run push
>
> # Windows PowerShell
> $env:DATABASE_URL="postgresql://..."; pnpm --filter @workspace/db run push
> ```

---

## 7. Generate the API Client (one-time)

Run once after install (and any time you change `lib/api-spec/openapi.yaml`):

```bash
pnpm --filter @workspace/api-spec run codegen
```

This regenerates the typed React Query hooks and Zod validators that the
frontend and backend share.

---

## 8. Run the App

You need **two** terminals open in VS Code (click the `+` in the terminal
panel to add a new one).

**Terminal 1 — backend (Express API):**

```bash
pnpm --filter @workspace/api-server run dev
```

You should see: `Server listening port: 8080`.

**Terminal 2 — frontend (React + Vite):**

The Vite config requires two env vars (`PORT` for the dev server's port and
`BASE_PATH` for the URL prefix). For local dev use:

```bash
# macOS / Linux / WSL / Git Bash
PORT=5173 BASE_PATH=/ pnpm --filter @workspace/career-app run dev

# Windows PowerShell
$env:PORT="5173"; $env:BASE_PATH="/"; pnpm --filter @workspace/career-app run dev

# Windows CMD
set PORT=5173 && set BASE_PATH=/ && pnpm --filter @workspace/career-app run dev
```

You should see something like: `Local: http://localhost:5173/`.

Open that URL in your browser. You should see PathFinder's "Find your path
forward" home page.

The Vite dev server proxies all `/api/*` requests to `http://localhost:8080`
(your API server) automatically — no extra config needed.

---

## 9. Try It

1. Click **Sign up** in the top-right corner. Enter your name, email, and a
   password (min 6 characters). You'll be logged in immediately and sent back
   to the home page.
2. On the home page, type some skills (e.g. `JavaScript, React, SQL`) and
   some interests (e.g. `Education, Technology`), then click **Get
   Recommendations**.
3. Switch to the **"Describe yourself"** tab and try a free-text prompt like
   *"I love coding in JavaScript and I'm curious about machine learning"* —
   the NLP extractor will parse it for you.
4. Each recommendation card shows the match %, matched skills, missing
   skills, and a step-by-step **roadmap**.
5. Visit **Dashboard** (top-right) to see your saved recommendation history.
6. Click **Log out**, then **Log in** again with the same email + password
   to confirm the auth flow.

---

## 10. Useful Commands

| Command | What it does |
|---|---|
| `pnpm run typecheck` | Typecheck every package in the monorepo |
| `pnpm run build` | Production build of every package |
| `pnpm --filter @workspace/db run push` | Push DB schema changes (dev only) |
| `pnpm --filter @workspace/api-spec run codegen` | Regenerate API hooks/zod |

---

## Troubleshooting

**"pnpm: command not found"** → run `npm install -g pnpm` and reopen the
terminal.

**"Server listening port: 8080" but browser shows network errors** →
make sure Terminal 1 (the API server) is still running, and that `PORT=8080`
in your `.env` matches the proxy target in `artifacts/career-app/vite.config.ts`.
You can override the proxy target with `API_PROXY_TARGET=http://localhost:9000`
if you change the API port.

**"DATABASE_URL is not set"** → your `.env` is missing or in the wrong
folder. It must be in the project root, next to `package.json`. For the
`db push` script specifically, see the inline-env workaround in step 6.

**"PORT environment variable is required"** (frontend) → you ran
`pnpm --filter @workspace/career-app run dev` without `PORT=...` and
`BASE_PATH=...` in front of it. See step 8 for the per-OS syntax.

**"relation 'recommendations' does not exist"** → you skipped step 6.
Run `pnpm --filter @workspace/db run push`.

**Port 8080 already in use** → set a different `PORT` in `.env` (e.g. `8081`),
then either restart Vite with
`API_PROXY_TARGET=http://localhost:8081 PORT=5173 BASE_PATH=/ pnpm --filter @workspace/career-app run dev`,
or just edit the default in `artifacts/career-app/vite.config.ts`.

**"Invalid email or password" when logging in with the right credentials** →
your session cookie isn't reaching the API. Make sure you're hitting the
**Vite** URL (`http://localhost:5173`), not the API URL directly — the proxy
is what carries cookies through.

---

## Project Layout (Quick Reference)

```
pathfinder/
├─ artifacts/
│  ├─ api-server/      ← Express backend (recommendation engine + NLP + auth)
│  └─ career-app/      ← React + Vite frontend
├─ lib/
│  ├─ api-spec/        ← openapi.yaml (single source of truth for the API)
│  ├─ api-client-react/← generated TanStack Query hooks
│  ├─ api-zod/         ← generated Zod schemas
│  ├─ db/              ← Drizzle ORM schemas
│  └─ replit-auth-web/ ← useAuth() hook for the browser
├─ README.md           ← Project overview, AI logic, viva notes
└─ SETUP_VSCODE.md     ← (this file)
```

Have fun!
