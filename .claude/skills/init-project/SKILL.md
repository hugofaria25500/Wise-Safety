---
name: init-project
description: Turn this boilerplate clone into a new project — rename app, Java package, Docker names, brand color, ports and reset docs. Run once, right after cloning.
argument-hint: <project-name> <java-group-id> e.g. "acme-crm com.acme.crm"
disable-model-invocation: true
---

# Initialize a new project from the boilerplate

Arguments: **$ARGUMENTS** (project name in kebab-case, Java base package).
If any value is missing, ask for it. Also ask for: display name, brand color (hex), default language (default `pt-PT`).

## Steps
1. **Confirm** the plan with the user before changing anything; work on a clean git tree.
2. **Java package:** move `backend/src/main/java/com/example/app` and `backend/src/test/java/com/example/app` to the new package path; update every `package` / `import` statement.
3. **Maven:** in `backend/pom.xml` set `groupId`, `artifactId`, `name`, `description`.
4. **Frontend:** in `frontend/package.json` set `name`; in `frontend/index.html` set `<title>`; update app name keys in `frontend/src/i18n/locales/*/common.json`.
5. **Brand color:** update `--primary` (light and dark) and `--ring` in `frontend/src/styles/globals.css`. Check contrast of `--primary-foreground` (≥ 4.5:1).
6. **Docker:** in `compose.yml` rename the project (`name:`) and the dev DB name/user (`app`); mirror them in `application-dev.yml` and `.env.example`.
7. **Docs:** update `README.md` title/intro and the "Where things are" table in `CLAUDE.md`; replace example-specific text. Keep the ADRs (they still apply); add the next ADR (`docs/adr/NNNN-project-initialized.md`) "Project initialized from boilerplate" listing the chosen values.
8. **Example feature:** ask whether to keep `project` as a reference or remove it. If removing, delete the backend package, its migration (only if the project has never been deployed), frontend feature, tests, i18n keys and E2E specs.
9. **Verify:** `cd backend && ./mvnw verify`, `cd frontend && pnpm install && pnpm lint && pnpm typecheck && pnpm test`, `docker compose up -d --build --wait`, `cd frontend && pnpm e2e`, then open the app.
10. Commit: `chore: initialize project <project-name> from boilerplate`.
11. **GitHub settings** are not copied from a template: show the user section 3 of `docs/guides/new-project.md` (vulnerability alerts, branch protection, squash-merge) and offer to run it.
