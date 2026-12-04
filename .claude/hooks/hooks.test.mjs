// Tests for the Claude Code hooks. Run with: node --test .claude/hooks/hooks.test.mjs
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const hooksDir = path.dirname(fileURLToPath(import.meta.url));
const projectDir = path.resolve(hooksDir, '..', '..');

/** Run a hook with a payload and return its decision: 'deny' | 'ask' | 'allow'. */
function decide(hook, toolInput) {
  const result = spawnSync(process.execPath, [path.join(hooksDir, hook)], {
    input: JSON.stringify({ cwd: projectDir, tool_input: toolInput }),
    env: { ...process.env, CLAUDE_PROJECT_DIR: projectDir },
    encoding: 'utf8',
  });
  assert.equal(result.status, 0, result.stderr);
  if (!result.stdout.trim()) return 'allow';
  return JSON.parse(result.stdout).hookSpecificOutput.permissionDecision;
}

const cmd = (command) => decide('guard-commands.mjs', { command });
const edit = (file_path) => decide('protect-files.mjs', { file_path });

test('guard-commands: blocks destructive commands', () => {
  for (const c of [
    'rm -rf /',
    'rm -rf ~',
    'rm -rf .',
    'git push --force origin feat/x',
    'git push -f',
    'git push --force-with-lease origin main',
    'git commit -m "x" --no-verify',
    'psql -c "DROP TABLE users"',
    'psql -c "truncate projects"',
  ]) {
    assert.equal(cmd(c), 'deny', c);
  }
});

test('guard-commands: asks before risky commands', () => {
  for (const c of [
    'git reset --hard HEAD~1',
    'git clean -fd',
    'git checkout -- .',
    'docker compose down -v',
    'docker volume rm app_pgdata',
    'rm -rf frontend/node_modules',
    'cat .env',
    'git push --force-with-lease origin feat/x',
    'git push origin feat/x',
  ]) {
    assert.equal(cmd(c), 'ask', c);
  }
});

test('guard-commands: allows normal commands', () => {
  for (const c of [
    'git status',
    'git commit -m "feat(project): add archive"',
    './mvnw verify',
    'pnpm test',
    'docker compose up -d',
    'cat .env.example',
    'rm frontend/src/old.ts',
  ]) {
    assert.equal(cmd(c), 'allow', c);
  }
});

test('protect-files: blocks secrets, generated code and lockfiles', () => {
  for (const f of [
    '.env',
    'backend/.env.local',
    'infra/certs/server.key',
    'frontend/src/api/generated/model.ts',
    'docs/api/openapi.json',
    'frontend/pnpm-lock.yaml',
  ]) {
    assert.equal(edit(path.join(projectDir, f)), 'deny', f);
  }
});

test('protect-files: allows normal files and new migrations', () => {
  for (const f of [
    '.env.example',
    'frontend/src/features/projects/pages/ProjectListPage.tsx',
    'backend/src/main/resources/db/migration/V2099_01_01_0000__not_committed_yet.sql',
  ]) {
    assert.equal(edit(path.join(projectDir, f)), 'allow', f);
  }
});
