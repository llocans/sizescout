---
name: next
description: Shows where the SizeScout project stands and what to do next — current milestone, open work, unfinished threads, and the next big step. Use at the start of a session or when the user asks "where are we" / "what's next".
---

Give a short status briefing. Read only what's needed:

1. `docs/PROGRESS.md` — the "Now" and "Open threads" sections, and the latest 2 session log entries.
2. `docs/ROADMAP.md` — the current milestone's checklist, and the name of the next milestone.
3. The current milestone plan in `docs/plans/` if one exists (just the slice list and which are done).
4. `git status --short` and `git branch --show-current`.
5. If the `gh` command is available: `gh issue list --limit 10` and `gh pr list --limit 5`.

Then answer in this format, plain language, max ~15 lines:

**Milestone:** M<n> — <name> (<x> of <y> items done)
**Last time:** one line
**Right now:** current branch, uncommitted changes or open pull requests, if any
**Unfinished:** open threads, if any
**Next step:** the single most sensible next action, as a concrete suggestion (e.g. "Slice 3: add price sorting — issue #15")
**Coming up:** the next big milestone and what it's about, in one line

Signposts to add when they apply:
- All items of the current milestone are done → suggest `/finish-milestone`.
- A milestone is finished and the next has no plan → suggest switching to plan mode and running `/plan-milestone M<n+1>`.
- Uncommitted work or on `main` with changes → mention it first.
- The last session log entry is old or missing → suggest `/wrap-up` at the end of this session.

Don't start any work. Just brief and suggest.
