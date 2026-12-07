#!/usr/bin/env node
// PostToolUse hook for Edit / Write.
// Formats the file Claude just changed with Prettier, so code style is always consistent.
// Never blocks anything: if Prettier isn't installed yet (before M2) or fails, it quietly does nothing.
// Real checks (lint, types, tests) run in /check, before commits (Husky) and in CI.

import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { extname, join, relative, resolve } from "node:path";

const FORMATTABLE = new Set([
  ".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs",
  ".json", ".md", ".css", ".yml", ".yaml",
]);

const chunks = [];
for await (const chunk of process.stdin) chunks.push(chunk);
let input;
try {
  input = JSON.parse(Buffer.concat(chunks).toString() || "{}");
} catch (error) {
  // Formatting is optional, so never fail an edit over it; just say why it was skipped.
  process.stderr.write(`format-file hook skipped: unreadable input (${error.message})\n`);
  process.exit(0);
}

const filePath = input.tool_input?.file_path;
if (!filePath) process.exit(0);

const root = process.env.CLAUDE_PROJECT_DIR ?? input.cwd ?? process.cwd();
const absolute = resolve(root, filePath);

const outsideProject = relative(root, absolute).startsWith("..");
if (outsideProject || !existsSync(absolute) || !FORMATTABLE.has(extname(absolute))) {
  process.exit(0);
}

const prettier = join(root, "node_modules", ".bin", "prettier");
if (!existsSync(prettier)) process.exit(0);

spawnSync(prettier, ["--write", "--log-level", "warn", absolute], { cwd: root, stdio: "ignore" });
process.exit(0);
