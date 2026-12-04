# ADR 0011 — Project initialized from the boilerplate

- **Status:** Accepted
- **Date:** 2026-12-04

## Context
This repository started as a clone of an AI-ready full-stack boilerplate ([ADR 0001](0001-baseline-stack-and-conventions.md)). Its generic names (`com.example.app`, `app`) and boilerplate-only tooling must give way to the WiseSafety project.

## Options considered
### Option A — Rename in place and drop boilerplate-only parts
- ✅ One consistent name everywhere; nothing left that only makes sense for a template.
- ❌ A large but mechanical diff.

### Option B — Keep the generic names
- ✅ No work.
- ❌ Confusing logs, Docker names and packages for the life of the project.

## Decision
We choose **Option A** with these values:

| Item | Value |
|---|---|
| Project name | `wise-safety` (Maven artifact, compose project, Spring app name, JWT issuer) |
| Java base package | `pt.wisesafety` (Maven groupId `pt.wisesafety`) |
| Dev database / user | `wisesafety` |
| Display name | WiseSafety (training area: "WiseSafety Academy") |
| Brand color | Emerald (`--primary`), a **placeholder** until WiseSafety provides its palette |
| Default language | `pt-PT` (second language `en`) |

Removed because they only serve a template: the `init-project` skill and the "new project" guide.

## Consequences
- ADR 0001's mentions of `com.example.app` and `init-project` are historical; this ADR is the current naming.
- The real brand palette will change only the design tokens in `frontend/src/styles/globals.css`.
- The example `project` feature is removed in a separate change; until the first real feature lands, `user`/`auth` are the patterns to copy.
