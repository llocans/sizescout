#!/usr/bin/env node
// SessionStart hook.
// Whatever this script prints is added to Claude's context at the start of a chat,
// so Claude always knows the current milestone and git state without reading files.

import { existsSync, readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { join } from "node:path";

const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const lines = [];

// 1. The "## Now" section of docs/PROGRESS.md
const progressPath = join(root, "docs", "PROGRESS.md");
if (existsSync(progressPath)) {
  const text = readFileSync(progressPath, "utf8");
  const now = text.match(/## Now\s*\n([\s\S]*?)(?=\n## |\s*$)/);
  if (now) {
    lines.push("Project status (from docs/PROGRESS.md):", now[1].trim());
  }
}

// 2. Git branch and uncommitted changes
function git(args) {
  try {
    return execSync(`git ${args}`, { cwd: root, stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim();
  } catch {
    return null; // not a git repo yet, or git missing
  }
}

const branch = git("branch --show-current");
if (branch !== null) {
  const changes = git("status --porcelain") ?? "";
  const count = changes.split("\n").filter(Boolean).length;
  lines.push(`Git: on branch "${branch || "(detached)"}", ${count} uncommitted file(s).`);
  if (branch === "main" || branch === "master") {
    lines.push("Reminder: create a branch before changing files (never commit directly to main).");
  }
}

if (lines.length > 0) {
  console.log(lines.join("\n"));
}
