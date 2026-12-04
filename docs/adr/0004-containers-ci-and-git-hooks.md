# ADR 0004 — Containers, CI, git hooks and E2E

- **Status:** Accepted — git hooks, image scans and the production compose file superseded by [ADR 0005](0005-simplify-boilerplate-tooling.md)
- **Date:** 2026-12-04
- **Amends:** [ADR 0001](0001-baseline-stack-and-conventions.md) (Docker, enforcement and security-scanning lines)

## Context
ADR 0001 planned the Docker setup, pre-commit hooks and CI in broad strokes. Building them showed that some of those choices don't work as written.

## Decisions

### 1. Images
| Image | Build | Runtime | Why |
|---|---|---|---|
| Backend | `eclipse-temurin:25-jdk` + Maven | `eclipse-temurin:25-jre-alpine`, non-root | **Not distroless** (ADR 0001): distroless has no shell or `wget`, so Docker health checks can't run. Alpine is still small. |
| Frontend | `node:24-alpine` + pnpm | `nginxinc/nginx-unprivileged:1.31-alpine`, non-root | nginx *mainline* gets security fixes first (the stable image lagged behind a critical CVE). |

- Both runtime stages run `apk upgrade` to pick up OS security fixes published after the base image.
- nginx serves the SPA and proxies `/api` to the backend: **same origin**, so there is no CORS in normal use and the refresh cookie just works. It must forward `Host` with the port (`$http_host`), otherwise Spring sees a different origin than the browser and rejects the request (403).

### 2. Docker Compose
- `compose.yml` (dev) runs the **whole stack in containers** — no hot reload inside containers.
- Hot reload comes from running the part you're working on locally against the containers: `pnpm dev` (Vite HMR) and/or `./mvnw spring-boot:run` (IDE). Bind-mounting source code into containers is slow on Windows/macOS and breaks native `node_modules`.
- Dev credentials are fixed dev-only values in `compose.yml` (a `.env` file is optional in dev). `compose.prod.yml` requires every secret from `.env` and fails fast if one is missing.
- **Mailpit dropped** until a feature sends email. pgAdmin is opt-in (`--profile tools`).

### 3. Git hooks: simple-git-hooks + lint-staged + commitlint
- **Instead of lefthook** (ADR 0001): lefthook is a native binary, and Windows *Smart App Control* blocks it. These tools are plain Node, so they run wherever the app's tooling runs.
- They live in a small root `package.json` (repository tooling only). `pnpm install` at the root installs the hooks.
- pre-commit: Prettier + ESLint on staged frontend files, Spotless on Java, gitleaks if installed. commit-msg: Conventional Commits.
- gitleaks is optional locally (it's a separate binary); CI always scans.

### 4. CI (GitHub Actions)
- One workflow, jobs per area (`backend`, `frontend`, `e2e`, `security`, `commit-message`), filtered by changed paths, plus a weekly full run.
- The CI checks that `docs/api/openapi.json` and the generated API client are up to date.
- **gitleaks** runs from its Docker image (the GitHub Action needs a license for organization repos).
- **Trivy** (instead of OWASP Dependency-Check, which needs an NVD API key and is slow): it scans the pnpm lockfiles and the **built images**. The backend image contains exactly the jars that ship, and scanning `pom.xml` directly took over 10 minutes. HIGH/CRITICAL with a fix available fails the build.
- Third-party actions are pinned by commit SHA; GitHub's own by major version. Dependabot updates both.

### 5. E2E: Playwright against the real stack
- `docker compose up --wait`, then Playwright (Chromium only) against nginx → Spring Boot → PostgreSQL.
- Every test registers its own user, so tests are independent and run in parallel. No retries.

## Consequences
- `docker compose up --build` is the one command to see the app; daily coding mixes containers and local processes (see [Docker guide](../guides/docker.md)).
- One extra `pnpm install` at the repo root after cloning, for the hooks.
- New CVEs in unchanged dependencies show up in the weekly run, even with no code changes.
