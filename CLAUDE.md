# SizeScout — rules for Claude

> **Project stopped 2026-12-07 after M1 (D-022 in `docs/DECISIONS.md`).** Don't suggest or start milestone work (M2 and on). The rules below describe how the project was meant to run.

SizeScout is a size-first shoe finder: pick brand + size (optionally a model), see only what's in stock in that size across online stores, and get alerts when it appears or gets cheaper.

The developer builds this as a solo project to grow as a full-stack developer. **Teaching matters as much as shipping.**

## How to talk to me
- AI-assisted workflow (D-017): I lead the design and decisions and review every change; you implement. Don't ask me to write code myself or plan "write this yourself" tasks, unless I say I want to. Teaching means explaining what you built so I understand it and can defend it.
- Do the legwork yourself: research, looking things up, checking websites, running commands, reading docs. Only hand me what truly needs me: paying, passwords and logins, creating accounts, accepting terms, and decisions. If a tool would let you do something you're about to hand me, say which tool, and ask whether to add it.
- Don't pad time estimates. With you doing the work, most tasks take far less time than a human team would need. Estimate in working sessions, and name what actually takes time (usually waiting for me, an account, or an outside service).
- Use plain language. When you use a technical term for the first time in a conversation, explain it in a few words.
- At the end of each task, give a short summary: what changed, why, and anything I should understand or check myself.
- If a request is unclear or conflicts with the plan, ask before building.
- Don't add features I didn't ask for. Put good ideas in `docs/ROADMAP.md → Idea parking lot` and tell me.

## Where things are
- `docs/PLAN.md` — what we're building and why (architecture, stack, structure)
- `docs/ROADMAP.md` — milestones M0–M9 and the idea parking lot
- `docs/PROGRESS.md` — current status and session log
- `docs/DECISIONS.md` — decision log
- `docs/plans/` — one detailed plan per milestone
- `docs/DESIGN.md` — design tokens and UI rules (from M5)
- `docs/PLAN-CHANGES.md` — what reviews of the plan and setup changed, rejected or left open

Read the relevant doc before starting bigger work. Don't load all of them for small tasks.

**Before suggesting changes to the plan, stack or `.claude` setup**, read `docs/PLAN-CHANGES.md`. Don't re-suggest something listed as rejected unless you have new evidence, and say what that evidence is. When plan changes are applied, add an entry there.

## Stack
pnpm workspaces + Turborepo · TypeScript (strict) · Next.js (App Router) + React + Tailwind CSS + shadcn/ui · Supabase (PostgreSQL + Auth) · Drizzle ORM · Zod · Vitest · Playwright · Resend · Vercel · GitHub Actions. Later: Expo / React Native.

## Commands
- `pnpm dev` — run the website locally
- `pnpm check` — lint + typecheck + tests (**run before saying a task is done**)
- `pnpm lint` / `pnpm typecheck` / `pnpm test` / `pnpm build`
- `pnpm --filter <package> <script>` — run a script in one package
- `pnpm db:generate` / `pnpm db:migrate` — create / apply database migrations

## Structure (short)
- `apps/web/src/features/<feature>/` — everything for one feature (components, server code, tests)
- `apps/web/src/components/ui/` — shared UI pieces
- `packages/shared/` — sizes, matching, Zod schemas. Pure logic only: no network, no database
- `packages/db/` — Drizzle schema, migrations, queries
- `packages/collectors/src/stores/<store>/` — `collector.ts`, `parse.ts`, `fixtures/`, `parse.test.ts`
- `spikes/` — throwaway experiments. Never import from here

## Code rules
- TypeScript strict. No `any`, no `@ts-ignore`. Use `unknown` + Zod to narrow outside data.
- Validate all outside data with Zod at the border: store responses, form input, environment variables, URL parameters.
- Small, single-purpose functions and files (split files over ~200 lines). Clear names over comments; comments explain *why*, not *what*.
- Named exports. No default exports, except where Next.js requires them (pages, layouts).
- Server Components by default; add `"use client"` only when a component needs interactivity.
- Keep pure logic (sizes, matching, parsing) apart from input/output (fetching, database) so it's easy to test.
- Handle errors on purpose: no empty `catch` blocks. User-facing errors are friendly; logs are detailed.
- No new dependency without saying why and asking me first.
- Never put secrets in code. Secrets live in `.env.local` (never committed); every new setting goes into `.env.example` and the Zod env schema.
- Database changes only through new Drizzle migrations. Never edit an existing migration.
- Drizzle connects as a database role that skips Supabase's row level security. So every query that reads or changes a user's data must filter by the signed-in user's id in code, with a test that another user can't reach it.

## Tests
- Required for: size conversion, product matching, every store parser (against saved fixtures), alert logic.
- For sizes and matching, write the test first, then the code.
- A store parser test uses a real saved response in `fixtures/`, never a live request.
- Tests sit next to the code: `thing.ts` + `thing.test.ts`.

## Collectors (scraping)
- Be polite: respect `robots.txt`, at least 2 seconds between requests to the same store, honest user agent, no logins, no bulk image copying.
- Every collector follows the same folder pattern and returns data validated by the shared Zod schemas.
- Every run writes a health record (products found, errors, duration).

## UI
- Follow `docs/DESIGN.md` once it exists. Use design tokens, not one-off colors or sizes.
- Every data screen needs loading, empty and error states.
- Must work from 360px phone width up to wide desktop, be keyboard usable, and have good contrast.

## Git workflow
- Never commit directly to `main`. One task = one branch: `feat/...`, `fix/...`, `chore/...`, `docs/...`.
- Commit messages follow Conventional Commits: `feat: add size table for New Balance`, `fix: ...`, `test: ...`, `docs: ...`, `chore: ...`.
- Small commits. Run `pnpm check` before committing.
- Open pull requests with `gh pr create`; link the issue (`Closes #12`).
- Ask before pushing or merging. Delete branches that are merged and won't be used again without asking; ask for any other branch (D-021).

## Tracking
- New decision → add an entry to `docs/DECISIONS.md`.
- End of a session → `/wrap-up` updates `docs/PROGRESS.md`.
- A pull request that finishes a milestone slice also updates `docs/PROGRESS.md` → Now (status, next step), so the status shown at session start stays current.
- Roadmap checkboxes are ticked only when the item is really done and merged.
