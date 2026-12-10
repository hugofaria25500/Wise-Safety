# ADR 0016 — Training structure: categories, modules, lessons

- **Status:** Superseded by [ADR 0022](0022-courses-own-their-modules.md)
- **Date:** 2026-12-06

## Context

[Training courses](../features/training-courses.md) described Course → Module → Video. WiseSafety wants to group training by **scope** (âmbito), and the same module (for example "Evacuation") must be reusable in several scopes. We also want to build and review the trainee area before the backend exists.

## Options considered

### Option A — Keep Course → Module → Video

- ✅ Matches the approved spec.
- ❌ Does not match how WiseSafety groups its training.

### Option B — Category → Module → Lesson, modules shared between categories

- ✅ Matches the client's wording; sharing a module is already in the spec.
- ❌ Spec, URLs and names change.

## Decision

We choose **Option B**.

- **Names:** Category (âmbito), Module, Lesson (a video). "Course" becomes "Category" in the trainee UI.
- **Trainee URLs:** `/formacao/categorias/:id`, `/formacao/modulos/:id`, `/formacao/aulas/:id`. This replaces `/formacao/cursos/:id` and `/formacao/videos/:id` from [ADR 0015](0015-rename-academy-to-formacao.md).
- **Progress:** per lesson. A shared module's lessons count in every category that contains it.
- **Mock first:** the trainee area is built on mock data in `frontend/src/features/training/mock/` (progress in `localStorage`, per user id) with hand-written types in `types.ts`. This is temporary: when the API exists, the mock and `types.ts` are replaced by the generated client and the tests move to MSW handlers.

## Consequences

- ADR 0015 stays valid for the rename; only its trainee URLs are replaced by this one.
- The backend model (table names, enrollment per category or per module) is decided when the courses feature is built; the spec is updated then.
- Until then every signed-in user sees every category (no enrollment in the mock).
