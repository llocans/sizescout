# SizeScout — Project Plan

> **Project stopped 2026-12-07 after M1 (D-022 in `docs/DECISIONS.md`).** This plan was not carried out beyond M1.

> The "what and why" of the project. Changes rarely. For *where we are now*, see `PROGRESS.md`. For *what comes next*, see `ROADMAP.md`.

---

## 1. The idea

**Problem:** People with less common shoe sizes (for example EU 47+) have to check store after store, setting the same filters every time (brand, size), only to find that almost nothing is in stock in their size.

**Solution:** One place where you pick **brand + your size** (optionally narrowed to a model/series), and see **only what is actually in stock in your size** across many online stores, with prices and links. If nothing is available, you save an **alert** and get told when your size appears or the price drops.

**Who it's for:** Anyone whose size is hard to find: very large or very small feet, and later wide or narrow fits. Starting market: stores that deliver to Latvia / the Baltics. Language: English.

**Why it can work:** Normal price comparison sites rarely track *exact size availability*. People with this problem gather in Reddit communities, so there's a clear place to find first users.

**What already exists** (`docs/research/competitors.md`): sneaker apps that alert "in your size" for hyped releases (UK/US-focused), tools that watch one product you already found, fashion sites with size filters but no real stock, and Google's size tracking (not in the EU). Nothing found that shows everything in stock in your size across EU stores, with alerts. That's our angle.

---

## 2. First version (MVP) — what's in and what waits

**MVP** = *minimum viable product*: the smallest version that is actually useful.

**In the MVP**
- Search by brand, men's/women's and size (New Balance men's and women's sizes are different); model/series is an optional filter (D-016)
- Results show only in-stock items in that size, from 2–3 stores, with price, a "buy" link and when the stock was last checked ("checked 3h ago")
- Shoe page: same shoe across stores, side by side
- Account (log in with an email link, no password)
- Save alerts: "tell me when X in size Y appears / drops below €Z"
- Alert emails, with a one-click unsubscribe

**Later (not in MVP)**
- More stores
- Phone app and phone notifications (Milestone 8)
- Price history charts
- Wide/narrow fit filter
- Affiliate links (earn a small commission when someone buys)
- Other brands' special sizes, maybe clothing

Rule: if a new idea comes up mid-milestone, write it in `ROADMAP.md → Idea parking lot` instead of building it now.

---

## 3. How the app works

```
 1. COLLECTORS                2. DATABASE              3. WEBSITE (later also the phone app)
 One "reader" per store.      Shoes, sizes, prices,    Search: "NB, men's, size 47"
 Runs on a timer every    →   stock status, price   →  → results from all stores
 few hours, reads what's      history, users, alerts   → shoe page, alerts page
 in stock.                          ↓
                              4. ALERT CHECKER
                              After each collection: "did someone's size
                              appear or get cheaper?" → send email
```

---

## 4. The hard problems (and how we handle them)

| Problem | Plain explanation | Our approach |
|---|---|---|
| **Getting the data** | Stores don't hand out their data; some block automated visitors, especially from cloud servers like GitHub Actions | Milestone 1 "store check" picks the easiest stores first. Prefer official product feeds (from affiliate programs) or the hidden data addresses a site uses, over reading the visible page. If a store blocks GitHub Actions: try its feed, then a scheduled job on your own Mac, else drop the store (ROADMAP M1). **Zalando and About You block automated reading entirely**, so they need an affiliate feed or permission; we don't get around blocks |
| **Sizes are messy** | "EU 47", "US 12.5", "UK 12", and brands convert differently | One size table per brand in `packages/shared/sizes`, fully covered by tests |
| **Same shoe, different names** | "New Balance 2002R" vs "NB M2002RXD Grey" | Match by the manufacturer's **style code** (often called SKU), not by name. A style code is *one colorway*, but people search for a *model*, so the data has three levels: **model** (2002R) → **style/colorway** (M2002RXD) → **offer** (that style at one store, with sizes and prices). Some stores only show their own IDs: M1 records which ones do. Which model a style belongs to comes from a hand-made list of models with matching rules per brand (test-first); styles that match nothing are logged as "unassigned" and still appear in brand + size searches (D-016) |
| **Stores change their websites** | A collector that worked yesterday silently breaks | Every collector checks its data against a strict shape (Zod, see below), saves a health report, and we get warned when a store returns 0 products or errors |
| **Being a polite visitor** | Hammering a site with requests is rude and gets you blocked | Slow, spaced-out requests, respect each site's `robots.txt` rules, identify our bot honestly, cache results |

---

## 5. Tech stack (each in one sentence)

