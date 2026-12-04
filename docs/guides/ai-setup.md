# How the AI setup works

This project is configured so that Claude Code follows the same rules a senior developer would.
Everything lives in plain Markdown/JSON files — you can read and change all of it.

## The big picture

```
CLAUDE.md                 ← 1. Always read first: what the project is, commands, non-negotiables
.claude/
├── rules/                ← 2. Coding rules (loaded automatically)
├── agents/               ← 3. Specialists Claude can delegate to
├── skills/               ← 4. Step-by-step recipes you trigger with /name
├── hooks/                ← 5. Scripts that run automatically and enforce safety
└── settings.json         ← wires the hooks + permissions
```

## 1. `CLAUDE.md` — the briefing
Loaded at the start of every session. It is short on purpose: project map, commands, how work is done and the non-negotiable rules.
Your personal preferences (not for the team) go in `CLAUDE.local.md` (git-ignored by Claude Code) or `~/.claude/CLAUDE.md`.

## 2. Rules — `.claude/rules/*.md`
Each file covers one topic. Files **without** a `paths:` header are always loaded; files **with** one load only when Claude works on matching files (saves context).

| File | Loaded | Covers |
|---|---|---|
| `general.md` | always | Principles, naming, comments, dependencies, definition of done |
| `git.md` | always | Branches, Conventional Commits, PRs |
| `security.md` | always | Secrets, auth, validation, headers, logging |
| `testing.md` | always | Test pyramid, coverage, how to write tests |
| `documentation.md` | always | Specs, ADRs, docs style |
| `backend-java.md` | `backend/**` | Package structure, layers, Java style, JPA, transactions |
| `backend-api.md` | `backend/**`, `frontend/src/api/**` | URLs, status codes, JSON, pagination, Problem Details, OpenAPI |
| `database.md` | migrations + Java | Flyway naming, column standards, constraints, indexes |
| `frontend-react.md` | `frontend/**` | Folder structure, TS, components, state, data fetching, forms |
| `frontend-styling.md` | `frontend/**` | Design tokens, typography, spacing, dark mode, a11y, i18n |
| `docker-ci.md` | Docker / CI files | Images, compose, GitHub Actions |

**To change a rule:** edit the file. If it is a real decision (not a typo), write an ADR too (`/new-adr`).

## 3. Agents — `.claude/agents/*.md`
Specialists with their own instructions and a limited set of tools. Claude delegates to them automatically when the task matches their description, or you ask directly: *"use the security-reviewer agent on this branch"*.

| Agent | Role | Can edit code? |
|---|---|---|
| `architect` | Specs, plans, ADRs | Docs only |
| `backend-dev` | Java/Spring implementation | Yes |
| `frontend-dev` | React implementation | Yes |
| `db-migration` | Schema + Flyway migrations | Yes |
| `ui-designer` | Design system, UI, accessibility | Yes |
| `test-writer` | Tests at every layer | Yes |
| `debugger` | Root cause + fix + regression test | Yes |
| `devops` | Docker, CI, env config | Yes |
| `docs-writer` | README, guides, specs | Docs only |
| `code-reviewer` | Reviews diffs | **No** (read-only) |
| `security-reviewer` | Security audit | **No** (read-only) |

Reviewers are read-only on purpose: they report, and the developer agent fixes.

## 4. Skills — `.claude/skills/<name>/SKILL.md`
Recipes for recurring tasks. Type `/name` followed by the details.

| Skill | Example | What it does |
|---|---|---|
| `/new-feature` | `/new-feature tasks inside a project` | Spec → plan → **your approval** → implementation → tests → review |
| `/fix-bug` | `/fix-bug login loops after token expires` | Reproduce → failing test → root cause → fix → verify |
| `/new-migration` | `/new-migration add due_date to tasks` | Creates a correctly named, safe Flyway migration |
| `/new-component` | `/new-component StatusBadge projects` | Component with tokens, i18n, a11y and a test |
| `/sync-api` | `/sync-api` | Regenerates the frontend API client from the backend |
| `/new-adr` | `/new-adr use Redis for caching` | Writes an ADR |
| `/init-project` | `/init-project acme-crm com.acme.crm` | Renames the boilerplate into a new project (run once after cloning) |

Claude may also use a skill on its own when your request matches it (except `/init-project`, which only you can start).

## 5. Hooks — `.claude/hooks/`
Small Node scripts that Claude Code runs automatically around tool calls. They **enforce** rules instead of just asking nicely.

| Hook | When | What it does |
|---|---|---|
| `protect-files.mjs` | Before editing a file | **Blocks** edits to `.env`, keys, the generated API client, lockfiles and committed migrations |
| `guard-commands.mjs` | Before a shell command | **Blocks** `rm -rf /`, force push, `--no-verify`, `DROP TABLE`... **Asks you** before `git reset --hard`, `docker compose down -v`, `git push`... |
| `format-file.mjs` | After editing a file | Runs Prettier on frontend files (Java is formatted by Spotless at commit time) |

Test them: `node --test .claude/hooks/hooks.test.mjs`.
To add a blocked/confirmed command, add a line to the `BLOCKED` or `CONFIRM` list in `guard-commands.mjs` and a case in the test.

## 6. `settings.json`
- **permissions.allow:** commands Claude can run without asking (tests, builds, read-only git).
- **permissions.deny:** files Claude can never read (`.env`, keys).
- **hooks:** connects the scripts above to the right moments.

Personal overrides go in `.claude/settings.local.json` (git-ignored).
