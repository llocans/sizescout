---
name: finish-milestone
description: Closes the current SizeScout milestone — verifies every done-when item, runs checks and a review, writes a learning note, updates the roadmap, and points to the next milestone. Use when all slices of a milestone seem done.
disable-model-invocation: true
---

Close the current milestone (see `docs/PROGRESS.md` → Now).

1. **Verify, don't assume.** Go through the milestone's "Done when" list in `docs/ROADMAP.md` and its plan in `docs/plans/`. For each item, check the actual evidence (code, merged pull requests, tests, the running site). Mark each ✅ or ❌ with one line of evidence.
   - If anything is ❌, stop here: list what's missing and suggest how to finish it.
2. Run `/check`. Make sure `main` is clean and all milestone pull requests are merged (`gh pr list`).
3. **Learning note.** Ask the user 3 short questions:
   - What was the hardest part?
   - What's one thing you'd do differently?
   - Which concept from this milestone do you want to understand better?
   Then add an entry to `docs/LEARNING.md` using its template, combining their answers with a plain-language list of the concepts this milestone introduced and one decision they could defend in an interview.
4. **Improvement check (light).** Read `docs/PLAN-CHANGES.md` first, so you don't re-suggest something already rejected. Then suggest **at most 3** improvements to the code, the plan or the `.claude` setup. Each one must come from a real problem seen in *this* milestone (a bug that slipped through, something slow or confusing, the same mistake twice), not from general best practice. For each: the problem, the smallest fix, and what it costs. Don't propose new tools, layers or abstractions for a problem that hasn't happened yet. "Nothing worth changing" is a fine answer. Ask which to apply; record applied and declined ones in `docs/PLAN-CHANGES.md`, or park them in the Idea parking lot.
5. **Housekeeping**
   - `docs/ROADMAP.md`: tick the milestone's items; review the Idea parking lot with the user (move items to a future milestone, or drop them).
   - `docs/PROGRESS.md`: Now → next milestone, status "not started", next step: "plan mode → /plan-milestone M<n+1>". Add a session log entry.
   - Suggest a git tag for meaningful milestones (e.g. `v0.3.0` after M3, `v1.0.0` at launch).
6. **Look ahead.** In 3–5 lines: what the next milestone is about, what's new or hard in it, and anything worth preparing (accounts, decisions, reading). If the next milestone is M3, M6 or M8 (new database, accounts, phone app), also suggest a full plan review in a fresh chat with the prompt at the top of `docs/PLAN-CHANGES.md`.
7. Suggest the commit `docs: finish M<n>` and ask before committing.
