---
name: plan-milestone
description: Turns a milestone from docs/ROADMAP.md into a detailed plan file with small slices and GitHub issues. Use at the start of every milestone, ideally in plan mode. Argument is the milestone id, e.g. M3.
argument-hint: M<number>
disable-model-invocation: true
---

Plan milestone **$ARGUMENTS** for SizeScout.

## 1. Gather context
- `docs/ROADMAP.md` — the section for $ARGUMENTS (goal, checklist, done-when)
- `docs/PLAN.md` — only the sections that matter for this milestone
- `docs/DECISIONS.md` and `docs/PROGRESS.md` (Now + Open threads)
- The plan of the previous milestone in `docs/plans/`, if it exists, for lessons and leftovers
- The current code in the areas this milestone touches

If anything important is unclear (a choice only the user can make), ask before writing the plan. Maximum 3 questions, each with a recommended answer.

## 2. Write the plan
Use the structure from `docs/plans/_TEMPLATE.md`. Requirements:
- **Slices** are small (one or two sessions each), ordered so the project works after every slice, and the riskiest or most uncertain part comes first.
- Each slice lists what, files/areas, tests and done-when.
- Include "New things to learn here": each new concept in one plain line.
- Include risks and what's out of scope.
- Recommend which slices suit which agent (`test-writer`, `ui-designer`, `collector-builder`), and where `code-reviewer` should run.

Present the plan and wait for the user's approval. If in plan mode, present it as the plan to approve.

## 3. After approval
1. Save as `docs/plans/$ARGUMENTS-<short-name>.md`.
2. If `gh` is available, create one GitHub issue per slice (title: `[$ARGUMENTS] <slice name>`, body: the slice details, label: the milestone id). Ask before creating them the first time. Write the issue numbers back into the plan file.
3. Add any new decisions to `docs/DECISIONS.md`.
4. Update `docs/PROGRESS.md` → Now: milestone $ARGUMENTS, status "in progress", next step: slice 1.
5. Suggest a commit: `docs: plan $ARGUMENTS`.
6. Tell the user which slice to start with, and remind them to start a fresh chat for it.
