---
name: new-feature
description: End-to-end workflow to build a new feature across database, backend, API client and frontend — spec, plan, approval, implementation with tests, review. Use when the user asks to add a feature, screen, entity or endpoint.
argument-hint: <short feature description>
---

# New feature workflow

Feature requested: **$ARGUMENTS**

Follow the steps in order. Do not skip the approval gate.

## 1. Understand
- Read `CLAUDE.md` and the closest existing feature (the reference is `organization`).
- List open questions (business rules, who can do what, validations, edge cases). Ask them before continuing if anything is unclear.

## 2. Spec
- Create a branch: `git switch -c feat/<feature-name>`.
- Copy `docs/features/_template.md` to `docs/features/<feature-name>.md` and fill it (status: `Draft`). You can delegate to the `architect` agent.

## 3. Plan → ⛔ wait for approval
Present an ordered plan of files to create/change:
1. Migration (`/new-migration`)
2. Entity, repository, DTOs, mapper, service, controller
3. Backend tests (unit + `*IT`, incl. 401/403/404/validation)
4. Regenerate API client (`/sync-api`)
5. Frontend: schemas, hooks, components, pages, routes, i18n (pt-PT + en)
6. Frontend tests; E2E if it is a critical journey
7. Docs updates

**Stop and wait for the user to approve the plan.** Then set the spec status to `Approved`.

## 4. Implement
- Backend first (delegate to `backend-dev` / `db-migration`), then `/sync-api`, then frontend (`frontend-dev`, `ui-designer` for UI-heavy work).
- Commit in logical steps with Conventional Commits (`feat(<scope>): ...`).

## 5. Verify
- `cd backend && ./mvnw verify`
- `cd frontend && pnpm lint && pnpm typecheck && pnpm test`
- Run the app (`docker compose up`) and check the feature works in the browser when it has UI.

## 6. Review
- Run the `code-reviewer` agent; run `security-reviewer` if the feature touches auth, permissions, user data or uploads.
- Fix blockers. Set spec status to `Implemented`.

## 7. Hand over
Summarize: what was built, files changed, test results (real), anything left open. Suggest the PR title. Add the entry to `docs/sessions.md` (`/log-session`).
