// PreToolUse hook (Bash | PowerShell)
// Blocks destructive commands and asks for confirmation on risky ones.

import { ask, deny, readInput } from './lib.mjs';

const input = await readInput();
const command = String(input.tool_input?.command ?? '');
if (!command) process.exit(0);

/** Always blocked: irreversible or bypasses project safeguards. */
const BLOCKED = [
  { re: /\brm\s+-[a-z]*(rf|fr)[a-z]*\s+(\/|~\/?|\*|\.\/?)(\s|$)/i, why: 'Recursive delete of root/home/current directory.' },
  { re: /Remove-Item\b.*-Recurse.*\s(\/|\\|~|C:\\?)(\s|$)/i, why: 'Recursive delete of a root/home directory.' },
  { re: /\bgit\s+push\b.*(\s--force(?!-with-lease)|\s-f\b)/i, why: 'Force push rewrites shared history. Use --force-with-lease on your own branch only.' },
  { re: /\bgit\s+push\b(?=.*--force-with-lease)(?=.*\bmain\b)/i, why: 'Never force-push main.' },
  { re: /--no-verify\b/i, why: 'Skipping git hooks bypasses lint, tests and secret scanning. Fix the failing check instead.' },
  { re: /\bDROP\s+(DATABASE|SCHEMA|TABLE)\b/i, why: 'Schema changes go through a Flyway migration, never ad-hoc commands.' },
  { re: /\bTRUNCATE\s+(TABLE\s+)?\w/i, why: 'Mass data deletion is not allowed from the shell.' },
];

/** Allowed only after the human confirms. */
const CONFIRM = [
  { re: /\bgit\s+reset\s+--hard\b/i, why: 'Discards uncommitted work.' },
  { re: /\bgit\s+clean\s+-[a-z]*f/i, why: 'Deletes untracked files.' },
  { re: /\bgit\s+(checkout|restore)\s+(--\s+)?\.(\s|$)/i, why: 'Discards all local changes.' },
  { re: /\bgit\s+branch\s+-D\b/i, why: 'Deletes a branch that may not be merged.' },
  { re: /\bdocker\s+compose\b.*\bdown\b.*(\s-v\b|--volumes)/i, why: 'Deletes Docker volumes (local database data).' },
  { re: /\bdocker\s+(volume\s+(rm|prune)|system\s+prune)\b/i, why: 'Deletes Docker data.' },
  { re: /\brm\s+-[a-z]*r/i, why: 'Recursive delete.' },
  { re: /Remove-Item\b.*-Recurse/i, why: 'Recursive delete.' },
  { re: /\b(cat|type|Get-Content|less|more|head|tail)\b[^|;&]*\.env(?!\.example)\b/i, why: 'Reads a file that may contain secrets.' },
  { re: /\bgit\s+push\b/i, why: 'Publishes commits to the remote.' },
];

for (const { re, why } of BLOCKED) {
  if (re.test(command)) deny(`Blocked by project policy: ${why}`);
}
for (const { re, why } of CONFIRM) {
  if (re.test(command)) ask(`Needs confirmation: ${why}`);
}

process.exit(0);
