# Plan changes log

> **For every new chat that reviews or changes the plan, the stack or the `.claude` setup: read this file first.**
> It records what earlier reviews changed, what they looked at and **rejected** (with the reason), and what's still open.
> Don't re-suggest a rejected item unless you have new evidence; say what that evidence is.
> Newest review first. Decisions themselves live in `DECISIONS.md`; this file is the history of *reviews*.

**Two kinds of review:**
- **Light, every milestone:** step 4 of `/finish-milestone`: at most 3 improvements, each tied to a real problem from that milestone.
- **Full, before M3, M6 and M8** (or when something feels off): paste this into a fresh chat:

```
Read docs/PLAN-CHANGES.md first: it lists what earlier reviews changed and what they rejected.
Then review this project's plan (docs/PLAN.md, docs/ROADMAP.md) and the .claude folder as a
senior developer would. Only suggest things that are new, or where you have new evidence
against an earlier decision. Back claims with current docs. Don't apply changes until I approve.
```

---

## M1 finish — 2026-12-07 (light review, `/finish-milestone` step 4)

| Change | Why | Where |
|---|---|---|
| A pull request that finishes a milestone slice also updates `docs/PROGRESS.md` → Now | During M1 the session-start status said "next step: slice 3" all through slices 4 and 7: only `/wrap-up` updated it, and the slices ran in separate sessions | `CLAUDE.md` (Tracking) |
| Merging: Claude asks "Merge #N?" and merges with `gh pr merge` on the developer's yes | The developer's instruction during M1; the M1 plan said "Merging stays with the developer" | `docs/plans/M1-store-check.md` (Approach), applied in PR #12 |
| M1 finished with the Zalando / About You feed gate still waiting: its status (asked 2026-12-07, no reply) counts as recorded; the 2026-12-14 follow-up and the gate decision are open threads, due before M3 planning | The developer's choice: M2 doesn't need the gate, and the emails were sent the same day | `docs/plans/M1-store-check.md`, ROADMAP M1 and M3, PROGRESS |

### Looked at and declined
| Suggestion | Why not |
|---|---|
| Add a terms-of-service check to the collector-builder agent's investigate run: it checks only robots.txt, and slice 1 probed Sportland before anyone read its terms (which forbid scripts) | Declined by the developer at the M1 finish. Raise again only with new evidence, e.g. a store added in M3/M4 without its terms being read first |

---

## M1 session 1 — 2026-12-07 (small setup change)

| Change | Why | Where |
|---|---|---|
| Merged branches are deleted without asking; other branches still need the developer's OK | The developer's instruction during M1 (D-021). Replaces "Ask before … deleting branches" for merged branches only | `CLAUDE.md` (Git workflow), `docs/DECISIONS.md` |

---

## Pre-commit check — 2026-12-07 (before the first public commit)

A check of the whole folder for anything private, outdated or missing before `git init` and the first push to a public repo. No secrets, keys, tokens or personal email addresses found; git already uses the GitHub noreply email.

| Change | Why | Where |
|---|---|---|
| `.gitignore` now excludes `.claude/settings.local.json`, `CLAUDE.local.md`, `.claude/worktrees/` | **Reverses a Review 2 rejection, with new evidence:** this Mac has no computer-wide git ignore file at all (`~/.config/git/ignore` missing, `core.excludesfile` unset), and a clone on another machine or a cloud session wouldn't have one either. `.claude/worktrees/` (Claude Code's temporary worktree copies) wasn't considered before. Three lines, no downside | `.gitignore` |
| `START-HERE.md` removed before the first commit; its "How it all fits together" diagram moved to the guide | It was the kit's one-time setup guide, out of date after the rename (still showed `sizescout-kit/`), and meant to be deleted after M0. Everything else in it already lives in ROADMAP, DECISIONS and this file | `docs/CLAUDE-CODE-GUIDE.md` §2, ROADMAP M0 |
| D-017 and CLAUDE.md reworded: "AI-assisted: the developer leads the design and decisions and reviews every change; Claude implements". Job-hunting line removed from CLAUDE.md and D-008 | The repo is public and recruiters may read it. Same decision, phrased by what the developer does. The developer's choice | `CLAUDE.md`, `docs/DECISIONS.md`, `docs/CLAUDE-CODE-GUIDE.md` §9 |
| Concrete model and effort advice: Opus 5.5 at high every day; Opus 5.5 xhigh or Fable 5.2 high for milestone planning and hard bugs; medium or Sonnet 5.5 for small things | The guide only said "strongest model, higher effort". Checked against current model docs: Fable 5.2 is the most capable model at about 2× Opus 5.5's price per token | `docs/CLAUDE-CODE-GUIDE.md` §3, §8 |
| ROADMAP M0: install and folder rename ticked | Both done (Node 26.5, pnpm 12.26, `gh` logged in) | ROADMAP M0 |

