# ADR 0015 — Rename the Academy to "Formação" (Training)

- **Status:** Accepted (the trainee URLs are replaced by [ADR 0016](0016-training-structure-categories-modules-lessons.md))
- **Date:** 2026-12-04

## Context
The private training area was called "WiseSafety Academy" ("Academia" in Portuguese) in [ADR 0011](0011-project-initialized.md) and served at `/academia` ([ADR 0008](0008-public-website-seo-rendering.md)). WiseSafety asked for a plainer name that visitors read at a glance. Nothing is live yet, so the rename costs no redirects or broken bookmarks.

## Options considered
### Option A — Keep "Academy"
- ✅ No work.
- ❌ Not the name the client wants on the site.

### Option B — Rename everywhere to "Formação" (en "Training")
- ✅ One name in the UI, URLs, code and docs.
- ❌ One-off rename across frontend, backend descriptions, specs and tests.

## Decision
We choose **Option B**. In the UI the area is "Formação" (pt-PT) and "Training" (en). URLs stay Portuguese and unprefixed: `/formacao`, `/formacao/cursos/:id`, `/formacao/videos/:id`. Code uses English identifiers (`features/training`, i18n namespace `training`). Specs are now `docs/features/training-*.md`.

## Consequences
- This ADR updates the name in ADR 0011 and the `/academia` path in ADR 0008 (robots.txt excludes `/formacao`); those ADRs stay as written for the record.
- The committed Flyway migration keeps "Academy" in a comment: migrations are never edited.
- Admin URLs keep the word "formações" for the course list (`/admin/formacoes`); trainee course pages use `/formacao/cursos/:id` to avoid `/formacao/formacoes`.
