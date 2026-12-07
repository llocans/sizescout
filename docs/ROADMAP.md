# SizeScout — Roadmap

> **Project stopped 2026-12-07 after M1 (D-022 in `docs/DECISIONS.md`).** M2–M9 below were never started; they stay as the plan that was.

> The big steps, in order. Each milestone says **what it's for**, **how to start it**, **when it's done**, and **what you'll learn**.
> Small bugs and fixes between milestones are normal and expected. They don't need to be on this list (use GitHub Issues).
> `/next` reads this file and tells you where you are.

**How every milestone starts:** plan mode → `/plan-milestone M<n>` → approve the plan → it becomes `docs/plans/M<n>-<name>.md` + GitHub Issues.
**How every milestone ends:** `/finish-milestone`.

---

## M0 — Kickoff
**Goal:** Tools installed, accounts made, empty project folder with this kit inside, first commit on GitHub.
**Start with:** this checklist (no plan mode needed). The kit's `START-HERE.md` was removed before the first commit; its diagram now lives in `CLAUDE-CODE-GUIDE.md` §2

- [x] Review this kit in a clean Claude Code chat and apply fixes (done in the kit on 2026-12-07, see `PLAN-CHANGES.md`; tick after the first commit)
- [x] Install: Node.js (current LTS version), pnpm, Git, GitHub CLI (`gh`) (checked 2026-12-07: Node 26.5, pnpm 12.26, `gh` logged in as `llocans`)
- [ ] Accounts: GitHub (now); Vercel (M2), Supabase (M3), Resend (M6)
- [x] Name decided: **SizeScout** (D-018). EU trademark search done: no conflict. **`sizescout.eu` bought 2026-12-07 at Porkbun** (owner details hidden in the public WHOIS). Keep auto-renew on; connect it to Vercel in M7, verify it in Resend in M6
- [x] Private commit email: GitHub → Settings → Emails → turn on "Keep my email addresses private", copy the `…@users.noreply.github.com` address shown there, then `git config --global user.email "<that address>"` and tick "Block command line pushes that expose my email" (all done 2026-12-07). Every commit in a public repo shows the author's email
- [x] Rename the `sizescout-kit` folder to `sizescout` (this keeps the hidden `.claude` folder and `.gitignore` in place; no copying)
- [x] `git init -b main` (`-b main` names the main branch `main`; without it git uses `master`, and the hooks and skills expect `main`), create a **public** GitHub repo (D-008), first commit: "chore: project kickoff kit". The kit's root `.gitignore` keeps `.DS_Store`, secrets and build output out of it, and `README.md` gives visitors a short description

**Done when:** `/next` works in the new project and the repo is on GitHub.
**You'll learn:** Git basics, GitHub CLI, how Claude Code reads `CLAUDE.md`, skills and hooks.

---

## M1 — Store check (research spike)
**Goal:** Know which stores we can get data from, and pick 2–3 for the MVP.
**Start with:** plan mode → `/plan-milestone M1`
**Timebox:** aim for 2–3 working sessions; hard stop after one week. Claude does the research (browser, scripts, web lookups); you decide.
**Head start (2026-12-07):** competitor check done (`docs/research/competitors.md`); smoke test of 16 stores done (`docs/research/store-check.md`): big stores block, Boozt and Sportland look strong.

