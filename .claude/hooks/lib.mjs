// Shared helpers for Claude Code hooks.
// Hooks receive a JSON payload on stdin and answer via exit code / stdout JSON.
// Docs: https://docs.claude.com/en/docs/claude-code/hooks

import path from 'node:path';

/** Read and parse the JSON payload Claude Code sends on stdin. */
export async function readInput() {
  let raw = '';
  for await (const chunk of process.stdin) raw += chunk;
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

/** Project root: provided by Claude Code, falls back to the current directory. */
export function projectDir(input) {
  return process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
}

/** Path relative to the project root, always with forward slashes. */
export function relativePath(input, filePath) {
  const rel = path.relative(projectDir(input), path.resolve(projectDir(input), filePath));
  return rel.split(path.sep).join('/');
}

/** Block the tool call. The reason is shown to Claude so it can adjust. */
export function deny(reason) {
  respond('deny', reason);
}

/** Ask the human to confirm the tool call. */
export function ask(reason) {
  respond('ask', reason);
}

function respond(decision, reason) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: decision,
        permissionDecisionReason: reason,
      },
    }),
  );
  process.exit(0);
}
