# ADR 0001 — Baseline stack and conventions

- **Status:** Accepted — Docker, git-hook and scanning details amended by [ADR 0004](0004-containers-ci-and-git-hooks.md)
- **Date:** 2026-12-03

## Context

This repository is a reusable boilerplate for AI-assisted development. Every new project starts as a clone of it, so the skeleton must be fully wired (frontend ↔ backend ↔ database ↔ Docker) and the rules for humans and AI agents must be explicit.

## Decisions

### Repository & tooling
| Topic | Decision |
|---|---|
| Layout | Monorepo: `backend/`, `frontend/`, `infra/`, `docs/`, `.claude/` |
| Runtimes | Java 25 LTS, Node 24 LTS |
| Package manager (FE) | pnpm |
| Build (BE) | Maven (with wrapper) |
| Git | Trunk-based, short-lived branches (`feat/`, `fix/`, `chore/`, `docs/`, `refactor/`), PR to `main`, Conventional Commits enforced by commitlint |
| CI | GitHub Actions: lint, test, build, dependency scan, secret scan, Docker image build |
| Language | Code, comments, commits, docs in English. UI via i18n: `pt-PT` default, `en` |

### Backend
| Topic | Decision |
|---|---|
| Framework | Spring Boot 4.x, virtual threads enabled |
| Architecture | Package-by-feature (`com.example.app.<feature>`), `shared/` for cross-cutting code |
| Persistence | Spring Data JPA / Hibernate, PostgreSQL, Flyway migrations, `ddl-auto=validate` |
| Java style | Records for DTOs, MapStruct for mapping, **no Lombok** |
| API | REST, `/api/v1`, plural kebab-case resources, camelCase JSON, ISO-8601 UTC dates, `page/size/sort` pagination |
| Errors | RFC 9457 Problem Details with a stable `code` field |
| Contract | Code-first: springdoc generates OpenAPI → frontend generates TS types/client |
| Auth | Own JWT: short-lived access token + refresh token in httpOnly cookie, roles |
| Observability | Actuator (health/readiness), Prometheus metrics, structured JSON logs, correlation-id propagated FE → BE |

### Frontend
| Topic | Decision |
|---|---|
| Base | React + TypeScript (strict) + Vite SPA |
| Styling | Tailwind CSS + shadcn/ui, design tokens as CSS variables |
| Routing | React Router v7 (SPA mode) |
| Server state | TanStack Query |
| Client state | Zustand (minimal) |
| Forms | React Hook Form + Zod |
| Extras | i18next (pt-PT/en), dark mode |

### Design system (baseline, swappable per project)
Neutral modern: zinc base + one configurable brand color, Inter (UI) + JetBrains Mono (code), 4px spacing scale, medium radius, subtle shadows. All values live in tokens.

### Quality
| Topic | Decision |
|---|---|
| Tests BE | JUnit 5 + Mockito (unit), Testcontainers PostgreSQL (integration) |
| Tests FE | Vitest + Testing Library + MSW |
| E2E | Playwright for critical flows |
| Coverage | 80% gate on logic (services/hooks/utils); every feature ships tests; every bugfix ships a regression test |
| Lint/format FE | ESLint (typescript-eslint strict) + Prettier |
| Lint/format BE | Spotless (google-java-format) + Checkstyle + Error Prone |
| Enforcement | Pre-commit hooks (lefthook: format, lint, commitlint, gitleaks) + CI |

### Security
- Dependency scanning (OWASP Dependency-Check / Trivy) + Dependabot.
- Secret scanning (gitleaks) in pre-commit and CI.
- Baseline in code (not optional): security headers, CORS restricted per environment, input validation at the boundary, no secrets in repo (`.env.example` only).

### Docker
- `compose.yml` for dev: PostgreSQL, backend (hot reload), frontend (Vite), Mailpit, pgAdmin.
- Multi-stage production Dockerfiles (distroless JRE, nginx for the SPA) + `compose.prod.yml`.

### AI setup (Claude Code)
- `CLAUDE.md` + `.claude/rules/` + `.claude/agents/` + `.claude/skills/` + `.claude/settings.json` hooks.
- **Agents:** architect, backend-dev, frontend-dev, code-reviewer, security-reviewer, test-writer, db-migration, devops, ui-designer, docs-writer, debugger.
- **Skills:** new-feature, fix-bug, new-migration, new-component, sync-api, new-adr, init-project.
- **Hooks (moderate):** auto-format after edits, block edits to `.env`/secrets, block destructive commands.
- **Workflow:** Spec (`docs/features/`) → Plan (approved by a human) → Implementation with tests → Review agent → PR. Bugfixes start by reproducing the bug in a failing test.

### Reference feature
Auth + one example CRUD entity covering every layer (migration → entity → API → generated client → page/form → i18n → tests) to serve as the canonical pattern.

### Naming
`com.example.app` / `app`, renamed per project by the `init-project` skill.

## Consequences
- Agents and humans copy the reference feature instead of inventing patterns.
- Any deviation from this ADR requires a new ADR.