| Tool | What it does for us |
|---|---|
| **TypeScript** | JavaScript plus "types" (you declare what kind of data things hold), so mistakes are caught before running |
| **React** | Builds screens from small reusable pieces called components |
| **Next.js** | A kit for building the website with React: pages, web addresses, and a server part |
| **Tailwind CSS** | Styling with short ready-made class names instead of long CSS files |
| **shadcn/ui** | Good-looking, accessible ready-made components (buttons, dialogs, forms) that are copied into our code so we fully own them |
| **PostgreSQL** via **Supabase** | PostgreSQL is the database most companies use; Supabase hosts it (free at the start) and also handles logins |
| **Drizzle ORM** | Lets us talk to the database in TypeScript instead of raw database language (SQL), and records every change to the database structure as a numbered file called a **migration** |
| **Zod** | Checks that data has the shape we expect (for example: "price must be a positive number") — used wherever data comes from outside (stores, forms, settings) |
| **Playwright** | Controls an invisible browser: used to read tricky store pages *and* to run tests that click through our site like a real user |
| **Vitest** | Runs fast automatic tests for our logic (size tables, matching, store readers) |
| **pnpm** | Installs packages (other people's code we use); faster than npm and great for monorepos |
| **Turborepo** | Runs commands (build, test, lint) across all parts of the monorepo and skips work that hasn't changed |
| **ESLint** | Finds likely bugs and bad patterns in code |
| **Prettier** | Auto-formats code so it always looks the same |
| **Husky + lint-staged** | Runs quick checks automatically right before every commit |
| **GitHub Actions** | GitHub's free robots: run all checks on every pull request, and run the collectors on a timer |
| **Resend** | Sends the alert emails *and* Supabase's login emails (free: 3,000 a month, 100 a day) |
| **Vercel** | Puts the website online (free to start; made by the Next.js team) |
| **Sentry** (at launch) | Tells us when something crashes for a real user |
| **Expo / React Native** (Milestone 8) | The phone app, using the same React skills |

Exact versions are chosen at setup time (latest stable). See `DECISIONS.md` for why each choice was made.

**Version notes (checked 2026-12-07)** — things older tutorials get wrong:
- **Node.js 26** is the current LTS version. It no longer ships corepack; pin pnpm with the `packageManager` field instead.
- **Next.js 16**: `next lint` is gone (run `eslint` directly), `next build` no longer lints, and `middleware.ts` is now `proxy.ts`. Supabase login guides that use `middleware.ts` need that rename.
- **Supabase**: use the new `sb_publishable_…` / `sb_secret_…` keys, not the old `anon` / `service_role` keys (being retired). Use `@supabase/ssr` for login in Next.js.
- **Supabase connections**: the direct database address is IPv6-only, and GitHub Actions has no IPv6. Always use the **pooler** address: session mode (port 5432) for collectors and migrations, transaction mode (port 6543) with `prepare: false` for the website (D-015). The pooler's user name is `postgres.<project-ref>`, not plain `postgres`.
- **Regions**: create Supabase projects in Frankfurt and set Vercel's function region to `fra1`. Vercel's default is Washington, D.C. (`iad1`), which would make every database query cross the Atlantic (D-015).
- **Settings files in a monorepo**: Next.js only reads `.env*` files from its own folder (`apps/web`), not from the repo root. Turborepo 2 runs in "strict mode": a task only sees settings listed under `env` / `globalEnv` in `turbo.json`. Forgetting either gives "works on my laptop, fails in CI or on Vercel".
- **Drizzle**: v1 was still a release candidate in December 2026 (stable line 0.45.x). Use v1 if it's final by M3, otherwise 0.x. In v1, `drizzle-zod` moves into `drizzle-orm/zod`.
- **TypeScript: pin 6.0.x, not 7.** `pnpm add -D typescript` now installs 7.0 (the new, much faster compiler), but `typescript-eslint` and `eslint-config-next` only support TypeScript below 6.1 (checked 2026-12-07: typescript-eslint 8.74, eslint-config-next 16.5). Move to 7 when they do.
- **Vercel** supports Node 26.x for functions (its default for new projects), so `.nvmrc` 26 works there.
- **Zod 4**, **Tailwind CSS 4** (configured in CSS, no `tailwind.config.js`); the shadcn command-line tool can set up the monorepo itself.
- **Expo**: since SDK 53, push notifications need a development build, not Expo Go.

---

## 6. Project structure

A **monorepo**: one project folder holding several smaller projects that share code.

```
sizescout/
├── apps/
│   ├── web/                     ← Next.js website
│   │   └── src/
│   │       ├── app/             ← pages: each folder becomes a web address
│   │       ├── features/        ← code grouped by feature
│   │       │   ├── search/
│   │       │   ├── product/
│   │       │   ├── alerts/
│   │       │   └── auth/
│   │       ├── components/ui/   ← shared UI pieces (shadcn/ui lives here)
│   │       └── lib/             ← small helpers
│   └── mobile/                  ← Expo phone app (Milestone 8)
├── packages/
│   ├── shared/                  ← code every part uses
│   │   ├── sizes/               ← size tables per brand + tests
│   │   ├── matching/            ← "is this the same shoe?" logic + tests
│   │   └── schemas/             ← Zod shapes: Product, Offer, Alert…
│   ├── db/                      ← database structure, migrations, queries
│   ├── collectors/
│   │   └── src/
│   │       ├── core/            ← polite fetching, retries, saving, health reports
│   │       ├── stores/
│   │       │   └── <store>/     ← one folder per store:
│   │       │       ├── collector.ts     (fetches)
│   │       │       ├── parse.ts         (turns raw data into our shape)
│   │       │       ├── fixtures/        (saved real responses for tests)
│   │       │       └── parse.test.ts
│   │       └── run.ts           ← what the timer starts
├── tsconfig.base.json           ← shared TypeScript settings (each package extends it)
├── eslint.config.mjs            ← one ESLint setup for the whole repo
├── spikes/                      ← throwaway experiments (Milestone 1). Never imported by app code
├── docs/                        ← plan, roadmap, progress, decisions, milestone plans, research
├── .claude/                     ← Claude Code helpers: agents, skills, hooks, settings
├── .github/workflows/           ← CI checks + collector timer
├── .gitignore                   ← files git never commits (secrets, node_modules, build output)
├── CLAUDE.md                    ← rules Claude follows in this project
└── README.md                    ← the project's front page (portfolio!)
```

**Why "features" folders?** Everything about alerts lives in `features/alerts/` (its components, logic, server actions, tests). When you work on alerts, you open one folder, not ten.

---

## 7. Clean code — the short version

Full rules live in `CLAUDE.md`. The spirit:

- **Strict TypeScript.** No `any` (a type that switches off checking).
- **Small, focused files and functions.** If a file passes ~200 lines, split it.
- **Names that explain themselves.** `findInStockOffers(size)` instead of `getData(s)`.
- **Check data at the borders.** Anything from outside (stores, forms, settings) goes through Zod first.
- **Pure logic is kept apart from input/output.** Size conversion doesn't fetch anything, so it's easy to test.
- **Tests for logic, not for everything.** Sizes, matching and store parsers must have tests. Simple UI doesn't need many.
- **No secrets in code.** Passwords and keys live in `.env.local` (a private settings file that's never committed). `.env.example` lists the names only.
- **One task = one branch = one pull request.**

---

## 8. Checks — three safety nets

| When | What runs | Tool |
|---|---|---|
| **While Claude edits** | Auto-format the edited file; block edits to protected files (secrets, lock file, old migrations) | Claude Code **hooks** (`.claude/settings.json`) |
| **Before every commit** | Format + lint the changed files | **Git hooks** via Husky + lint-staged |
| **Before merging a pull request** | Lint, type check, all tests, build | **CI** (*continuous integration*: GitHub Actions runs every check automatically) |
| **Before merging (bigger changes)** | Code review | `code-reviewer` agent, or the built-in `/code-review` |
| **Before launch, then occasionally** | Security review | Built-in `/security-review` |

Two different "hooks" — don't mix them up:
- **Claude Code hooks** = small scripts Claude Code runs automatically at certain moments (session start, before/after editing a file).
- **Git hooks** = scripts Git runs at certain moments (before a commit).

One command runs everything locally: `pnpm check` (lint + type check + tests).

---

## 9. Future-proofing

- **Monorepo from day one**, so the phone app slots in later without moving code
- **Shared package** for sizes, matching and data shapes: website, phone app and collectors all use the *same* rules
- **One folder per store** with the same structure: adding store #10 is like adding store #2
- **Saved real responses (fixtures)** for every store, so when a store changes, a test tells us exactly what broke
- **Collector health reports** and warnings: broken stores are noticed in hours, not weeks
- **Database migrations**: the database structure is versioned like code
- **Separate databases** (D-014): a dev project for building, a prod project for the live site, and PGlite (PostgreSQL inside the test process) for tests, so tests never touch real data and also run in CI
- **Settings checked at startup** (Zod): a missing key fails immediately with a clear message
- **Automatic dependency updates** (Dependabot, from M7: weekly, grouped) open small pull requests when packages get updates
- **Decision log** (`DECISIONS.md`): six months from now you'll know *why* things are the way they are
- **No lock-in**: Drizzle + plain PostgreSQL means we could leave Supabase later if needed

---

## 10. AI helpers in this project

**Agents** (`.claude/agents/`) are specialist helpers Claude can hand a job to. Each works in its own separate conversation and reports back, which keeps the main chat clean. An agent can't stop halfway to wait for your OK: it finishes and reports. So "check with me first" means two runs: investigate → you approve → Claude resumes the same agent to build.

| Agent | Job | When |
|---|---|---|
| `code-reviewer` | Reviews changes against our rules; finds bugs, messy code, missing tests | Before merging any pull request bigger than a tiny fix |
| `test-writer` | Writes and fixes tests | After building logic, or test-first for size/matching code |
| `ui-designer` | Builds and polishes screens following `docs/DESIGN.md`; checks mobile layout and accessibility | Milestone 5 onward, and for any new screen |
| `collector-builder` | Investigates a store and builds its collector with fixtures and tests | Every new store |

**Skills** (`.claude/skills/`) are saved routines you start by typing `/name`:

| Command | What it does |
|---|---|
| `/next` | Where are we, what's next, anything unfinished? (not `/status`: that name belongs to a built-in command) |
| `/plan-milestone M3` | Turns a roadmap milestone into a detailed plan + GitHub task cards |
| `/check` | Runs every check and fixes what fails |
| `/new-store boozt` | Adds a new store using the `collector-builder` agent |
| `/wrap-up` | End of session: updates progress notes, suggests a commit |
| `/finish-milestone` | Confirms the milestone is really done, writes a short "what I learned" note |

Helpers you already have in Claude Code: plan mode, `/code-review`, `/security-review`, and the built-in browser (to look at the running site).

---

## 11. Keeping track — which file holds what

| File | Holds | Updated |
|---|---|---|
| `docs/PLAN.md` | The what and why (this file) | Rarely, when the plan really changes |
| `docs/ROADMAP.md` | Milestones, checkboxes, idea parking lot | When milestones start or end |
| `docs/PROGRESS.md` | Current status + session log | Every session (`/wrap-up`) |
| `docs/DECISIONS.md` | Each important decision and why | When a decision is made |
| `docs/PLAN-CHANGES.md` | What each review of the plan/setup changed, rejected or left open | After every review; read it before reviewing again |
| `docs/plans/M<n>-<name>.md` | Detailed plan for one milestone | Created at milestone start |
| `docs/research/` | Findings (store check etc.) | During research |
| `docs/DESIGN.md` | Colors, fonts, spacing, component rules | Created in Milestone 5 |
| `docs/LEARNING.md` | What you learned per milestone (interview prep) | At `/finish-milestone` |
| `docs/CLAUDE-CODE-GUIDE.md` | How to work with Claude Code well | When you learn a new trick |
| `CHANGELOG.md` | What changed in each release, for users | From launch (Milestone 7) |
| GitHub Issues | Individual tasks and bugs | Constantly |

---

## 12. How work flows

**Milestone loop** (big steps, from `ROADMAP.md`)
1. `/next` → confirms what's next
2. Switch to **plan mode** → `/plan-milestone M<n>` → read, question and approve the plan
3. Work through the plan's slices (each slice = one GitHub Issue = one branch = one pull request)
4. `/finish-milestone`

**Task loop** (one slice or feature)
1. New branch → build → `/check` → review (agent) → pull request → merge
2. `/wrap-up` when you stop for the day

**Quick-fix loop** (the normal 5 small bugs between milestones)
1. Describe the bug (paste the error, screenshot) → fix on a `fix/...` branch → `/check` → merge
2. No plan mode needed; still one branch per fix

---

## 13. Rules, law and honesty

- **Scraping politely:** respect `robots.txt` and check the store's terms of service, go slowly, don't log in to read data, don't copy product photos in bulk (link to the store's image or show only what's needed). If a store says no, skip it or use its affiliate feed.
- **Privacy (GDPR):** GDPR is the EU's data protection law. We store emails, so we need a simple privacy policy, store only what's needed, let people delete their account, and include unsubscribe links.
- **Affiliate links:** if we add them, say so clearly on the site.

---

## 14. Costs

| Item | Cost |
|---|---|
| Domain (bought once the name is chosen in M0, D-018; used for email from M6) | ~€10/year |
| Vercel, Supabase, Resend, GitHub, Sentry | Free tiers are enough at the start |
| Hosting once there are affiliate links (M9+) | Vercel's free Hobby plan is for non-commercial use only, and its rules name affiliate links as commercial. Then: Vercel Pro (~$20/month) or another host. **If M1 picks an affiliate feed as a data source**, check its terms: feeds often require affiliate links, which brings this cost forward to M3 |
| Supabase free plan limits to know | 2 active projects (we use both: dev + prod, D-014). Projects pause after a week with little database activity (one click to resume; the collectors keep prod active from M4). No automatic backups: export now and then |
| Apple App Store (Milestone 8) | ~$99/year (only if publishing the iPhone app) |
| Google Play (Milestone 8) | ~$25 once |
