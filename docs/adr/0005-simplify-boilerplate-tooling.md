# ADR 0005 — Simplify the boilerplate tooling

- **Status:** Accepted
- **Date:** 2026-12-04
- **Supersedes (in part):** [ADR 0004](0004-containers-ci-and-git-hooks.md) — sections 3 (git hooks) and 4 (image scans, weekly run, PR title check), and the production compose file

## Context
After phase 4 the boilerplate had more moving parts than a starting point needs. Every extra tool is something each new project must understand, maintain and update.

## Decision
Keep what every project needs on day one; remove what each project can add when it needs it.

| Removed | Why it's safe to remove |
|---|---|
| Local git hooks (root `package.json`, lint-staged, commitlint, simple-git-hooks) | CI runs the same checks on every PR, and Claude formats each file it edits (`.claude/hooks/format-file.mjs`). |
| `compose.prod.yml` | Every project deploys differently (cloud service, Kubernetes, a VM…). The production images remain. |
| pgAdmin | Any database client (IDE, DBeaver) can connect to `localhost:5432`. |
| CI: Trivy image scans, weekly run, PR title check | Dependabot keeps dependencies and base images current; Trivy still scans the frontend lockfile; gitleaks still scans every push. |
| Layered jar extraction in the backend image | A plain `java -jar` is easier to read; the gain was only faster image pushes. |

**Kept:** all agents and skills (they're the core of an AI-assisted boilerplate and cost nothing when unused), the full CI test/lint/E2E pipeline, the dev compose stack and the production images.

## Consequences
- Formatting and commit-message mistakes are reported by CI instead of at commit time.
- Maven dependencies aren't scanned for CVEs in CI; Dependabot updates are the defense. Turn on *Dependabot alerts* in the GitHub repository settings to get CVE notifications.
- Anything removed here can come back in a project that needs it — write an ADR when it does.