- [x] Fill in `docs/research/store-check.md` for every candidate store (done 2026-12-07, PRs #8 and #9: reachability from Actions, terms, style codes, data sources, counts)
- [x] For the most promising 3–4: a small throwaway script in `spikes/<store>/spike.ts` that fetches New Balance shoes in one size and prints name, style code, size, price, stock. It runs with plain Node (`node spikes/<store>/spike.ts`: Node 26 runs TypeScript files and has `fetch` built in), so nothing needs installing before M2. A store that only works with a real browser (Playwright) needs a new dependency (ask first) and scores lower: slower, heavier, more often blocked (done 2026-12-07 for Boozt, PR #11, and Overkill, PR #12; Sportland and eapavi.lv need the store's permission first)
- [x] Run each promising spike **once from a GitHub Action** as well as from your laptop. Many stores block cloud servers, and the real collectors will run on GitHub Actions. Simplest setup: a workflow that runs on every push to a `spike/...` branch (a manual "Run workflow" button only appears once the file is on `main`). The repo is public, so the run's output is too: print product data only, never anything secret (Boozt: 2 of 10 Actions runs got through; Overkill: 3 of 3)
- [x] If a good store blocks GitHub Actions, try the fallbacks in this order: (1) its affiliate feed, (2) a **scheduled job on your own Mac** (macOS `launchd` runs the collector every few hours from your home internet; the Mac must be awake at run time), (3) drop the store. Not a GitHub "self-hosted runner": GitHub advises against those on public repos, because a stranger's pull request could run code on your computer (Boozt → scheduled job on the Mac, built in M4; D-007)
- [x] Check affiliate programs / official product feeds for each store (done 2026-12-07 from third-party listings; Latvia coverage mostly unconfirmed; no feed picked yet). If you pick a feed, read its terms: if it requires affiliate links, the site counts as commercial and Vercel's free plan no longer fits (PLAN §14). Decide hosting before M3
- [ ] **Zalando and About You (decision gate before M3):** they block automated reading, so the only way in is their cooperation. Ask both whether a partner/affiliate program covers Latvia, whether the product feed has stock per size, and what a site needs for approval (Claude drafts, you send). If yes: include them properly. If no: stores that allow us + one-click links that open Zalando/About You pre-filtered, or rethink the idea (emails sent 2026-12-07, no reply yet; if still nothing on 2026-12-14, Claude drafts a follow-up). Carried over: M1 finished without it. Closed by D-022: the project stopped
- [x] Decide the MVP stores by the numbers (how many New Balance styles each store has in stock in men's EU 47, and in one women's size) → write it in `DECISIONS.md` (D-007, 2026-12-07: Overkill + Boozt)

**Done when:** 2–3 stores chosen, each with a spike script that gets real data, from your laptop and from where the collectors will run (GitHub Actions, or the chosen fallback).
**You'll learn:** how websites load data (browser developer tools → Network tab), JSON, `robots.txt`, what makes scraping hard.

---

## M2 — Foundation
**Goal:** A clean, fully checked project skeleton, with an empty website already online.
**Start with:** plan mode → `/plan-milestone M2`

- [ ] Monorepo: pnpm workspaces + Turborepo, folders from `PLAN.md §6`. Pin Node (`.nvmrc`), pnpm (`packageManager` in `package.json`) and TypeScript **6.0.x** (the lint tools don't support TypeScript 7 yet, PLAN §5)
- [ ] Shared settings at the root: one `tsconfig.base.json` (strict), one `eslint.config.mjs`, one Prettier config (no separate config package, D-013)
- [ ] `apps/web`: Next.js + Tailwind + shadcn/ui, one "Coming soon" page
- [ ] Vitest working in `packages/shared` with one real test
- [ ] Scripts: `pnpm dev`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm check`
- [ ] Husky + lint-staged (checks before each commit)
- [ ] GitHub Actions CI: lint, typecheck, test, build on every pull request
- [ ] Branch protection on `main` with a GitHub **ruleset** (changes only through pull requests with passing CI)
- [ ] Settings checked with Zod; `.env.example` filled in. Decide where `.env` files live (Next.js only reads them from `apps/web`) and list every setting in `turbo.json` (Turborepo's strict mode hides unlisted ones, PLAN §5)
- [ ] Deploy to Vercel (website online on a free vercel.app address), function region set to `fra1` (D-015)
- [ ] README: add "how to run it locally" and the CI status badge (the short description exists since M0)

**Done when:** A pull request with a deliberate mistake fails CI, the fixed one passes and auto-deploys.
**You'll learn:** monorepos, CI, deploying, environment settings.

---

## M3 — First slice: one store, end to end
**Goal:** Real shoes from one real store, searchable on the website. Ugly is fine.
**Start with:** plan mode → `/plan-milestone M3`
**Before planning:** decide the Zalando / About You feed gate (carried over from M1, see PROGRESS → Open threads)

- [ ] Two Supabase projects in Frankfurt, **dev** and **prod** (D-014), with the new publishable/secret API keys (D-011). Connect through the pooler, never the direct address (D-015)
- [ ] Drizzle in `packages/db` (migrations folder `packages/db/migrations`), first migration applied to dev, then by hand to prod
- [ ] PGlite set up for tests that need a database (new dependency: confirm first, D-014)
- [ ] Database tables (see `PLAN.md §4` for the shape): models, styles/colorways, offers (a style at a store), sizes in stock, prices, collector runs
- [ ] Row level security switched **on** for every table, with no public rules (D-009)
- [ ] First collector (Overkill, D-007) built properly in `packages/collectors/src/stores/<store>/` (turn the M1 spike into real code + fixtures + tests). From a US runner its prices come without VAT: decide how to show Latvian prices (D-007)
- [ ] Run it by hand → data in the database
- [ ] Plain search page: brand + men's/women's + size → list of in-stock results with price, link and "checked X hours ago" (model filter comes in M4, D-016)

**Done when:** You search "New Balance, men's, 47" and see real, current results from one store.
**You'll learn:** database design, database migrations, server-side data loading in Next.js, turning experiments into production code.

---

## M4 — Data you can trust
**Goal:** 2–3 stores, correct sizes, the same shoe recognized across stores, runs on its own.
**Start with:** plan mode → `/plan-milestone M4`

- [ ] Size tables for New Balance (then other brands) in `packages/shared/sizes`, test-first
- [ ] Product matching by style code in `packages/shared/matching`, test-first
- [ ] Model list with matching rules per brand (which model a style code belongs to), test-first; unmatched styles logged as "unassigned" (D-016)
- [ ] Optional model/series filter on the search page
- [ ] Store #2 (Boozt) and #3 (Sportland, only after its written yes) via `/new-store` (D-007)
- [ ] Collector timer: GitHub Actions on a schedule, every 6 hours, on an odd minute (e.g. `17 */6 * * *`): runs at the top of the hour get delayed or dropped more often. Note: GitHub switches off scheduled workflows in a public repo after 60 days with no commits; the "no successful run in 12 hours" warning below catches that
- [ ] Boozt's collector runs as a scheduled job on the Mac (`launchd`, from the home connection), not on GitHub Actions: Boozt's bot check refuses Actions (D-007). The Mac must be awake at run times; the 12-hour warning below catches missed runs
- [ ] Health report per run + warning when a store returns 0 products or fails, **and** when there has been no successful run for 12 hours
- [ ] Price history: save a new row only when a price or stock changes, not on every run (shown later, stored now). The free database holds 500 MB

**Done when:** It runs by itself for 3 days, data stays correct, and a broken store would be noticed.
**You'll learn:** test-driven development (writing the test before the code), data cleaning, scheduled jobs, monitoring.

---

## M5 — Design & UI
**Goal:** It looks and feels like a real product, on desktop and phone-sized screens.
**Start with:** plan mode → `/plan-milestone M5`

- [ ] Design direction: look at 3–5 sites you like, collect screenshots, pick a mood
- [ ] `docs/DESIGN.md`: colors, fonts, spacing, corner rounding, as **design tokens** (named values like `color-primary` used everywhere)
- [ ] Brand basics (D-018), kept simple: a logo (the name in a chosen font + a small icon, as SVG), favicon (the tiny icon in the browser tab), and a **social preview image** (the picture shown when the link is shared on Reddit or in chat). Brand colors are the design tokens. No shoe-brand logos or names in our logo
- [ ] Simple sketches of the screens: home/search, results, shoe page, alerts, login
- [ ] Build them with the `ui-designer` agent
- [ ] Every screen has loading, empty ("nothing in your size yet — set an alert?") and error states
- [ ] Responsive (works from phone width to wide desktop), keyboard usable, good contrast
- [ ] Playwright end-to-end test: search → results → shoe page
- [ ] **Public preview:** share the search-only site in 1–2 relevant communities (Reddit) and ask "would you set an alert for your size?". No accounts yet, so no personal data is stored. Write the answers in `docs/research/feedback.md`; they shape M6
- [ ] With the preview live: apply to Sports Direct's affiliate program on Partnerize, and send Zalando / About You the link if they asked for a live site (`docs/research/feed-requests.md`)

**Done when:** You'd be happy to show it to a stranger, or in a job interview, and the preview has had real visitors.
**You'll learn:** design systems, responsive layout, accessibility, end-to-end tests.

---

## M6 — Accounts & alerts
**Goal:** Users can sign in, save alerts and get emails.
**Start with:** plan mode → `/plan-milestone M6`

- [ ] Verify the domain (bought in M0, D-018) in Resend (needed to send email to anyone but yourself, D-010); pick Resend's EU region for it
- [ ] Privacy policy page **before** anyone but you can sign up (moved from M7: storing someone's email address is personal data under GDPR)
- [ ] Supabase Auth sends its login emails through Resend (custom SMTP). Supabase's built-in email only reaches your own team
- [ ] Sign in with an email link (Supabase Auth, "magic link": no password)
- [ ] Save, edit and delete alerts (size appears / price below €X)
- [ ] Every alert query is limited to the signed-in user **in code**, with tests that prove user A can't see user B's alerts (Drizzle skips row level security, D-009). These tests run on PGlite, also in CI (D-014)
- [ ] Alert checker runs after each collection; never emails the same thing twice
- [ ] Emails via Resend, with a working unsubscribe link
- [ ] Delete-my-account option

**Done when:** Someone who isn't on your Supabase team can sign in, and you get a real email about a real shoe in your size.
**You'll learn:** authentication, authorization (who may see what), background work, email.

---

## M7 — Launch
**Goal:** Real people can use it, and you can show it off.
**Start with:** plan mode → `/plan-milestone M7`

- [ ] Connect the domain to Vercel
- [ ] Simple terms page; update the privacy policy (from M6) for stats and error tracking
- [ ] Sentry error tracking; privacy-friendly visitor stats
- [ ] `/security-review` and fix findings
- [ ] Dependabot: weekly, grouped dependency updates (D-012)
- [ ] Feedback button or form
- [ ] README for the portfolio: screenshots, what it does, the tech, what you learned
- [ ] `CHANGELOG.md`, tag version `v1.0.0`
- [ ] Share it: relevant subreddits, Discord, friends. Read every piece of feedback.

**Done when:** At least one person who isn't you has set an alert.
**You'll learn:** going live, monitoring, getting feedback, presenting your work.

---

## M8 — Phone app
**Goal:** The same product as a real phone app, with phone notifications.
**Start with:** plan mode → `/plan-milestone M8`

- [ ] `apps/mobile` with Expo, using `packages/shared` and the same database
- [ ] Screens: search, results, shoe page, alerts, sign-in, designed for phones (thumb reach, bottom tabs)
- [ ] Push notifications for alerts
- [ ] Test on your own phone: Expo Go for screens; a **development build** (your own test version of the app) for push notifications, because Expo Go can't receive them since SDK 53
- [ ] Optional: publish (Google Play ~$25 once, Apple ~$99/year)

**Done when:** Your phone buzzes when your size appears.
**You'll learn:** React Native, phone app design, push notifications, app stores.

---

## M9+ — Grow (pick what feedback asks for)
- More stores and brands
- Price history charts
- Wide/narrow fit filter
- Affiliate links (with clear disclosure). Needs a paid hosting plan first: Vercel's free plan is non-commercial only
- Weekly "new in your size" email digest
- Other hard-to-find sizes: clothing?

---

## Idea parking lot
> New ideas go here during a milestone instead of being built right away. Review them at `/finish-milestone`.

- Let a search include the next size up (e.g. EU 47.5 when searching EU 47) as an opt-in. M1 counts: for New Balance, EU 47 (US 12.5) is a rare half size, and several stores stock many more pairs in 47.5 / 47½ (eapavi.lv 62 vs 7, Overkill 22 vs 4). Decide with the size logic in M4 (size tables).
- Log in with a 6-digit email code instead of an email link (Supabase supports both). A code works the same on the website and in the phone app, and avoids "the link opened in the wrong browser" problems. Decide at M6.
