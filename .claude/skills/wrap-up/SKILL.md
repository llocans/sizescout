---
name: wrap-up
description: End-of-session routine for SizeScout — updates PROGRESS.md (status + session log), roadmap checkboxes and decisions, and suggests a commit. Use when the user is stopping for now.
disable-model-invocation: true
---

Wrap up this session.

1. Look at what happened: this conversation, `git status --short`, `git log --oneline -10`, and the current branch.
2. Update `docs/PROGRESS.md`:
   - **Now:** milestone, status, the single next step, blockers
   - **Open threads:** add anything started but not finished, remove what's resolved
   - **Session log:** add an entry at the top: `### <today's date> — <short title>` with 3–6 lines covering what was done, anything learned or decided, and what's next. Keep it short.
   - Keep the log tidy: if it has more than ~15 entries, move the oldest into `docs/archive/progress-log.md`.
3. `docs/ROADMAP.md`: tick items that are now really done **and merged**. Add any new ideas from this session to the Idea parking lot.
4. `docs/DECISIONS.md`: add entries for decisions made this session, if any.
5. Show the user a short summary of what you updated.
6. If there's uncommitted work: suggest a commit message (Conventional Commits) and ask whether to commit. Never commit on `main`; if on `main`, suggest a branch first. Ask before pushing.
7. Last line: the next step, so tomorrow starts fast.
