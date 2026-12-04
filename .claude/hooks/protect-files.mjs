// PreToolUse hook (Edit | Write | MultiEdit | NotebookEdit)
// Blocks edits to files that must never be changed by hand.

import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { deny, projectDir, readInput, relativePath } from './lib.mjs';

const input = await readInput();
const filePath = input.tool_input?.file_path ?? input.tool_input?.notebook_path;
if (!filePath) process.exit(0);

const rel = relativePath(input, filePath);
const name = path.posix.basename(rel);

// 1. Secrets: real env files and keys/certificates.
if ((name === '.env' || name.startsWith('.env.')) && name !== '.env.example') {
  deny(`"${rel}" holds secrets and is protected. Edit .env.example instead and tell the user which variables to set locally.`);
}
if (/\.(pem|key|p12|jks)$/i.test(name)) {
  deny(`"${rel}" looks like a key/certificate and is protected.`);
}

// 2. Generated code: regenerate instead of editing.
if (rel.startsWith('frontend/src/api/generated/')) {
  deny('Generated API client. Change the backend contract and run `pnpm api:generate` (see /sync-api).');
}
if (rel === 'docs/api/openapi.json') {
  deny('Generated API contract. Change the backend controllers/DTOs and run `./mvnw verify` to regenerate it.');
}

// 3. Lockfiles: change them via the package manager.
if (name === 'pnpm-lock.yaml' || name === 'package-lock.json') {
  deny(`"${name}" is managed by the package manager. Use pnpm add/remove/install.`);
}

// 4. Committed Flyway migrations are immutable.
if (/\/db\/migration\/V[^/]+\.sql$/.test(rel)) {
  let tracked = false;
  try {
    execFileSync('git', ['ls-files', '--error-unmatch', rel], { cwd: projectDir(input), stdio: 'ignore' });
    tracked = true;
  } catch {
    // not tracked by git yet → new migration, editing is fine
  }
  if (tracked) {
    deny(`"${rel}" is a committed migration and must not change. Create a new migration instead (see /new-migration).`);
  }
}

process.exit(0);
