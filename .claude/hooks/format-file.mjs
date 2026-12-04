// PostToolUse hook (Edit | Write | MultiEdit)
// Formats the file Claude just changed so code is always in the project style.
// - Frontend files → Prettier (only once frontend dependencies are installed).
// - Java files are formatted by Spotless in the pre-commit hook / `./mvnw spotless:apply`
//   (too slow to run after every single edit).
// Never blocks: formatting problems are reported by lint/CI instead.

import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { projectDir, readInput, relativePath } from './lib.mjs';

const input = await readInput();
const filePath = input.tool_input?.file_path;
if (!filePath) process.exit(0);

const root = projectDir(input);
const rel = relativePath(input, filePath);

const PRETTIER_EXT = /\.(ts|tsx|js|jsx|mjs|cjs|json|css|html|md|yml|yaml)$/i;

if (rel.startsWith('frontend/') && PRETTIER_EXT.test(rel) && !rel.startsWith('frontend/src/api/generated/')) {
  const prettier = path.join(root, 'frontend', 'node_modules', 'prettier', 'bin', 'prettier.cjs');
  if (existsSync(prettier)) {
    spawnSync(process.execPath, [prettier, '--write', '--log-level', 'warn', path.join(root, rel)], {
      cwd: path.join(root, 'frontend'),
      stdio: 'ignore',
      timeout: 20_000,
    });
  }
}

process.exit(0);
