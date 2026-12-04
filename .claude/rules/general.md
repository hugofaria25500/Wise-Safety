# General coding rules

Apply to all code in this repository.

## Principles
- **Simple first.** Write the simplest code that solves today's requirement. No speculative abstractions, no "might need it later".
- **Consistency beats preference.** Before writing something new, find the closest existing example (the closest existing feature (today `user` + `auth`; `organization` becomes the reference once it exists)) and follow it.
- **Small units.** Functions do one thing. A function over ~40 lines or a file over ~300 lines is a signal to split.
- **Fail loudly at the edges, trust the inside.** Validate input at boundaries (HTTP, forms, external APIs). Inside the app, don't re-validate the same thing.
- **No dead code.** No commented-out code, no unused exports, no `TODO` without an issue/ticket reference.

## Naming
| Thing | Convention | Example |
|---|---|---|
| Java classes | PascalCase | `ProjectService` |
| Java methods / vars | camelCase | `findByOwnerId` |
| Constants | UPPER_SNAKE_CASE | `MAX_PAGE_SIZE` |
| TS components | PascalCase, file = component | `ProjectCard.tsx` |
| TS hooks | `use` + camelCase | `useProjects.ts` |
| TS other files | kebab-case | `api-client.ts` |
| DB tables / columns | snake_case, tables plural | `projects.created_at` |
| URLs | kebab-case, plural | `/api/v1/project-members` |
| Booleans | `is/has/can/should` prefix | `isActive`, `hasAccess` |

Names describe intent, not type: `activeUsers`, not `userList`. No abbreviations except well-known ones (`id`, `url`, `dto`).

## Comments
- Code explains **what**; comments explain **why** (a non-obvious decision, a workaround, a business rule).
- Public APIs (controllers, shared utilities, exported hooks) get a short doc comment.
- Don't restate the code: `// increment i` is noise.

## Error handling
- Never swallow exceptions/errors silently. Either handle them meaningfully or let them propagate.
- User-facing errors are friendly and translated; logs keep the technical detail.

## Dependencies
- Prefer what the stack already provides before adding a library.
- Every new dependency: state why in the PR. A new *category* (e.g., a second state library) requires an ADR.
- Pin versions (lockfiles committed, Maven versions managed in the BOM / `properties`).

## Language
- Code, identifiers, comments, commit messages, docs: **English**.
- User-facing text: **only through i18n keys**, never hardcoded.

## Definition of done
A task is done only when:
1. Code follows these rules and the area-specific rules.
2. Tests exist and pass (`./mvnw verify` / `pnpm test`).
3. Lint, format and type checks pass.
4. Docs updated if behavior, setup or a decision changed.
5. The result was actually run/verified — never claim success without evidence.
