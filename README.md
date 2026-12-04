# WiseSafety

[![CI](https://github.com/hugofaria25500/Wise-Safety-Academy/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/hugofaria25500/Wise-Safety-Academy/actions/workflows/ci.yml)
![Java](https://img.shields.io/badge/Java-25-orange)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-4-6DB33F)
![React](https://img.shields.io/badge/React-19-61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-4169E1)

The new **wisesafety.pt** website and the private **training area** ("Formação"): video training for company employees and university students, with module quizzes, final exams, progress tracking and an admin panel with metrics.

| Part | What it does | Spec |
|---|---|---|
| Public website | Services, case studies, news and events, contacts (PT/EN) | [public-website](docs/features/public-website.md), [publications](docs/features/publications.md) |
| Training | Invite-only training: courses of shared modules, videos, quizzes, final exam | [accounts](docs/features/training-accounts.md), [courses](docs/features/training-courses.md), [progress](docs/features/training-progress.md), [quizzes](docs/features/training-quizzes.md) |
| Admin panel | Users, organizations, content, publications, metrics | [metrics](docs/features/training-metrics.md) |

Built for **AI-assisted development** with [Claude Code](https://docs.claude.com/en/docs/claude-code): the rules, agents, skills and guardrails are in `.claude/`.

---

## Highlights

- **End-to-end type safety.** The API contract (OpenAPI) is generated from the backend code, and the frontend client and hooks are generated from it. A breaking API change becomes a compile error, not a production bug.
- **Secure by default.**
  - Every endpoint requires authentication unless it is listed as public.
  - Short-lived JWT access tokens are kept in memory; refresh tokens are rotating and httpOnly, with reuse detection.
  - Ownership is checked on every resource.
  - CSP and the other security headers are set.
  - Secrets and dependencies are scanned in CI.
- **Tested at every layer.** Unit tests, integration tests against a real PostgreSQL (Testcontainers), component tests against a fake API (MSW), and end-to-end tests in a real browser (Playwright). There is a coverage gate on logic.
- **One command to run.** `docker compose up --build` starts the database, the API and the web app. The images are multi-stage, run as non-root and include health checks.
- **AI guardrails, not just prompts.**
  - Project rules, specialised agents and step-by-step skills cover features, bugs, migrations and ADRs.
  - Hooks block dangerous actions (editing committed migrations, reading secrets, force pushes).
- **Patterns to copy.** Every layer follows the shapes in `.claude/rules/`; new features mirror the closest existing one.
- **Documented decisions.** Every technical choice has an [Architecture Decision Record](docs/adr/README.md), and the [guided tour](docs/guides/how-it-works.md) explains the reasoning behind each one.

## Tech stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19 · TypeScript (strict) · Vite · Tailwind CSS 4 · shadcn/ui · TanStack Query · React Router · React Hook Form + Zod · Zustand · i18next (pt-PT, en) |
| **Backend** | Java 25 · Spring Boot 4 · Spring Security (JWT) · Spring Data JPA · Flyway · MapStruct · springdoc OpenAPI |
| **Database** | PostgreSQL 18 |
| **Testing** | JUnit 5 · Mockito · Testcontainers · Vitest · Testing Library · MSW · Playwright |
| **Code quality** | Spotless · Checkstyle · Error Prone · JaCoCo · ESLint · Prettier |
| **Infrastructure** | Docker · Docker Compose · nginx · GitHub Actions · Dependabot · gitleaks · Trivy |

## Architecture

```
 Browser ──► frontend (nginx) ──/api/*──► backend (Spring Boot) ──► db (PostgreSQL)
             serves the React SPA          auth, business rules       Flyway migrations
             same origin: no CORS          Problem Details errors

 backend controllers + DTOs ──► docs/api/openapi.json ──► frontend/src/api/generated (types + hooks)
```

The backend is the source of truth for validation and permissions. The frontend and the backend share a single generated contract. The full request flow is explained in [How it all works](docs/guides/how-it-works.md).

## Getting started

### Prerequisites
| Tool | Version | Needed for |
|---|---|---|
| [Docker Desktop](https://www.docker.com/products/docker-desktop/) | recent | Running the stack, integration tests |
| [Java](https://adoptium.net/) | 25 | Backend development |
| [Node.js](https://nodejs.org/) + [pnpm](https://pnpm.io/) | 24 LTS + 12 | Frontend development |
| [Claude Code](https://docs.claude.com/en/docs/claude-code) | latest | AI-assisted workflow (optional) |

Only Docker is needed to run the app.

### Run it
```bash
git clone https://github.com/hugofaria25500/Wise-Safety-Academy.git
cd Wise-Safety-Academy
docker compose up --build
```

Open **http://localhost:3000** for the public site (it redirects to `/pt`). Click **Formação** and sign in with a demo account (password **Password123!**): **demo@example.com** (trainee) or **admin@example.com** (WiseSafety admin, sees **Administration**).

| Service | URL |
|---|---|
| Web app | http://localhost:3000 |
| API | http://localhost:8080/api/v1 |
| Swagger UI (dev only) | http://localhost:8080/swagger-ui.html |

To work with hot reload, run only the database and API in Docker and the part you're changing locally. See the [Docker guide](docs/guides/docker.md#pick-a-mode).

## Development

### Common commands

| Task | Command |
|---|---|
| Start everything | `docker compose up --build` |
| Backend: run locally | `cd backend && ./mvnw spring-boot:run -Dspring-boot.run.profiles=dev` |
| Backend: tests and all checks | `cd backend && ./mvnw verify` |
| Backend: format | `cd backend && ./mvnw spotless:apply` |
| Frontend: dev server | `cd frontend && pnpm dev` |
| Frontend: tests | `cd frontend && pnpm test` |
| Frontend: lint and types | `cd frontend && pnpm lint && pnpm typecheck` |
| Regenerate the API client | `cd frontend && pnpm api:generate` |
| End-to-end tests | `docker compose up -d --build --wait` then `cd frontend && pnpm e2e` |

### Workflow

| Work | Steps | With Claude Code |
|---|---|---|
| **Feature** | spec → plan → **human approval** → implementation with tests → review → PR | `/new-feature` |
| **Bug fix** | failing test that reproduces it → fix → test passes → PR | `/fix-bug` |
| **Technical decision** | Architecture Decision Record first | `/new-adr` |

- Branches are short-lived and follow the `<type>/<description>` pattern.
- Commits follow [Conventional Commits](https://www.conventionalcommits.org/).
- PRs are squash-merged into `main` once CI is green.

See the [development workflow](docs/guides/development-workflow.md) and the [Git rules](.claude/rules/git.md).

### Continuous integration

Every pull request runs:

| Job | Checks |
|---|---|
| `backend` | Formatting, Checkstyle, Error Prone, unit and integration tests, coverage, and whether the API contract is up to date |
| `frontend` | Whether the generated client is up to date, formatting, lint, types, tests with coverage, and the build |
| `e2e` | The full stack in Docker, with Playwright in Chromium |
| `security` | Secret scan (gitleaks) and dependency vulnerabilities (Trivy) |

Jobs only run when their area changed. `main` only accepts pull requests whose checks are green. Dependabot proposes dependency updates every week.

## Project structure

```
├── backend/            Spring Boot API, organised by feature (auth, user, shared, …)
├── frontend/           React SPA, organised by feature (features/auth, features/training, …)
│   └── e2e/            Playwright end-to-end tests
├── infra/              Dockerfiles and nginx configuration
├── docs/
│   ├── api/            openapi.json (generated API contract)
│   ├── adr/            Architecture Decision Records
│   ├── features/       Feature specifications
│   └── guides/         How-to guides
├── .claude/            AI setup: rules, agents, skills, hooks
├── .github/            CI workflow, Dependabot, PR template
├── compose.yml         Development stack
└── CLAUDE.md           Project briefing for Claude Code
```

## Documentation

| Document | Purpose |
|---|---|
| [How it all works](docs/guides/how-it-works.md) | Guided tour of every technology and why it was chosen. **Start here.** |
| [Development workflow](docs/guides/development-workflow.md) | How features and fixes are built |
| [Docker guide](docs/guides/docker.md) | Running the stack, dev modes, production images |
| [AI setup](docs/guides/ai-setup.md) | How the rules, agents, skills and hooks work |
| [Backend](backend/README.md) · [Frontend](frontend/README.md) | Details per area |
| [Architecture decisions](docs/adr/README.md) | Every decision and its rationale |
| [Coding rules](.claude/rules/) | The standards, shared by humans and AI |
