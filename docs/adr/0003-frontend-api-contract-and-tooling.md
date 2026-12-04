# ADR 0003 — Frontend API contract, client generation and tooling versions

- **Status:** Accepted
- **Date:** 2026-12-04

## Context
ADR 0001 chose a code-first OpenAPI contract with a generated TypeScript client. Implementing it raised three questions: which generator, how to make the generated types precise, and which tool versions to pin.

## Decisions

### 1. orval generates the client
- `orval` reads `docs/api/openapi.json` and generates typed functions **and** TanStack Query hooks (`useListProjects`, `useCreateProject`...) into `src/api/generated/`.
- Every call goes through our own `httpClient` (orval "mutator"), so auth, refresh and error handling live in one place. Errors are typed as `ApiError`.
- Alternative considered: `openapi-typescript` + `openapi-fetch` (types only, hooks by hand). Rejected: more hand-written code per endpoint.

### 2. The contract follows Java nullability
- Backend DTO fields are **non-null unless annotated `@Nullable`** (JSpecify). `NullabilityOpenApiCustomizer` writes this into the OpenAPI schema (`required` + `"null"` type).
- Result: `ProjectResponse.name` is `string`, `description` is `string | null` in TypeScript — no defensive `?.` everywhere.
- Every endpoint declares `operationId = "<verb><Resource>"`; it becomes the hook name.

### 3. Pinned tool versions (temporary)
| Tool | Pinned | Why | Revisit when |
|---|---|---|---|
| TypeScript | 6.0.x | typescript-eslint supports `<6.1` (TS 7 is the new native compiler) | typescript-eslint supports TS 7 |
| ESLint | 9.x | `eslint-plugin-jsx-a11y` doesn't declare ESLint 10 support | jsx-a11y supports ESLint 10 |

## Consequences
- Changing an endpoint = `./mvnw verify` → `pnpm api:generate` → fix type errors. The diff of `openapi.json` shows the contract change in the PR.
- Forgetting `@Nullable` on an optional DTO field makes it required in TypeScript — caught quickly by type errors or tests.
- The two pins must be revisited (Dependabot will propose the upgrades).