---

## Walkthrough notes — 2026-12-07 (going through the milestones one by one)

### M0
| Change | Why | Where |
|---|---|---|
| `git init -b main` | Git on this Mac has no default branch name set, so it would use `master`; CLAUDE.md, hooks and skills expect `main` | ROADMAP M0, START-HERE |
| Private commit email (GitHub noreply) before the first commit | Every commit in a public repo shows the author's email, and history can't easily be cleaned later | ROADMAP M0, START-HERE |
| Name decided before M0 (**SizeScout**, `sizescout.eu`); domain bought right away; brand basics (logo, favicon, social preview image) in M5 | The name goes into the folder, repo, package names and domain. Nothing in the plan covered name or logo | D-018, ROADMAP M0/M5/M6, PLAN §14 |
| Short `README.md` from the first commit; M2 adds "how to run" | A public repo without a README looks abandoned | `README.md`, ROADMAP M2 |
| Light improvement check in `/finish-milestone`; full-review prompt moved here | START-HERE (where the prompt lived) gets deleted after M0; no regular "what could be better" step existed | `.claude/skills/finish-milestone/`, this file |

### M1
| Change | Why | Where |
|---|---|---|
| Fallback 2 is now a scheduled job on the Mac (`launchd`), not a GitHub self-hosted runner | **Corrects Review 2.** GitHub advises against self-hosted runners on public repos: a stranger's pull request could run code on your computer | ROADMAP M1, PLAN §4, `store-check.md` |
| Spikes run with plain Node (`node spike.ts`), no install before M2; a store that needs a real browser scores lower | Node 26 runs TypeScript and has `fetch` built in; M2's project skeleton doesn't exist yet | ROADMAP M1 |
| Spike workflow runs on push to a `spike/...` branch; print no secrets | A manual "Run workflow" button only appears once the file is on `main`; Actions output in a public repo is public | ROADMAP M1 |
| Check for Shopify's `/products.json` | Many small shops run on Shopify, which lists per-size availability as JSON; still subject to robots.txt and terms | `store-check.md` |
| Choose stores by a number: in-stock NB styles in men's EU 47 (+ one women's size) | Makes the decision measurable instead of a gut feeling | ROADMAP M1, `store-check.md` |
| **Competitor check added** (was missing from the whole plan) | Nothing found that shows everything in stock in your size across EU stores with alerts; partial overlaps listed. Big-size shops become store candidates | `docs/research/competitors.md`, PLAN §1 |
| **Smoke test of 16 stores** done early | Checks M1 is viable before building on it: big stores block, Boozt (32 NB items in men's EU 47) and Sportland look strong | `store-check.md`, ROADMAP M1 |
| EU trademark search for "SizeScout" done | No conflict found (TMview) | D-018, ROADMAP M0, START-HERE |
| M1 timebox: 2–3 working sessions, hard stop after a week (was "about 2 weeks") | The developer's feedback: Claude's time estimates are far too long when Claude does the work | ROADMAP M1, `store-check.md` |
| CLAUDE.md: Claude does the legwork itself; no padded time estimates | The developer's feedback: Claude kept handing over research it can do, and overestimated time | `CLAUDE.md`, CLAUDE-CODE-GUIDE §10 |
| **Major finding: Zalando and About You block automated reading** (the project's main motivation) | Zalando 403 even for robots.txt; About You drops the connection. Evading blocks: EU legal risk (CJEU C-762/19), fragile, and Claude won't build it. Only route: their cooperation (feeds/permission). Decision gate before M3 | ROADMAP M1, PLAN §4, `store-check.md` |

| **Scraping tools check** (`docs/research/scraping-tools.md`) | The developer asked whether existing tools solve the blocking. Plugins found (Bright Data, Firecrawl, Apify, Olostep, HasData) sell bot-block bypassing → not used. Crawlee: good TS fit, but too much for 3–5 JSON stores; revisit past ~5 stores. Python tools (Crawl4AI, Scrapling) rejected: wrong language, Scrapling's stealth is evasion. Plan: `fetch` + Zod + a small polite-fetch helper | `scraping-tools.md` |
| The blocking problem is wider than Zalando/About You: **Sports Direct** (Akamai), NB official, BSTN, 43einhalb too. Sports Direct has an official affiliate program with a product feed (Partnerize) → added to the messages | The developer pointed out Sports Direct and other key shops are also closed | `scraping-tools.md`, `store-check.md`, PROGRESS |
| Using the developer's own Chrome (Claude in Chrome) to read blocked stores: **one-off research yes, regular collection no** | The developer asked. Regular collection through a real browser is disguised automated access (same legal risk), puts the developer's account and home IP at risk, needs the Mac awake, and is slow and costly | `scraping-tools.md` §6 |
| **About You re-check: answers 200** to an honest script (robots.txt allows category and product pages). Products load by JavaScript. Re-test in M1 instead of excluding | New evidence vs. the smoke test | `store-check.md` |

### M2
| Change | Why | Where |
|---|---|---|
| Pin TypeScript **6.0.x** | `typescript@latest` is now 7.0.2, but typescript-eslint 8.74 and eslint-config-next 16.5 only accept TypeScript `<6.1`; a plain install would break linting | PLAN §5, ROADMAP M2 |
| Vercel + Node 26 confirmed | Closes the Review 1 open item: Vercel lists Node 26.x, its default for new projects | PLAN §5, Review 1 open list |
| Checked, no change: Next.js 16.5, Turborepo 2.11, Tailwind 4.3, ESLint 10 (eslint-config-next accepts ≥9), Vitest 5.1, Husky 9, lint-staged 17, Zod 4.6; Next.js needs Node ≥20.9 | Current versions on npm, 2026-12-07 | — |

### M3–M8 (quick pass)
| Change | Why | Where |
|---|---|---|
| M3: no change. Drizzle v1 is still a release candidate (1.0.0-rc.6; stable 0.45.4), so the "pick at start of M3" note stands | Checked npm 2026-12-07 | — |
| M4: note that GitHub switches off scheduled workflows in a public repo after 60 days without commits | A quiet repo would silently stop collecting; the 12-hour warning catches it | ROADMAP M4 |
| M4: price history saves a row only when price or stock changes | Saving every run for every size fills Supabase's 500 MB free database fast | ROADMAP M4 |
| M5: apply to Sports Direct (Partnerize) and re-contact Zalando / About You once the preview is live | Affiliate networks approve live sites; links the feed route to the roadmap | ROADMAP M5 |
| M6: privacy policy moved here from M7; Resend EU region | Accounts store email addresses (personal data) from M6, before launch | ROADMAP M6/M7 |
| M8: no change (Expo SDK 58 current; development build for push already in plan) | Checked npm 2026-12-07 | — |
| Message contacts checked: `affiliate@zalando.de` is the Lounge/Privé (outlet) contact; About You's only official address is its creator program (`affiliate.creator@aboutyou.com`); Sports Direct has no email, only Partnerize | The developer asked whether the addresses were right; the first draft was partly wrong | `feed-requests.md` |

**Walkthrough finished 2026-12-07.** Still to discuss: the developer's own skills/mods, and other missing things.

---

## Review 2 — 2026-12-07 (second kit review before M0)

A clean chat read this file first, checked that every Review 1 change was really applied (all were), then reviewed the plan for gaps and doability. Only new findings were raised; nothing from Review 1's "rejected" list was re-suggested.

### Changed
| Change | Why | Where |
|---|---|---|
| Connect to Supabase through the pooler (session mode for collectors/migrations, transaction mode + `prepare: false` for Vercel) | The direct address is IPv6-only; GitHub Actions has only IPv4, so the collectors couldn't reach the database | D-015, PLAN §5, ROADMAP M3 |
| Supabase in Frankfurt, Vercel function region `fra1` | Vercel defaults to `iad1` (Washington, D.C.): every query would cross the Atlantic | D-015, PLAN §5, ROADMAP M2 |
| Separate dev + prod Supabase projects; PGlite for tests; prod migrations by hand after merge | One database for everything meant learning mistakes hit the live site; the required "user A can't see user B" tests had no database to run on, also in CI | D-014, PLAN §9/§14, ROADMAP M3/M6 |
| M2: decide where `.env` files live; list every setting in `turbo.json` | Next.js only reads `.env*` from `apps/web`; Turborepo 2's strict mode hides unlisted settings from tasks | PLAN §5, ROADMAP M2 |
| M1: about 2-week timebox; fallbacks if a store blocks GitHub Actions (feed → self-hosted runner on the Mac → drop the store); check whether a feed requires affiliate links | "Done when" required GitHub Actions to work, with no next step if it didn't. Affiliate links make the site commercial, which Vercel's free plan doesn't allow | ROADMAP M1, `docs/research/store-check.md`, PLAN §4/§14 |
| Search = brand + men's/women's + size; model is an optional filter (M4). Model list with matching rules per brand; unmatched styles "unassigned" | Nothing said how a style code gets linked to a model, so M3's model search couldn't work. People with rare sizes usually ask "what's in my size?" | D-016, PLAN §1/§2/§4, ROADMAP M3/M4, CLAUDE.md |
| M5: public preview of the search-only site, feedback in `docs/research/feedback.md` | No real users before M7; no accounts yet means no personal data to protect | ROADMAP M5 |
| `rm -rf`, `rm -fr`, `git reset --hard` moved from "deny" to "ask" | Deny blocked normal clean-ups (`rm -rf .next`) and pushed Claude toward workarounds the rule doesn't catch. Docs: rules are checked deny → ask → allow | `.claude/settings.json`, CLAUDE-CODE-GUIDE §7 |
| Root `.gitignore` added to the kit | The first commit (M0) goes to a public repo, but a root `.gitignore` wouldn't appear until M2. Finder adds `.DS_Store` files | `.gitignore`, PLAN §6, START-HERE |
| START-HERE step 3: rename the kit folder instead of copying it | No risk of leaving the hidden `.claude` folder or `.gitignore` behind | START-HERE, ROADMAP M0 |

### Looked at and rejected (keep as is)
| Suggestion | Why not |
|---|---|
| One slice per milestone written by the developer, Claude reviews it | The developer's choice: Claude implements by default, the developer leads and reviews (D-017, CLAUDE.md). Don't re-suggest unless the developer brings it up |
| `.gitignore` entry for `.claude/settings.local.json` | Not needed: Claude Code adds it to the computer-wide git ignore list itself when it first writes the file (settings docs). **Reversed 2026-12-07** (see Pre-commit check) |

### Open — check later
| What | When |
|---|---|
| postgres.js may send several queries at once ("pipelining") through the transaction pooler; a secondary source says Supabase warns this can hang queries. If the website sees odd database errors, try the session pooler | M3, when the website first queries the database |
| Where `.env` files live (one per package, or one shared file loaded with `@next/env` / Node's `--env-file`) | M2 plan |

### Sources used
- Supabase: [IPv4/IPv6 compatibility](https://supabase.com/docs/guides/troubleshooting/supabase--your-network-ipv4-and-ipv6-compatibility-cHe3BP), [connection strings](https://supabase.com/docs/reference/postgres/connection-strings), [disabling prepared statements](https://supabase.com/docs/guides/troubleshooting/disabling-prepared-statements-qL8lEL), [pricing: 2 free active projects](https://supabase.com/pricing)
- Drizzle: [connect Supabase](https://orm.drizzle.team/docs/connect-supabase), [PGlite](https://orm.drizzle.team/docs/connect-pglite)
- [Turborepo environment variables](https://turborepo.dev/docs/crafting-your-repository/using-environment-variables), [turbo.json `envMode`](https://turborepo.com/docs/reference/configuration)
- Next.js: [environment variables](https://nextjs.org/docs/app/guides/environment-variables)
- [Vercel function regions](https://vercel.com/docs/functions/configuring-functions/region)
- Claude Code: [permissions](https://code.claude.com/docs/en/permissions), [settings](https://code.claude.com/docs/en/settings)

---

## Review 1 — 2026-12-07 (kit review before M0)

A clean chat reviewed the whole kit (docs + `.claude`) against current docs. Facts were checked against official sources (listed at the end).

### Changed

**`.claude` setup**
| Change | Why | Files |
|---|---|---|
| Skill `/status` renamed to `/next` | A project skill with the same name as a built-in command replaces it; `/status` is a built-in (version, model, account) | `.claude/skills/next/`, all docs |
| `Bash(git branch:*)` → only `git branch` and `git branch --show-current` | The old rule also allowed `git branch -D` (delete) without asking, against the "ask before deleting branches" rule | `.claude/settings.json` |
| `Bash(pnpm --filter:*)` → only `check`, `lint`, `typecheck`, `test`, `build` per package | The old rule also allowed `pnpm --filter x add <pkg>` (new dependency without asking) and `pnpm --filter x exec <anything>` | `.claude/settings.json` |
| Added `$schema`; removed `MultiEdit` from hook matchers | Editor validation; `MultiEdit` is a legacy tool name | `.claude/settings.json` |
| protect-files hook: unreadable input now blocks (exit 2) instead of crashing | A crash exits with code 1, which Claude Code treats as "allow", so the guard would fail open | `.claude/hooks/protect-files.mjs` |
| format-file hook: unreadable input is skipped with a message | Never crash on an optional step | `.claude/hooks/format-file.mjs` |
| collector-builder works in two runs (investigate → stop; resume to build). `/new-store` gets approval between them | A subagent can't pause mid-run to wait for the user, so "report before building" never actually stopped it | `.claude/agents/collector-builder.md`, `.claude/skills/new-store/SKILL.md` |
| ui-designer and test-writer: "wait/ask" → "stop and report" | Same reason | `.claude/agents/ui-designer.md`, `.claude/agents/test-writer.md` |

**Plan, roadmap and docs**
| Change | Why | Where |
|---|---|---|
| START-HERE step 2: no corepack; pnpm already installed via Homebrew; pin versions in M2 | Node 25+ no longer ships corepack (this machine: Node 26.5, pnpm 12.26) | `START-HERE.md`, D-013 |
| Public repo | Free branch protection only exists for public repos; portfolio value | D-008, ROADMAP M0/M2 |
| Authorization in code + RLS on with no public rules | Drizzle connects as a role that skips RLS, so the old M6 item ("RLS keeps users to their own alerts") was false | D-009, CLAUDE.md code rules, ROADMAP M3/M6 |
| Login emails through Resend; domain moved from M7 to M6 | Supabase's built-in email only reaches your own team | D-010, ROADMAP M6/M7, PLAN §14 |
| New Supabase API keys | Old `anon`/`service_role` keys are being retired | D-011, PLAN §5 notes |
| Dependabot (not "Renovate or Dependabot"), moved to M7 | An open "X or Y" isn't a decision; less noise before launch | D-012, PLAN §9 |
| No `packages/config`; Supabase/Drizzle setup moved from M2 to M3 | Less monorepo friction; M2 had nothing to migrate | D-013, PLAN §6, ROADMAP M2/M3 |
| Data model: model → style/colorway → offer | A style code is one colorway, but people search by model; matching by style code alone can't group them | PLAN §4, ROADMAP M3 |
| Men's/women's in search; "checked X hours ago" on results | NB men's/women's sizes differ; stock is up to 6 hours old | PLAN §2, ROADMAP M3 |
| M1: style-code column, terms-of-service check, run spikes from GitHub Actions too | Cloud servers often get blocked where a laptop doesn't | `docs/research/store-check.md`, ROADMAP M1 |
| M4: cron on an odd minute; alert on "no successful run in 12h" | GitHub may delay or drop scheduled runs at busy times; a silent stop looks like "no stock" | ROADMAP M4 |
| M8: development build for push notifications | Expo Go can't receive push since SDK 53 | ROADMAP M8, PLAN §5 notes |
| Version notes added (Node 26, Next.js 16, Supabase keys, Drizzle v1 status, Zod 4, Tailwind 4, Expo) | Older tutorials get these wrong | PLAN §5 |
| Vercel non-commercial limit and Supabase free-plan limits noted | Affiliate links (M9) count as commercial; free projects pause and have no backups | PLAN §14, ROADMAP M9 |
| This file + a CLAUDE.md rule to read it before suggesting plan changes | So new chats don't re-suggest settled things | `docs/PLAN-CHANGES.md`, `CLAUDE.md`, START-HERE step 1 |

### Looked at and rejected (keep as is)
| Suggestion | Why not |
|---|---|
| Replace ESLint + Prettier with Biome | ESLint has the Next.js/React rules (`eslint-config-next`) and is what employers use. Biome is fine, but not better enough to switch |
| Drop Turborepo, use plain pnpm scripts | Tiny setup cost, caching helps CI, common in job listings, and the shadcn command-line tool sets it up |
| Drop the monorepo until the phone app | The collectors already need to share code with the website; D-002 stands |
| Drop the format-file hook (since Husky also formats) | It's the official docs' own example, silent until Prettier exists, and keeps Claude's edits formatted immediately |
| Cut the agents/skills down to a minimum | They're well written and cost almost nothing until used. `code-reviewer` overlaps the built-in `/code-review`, but adds project rules and a "learning point" |
| Rewrite `:*` permission rules to the `Bash(x *)` form | Both are valid per the docs; no benefit |
| Change the `Read(./**/.env…)` deny patterns | They work together with the protect-files hook; no evidence they fail |
| Use Renovate instead of Dependabot | More configuration for no gain at this size |
| Switch to email-code login now | Parked in ROADMAP → Idea parking lot, decide at M6 |

### Withdrawn findings (the review got these wrong at first)
- "protect-files blocks `.env.example`": false, it's explicitly allowed (tested).
- "`/wrap-up` lacks `disable-model-invocation`": false, it already had it.

### Open — check later
| What | When |
|---|---|
| Drizzle v1 final or still a release candidate? Pick v1 or 0.x | Start of M3 |
| Supabase's exact free-plan email/rate limits (sources disagree on numbers) | M6 |
| Whether `Bash(pnpm --filter * test)` style rules match as expected (wildcard in the middle is documented, not yet tried here) | First time Claude runs a per-package script in M2; if it still asks, adjust the rule |
| ~~Vercel's supported Node versions match `.nvmrc` (26)~~ **Resolved 2026-12-07:** Vercel lists 26.x (default for new projects) | — |
| ~~GitHub Actions minutes and IP blocking per store~~ **Resolved 2026-12-07 (M1):** Boozt's Cloudflare bot check refuses GitHub Actions (8 of 10 runs), so it runs as a Mac job (D-007); Overkill, Sportland and eapavi.lv answer Actions. A spike run takes about a minute, and a public repo pays nothing for Actions minutes (D-008) | — |

### Sources used
- Claude Code docs: [hooks](https://code.claude.com/docs/en/hooks.md), [hooks guide](https://code.claude.com/docs/en/hooks-guide.md), [skills](https://code.claude.com/docs/en/skills.md), [subagents](https://code.claude.com/docs/en/sub-agents.md), [commands](https://code.claude.com/docs/en/commands.md), [permissions](https://code.claude.com/docs/en/permissions.md), [settings](https://code.claude.com/docs/en/settings.md)
- [Node.js stops shipping corepack](https://socket.dev/blog/node-js-tsc-votes-to-stop-distributing-corepack), [Node release schedule](https://nodejs.org/en/blog/announcements/evolving-the-nodejs-release-schedule)
- [Next.js 16 upgrade guide](https://nextjs.org/docs/app/guides/upgrading/version-16)
- Supabase: [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp), [rate limits](https://supabase.com/docs/guides/platform/rate-limits), [new API keys](https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys), [project pausing](https://supabase.com/docs/guides/platform/free-project-pausing)
- RLS and ORMs: [Drizzle RLS](https://orm.drizzle.team/docs/rls), [ORMs bypass Supabase RLS](https://www.guardlayer.io/blog/orm-bypasses-supabase-rls); [Drizzle v1 upgrade](https://orm.drizzle.team/docs/upgrade-v1)
- GitHub: [rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets), [Actions limits](https://docs.github.com/en/actions/reference/usage-limits-billing-and-administration)
- [Expo push FAQ](https://docs.expo.dev/push-notifications/faq/), [Vercel fair use](https://vercel.com/docs/limits/fair-use-guidelines), [Resend limits](https://resend.com/docs/knowledge-base/account-quotas-and-limits), [shadcn monorepo](https://ui.shadcn.com/docs/monorepo)
