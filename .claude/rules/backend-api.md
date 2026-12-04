---
paths:
  - "backend/**"
  - "frontend/src/api/**"
---

# REST API rules

## URLs
- Prefix: `/api/v1`. Breaking changes → `/api/v2` (and an ADR).
- Resources are **plural nouns in kebab-case**: `/api/v1/projects`, `/api/v1/projects/{id}/members`.
- No verbs in URLs, except for actions that aren't CRUD: `POST /api/v1/projects/{id}/archive`.
- Max nesting: one level (`/projects/{id}/members`, not deeper).

## Methods & status codes
| Operation | Method | Success | Body |
|---|---|---|---|
| List | `GET /projects` | 200 | Page of summaries |
| Get one | `GET /projects/{id}` | 200 | Resource |
| Create | `POST /projects` | 201 + `Location` header | Created resource |
| Full update | `PUT /projects/{id}` | 200 | Updated resource |
| Partial update | `PATCH /projects/{id}` | 200 | Updated resource |
| Delete | `DELETE /projects/{id}` | 204 | — |

Errors: 400 validation · 401 not authenticated · 403 not allowed · 404 not found (also when the user can't see it) · 409 conflict (duplicate, optimistic lock) · 422 business rule violated · 429 too many requests · 500 unexpected.

## JSON
- Fields in **camelCase**. IDs are UUID strings.
- Dates/times: ISO-8601 in UTC (`2026-12-03T14:30:00Z`); dates without time: `2026-12-03`.
- Enums: `UPPER_SNAKE_CASE` strings.
- Don't return `null` collections — return `[]`. Omit nothing silently: optional fields may be `null`.

## Pagination, sorting, filtering
- Query params: `?page=0&size=20&sort=createdAt,desc`. `size` max 100.
- Filters as plain query params: `?status=ACTIVE&q=search-text`.
- Response shape (shared `PageResponse<T>` record):
```json
{
  "content": [ ... ],
  "page": 0,
  "size": 20,
  "totalElements": 134,
  "totalPages": 7
}
```

## Errors — RFC 9457 Problem Details
Every error response has `Content-Type: application/problem+json`:
```json
{
  "type": "about:blank",
  "title": "Validation failed",
  "status": 400,
  "detail": "One or more fields are invalid.",
  "instance": "/api/v1/projects",
  "code": "validation.failed",
  "correlationId": "7f3c...",
  "errors": [
    { "field": "name", "code": "project.name.required" }
  ]
}
```
- `code` is stable and machine-readable (the frontend maps it to an i18n key). Format: dot-separated segments in camelCase: `project.notFound`, `auth.invalidCredentials`, `project.name.required`.
- Throw a subclass of `NotFoundException` / `ConflictException` / `BusinessRuleException` / `UnauthorizedException` (in `shared/error`) with its code. Generic codes already exist: `validation.failed`, `resource.stale`, `resource.conflict`, `request.invalidSort`, `auth.unauthorized`, `auth.forbidden`, `server.error`.
- Bean Validation `message` = the error code (`@NotBlank(message = "project.name.required")`).
- `errors` only for validation failures.
- Never leak internals (stack traces, SQL, class names).

## OpenAPI (code-first contract)
- springdoc generates the spec at `/v3/api-docs`; Swagger UI at `/swagger-ui.html` (dev only).
- Every controller has `@Tag`; every endpoint has `@Operation(operationId = "<verb><Resource>", summary = ...)` and documented error responses. The `operationId` becomes the generated frontend function/hook name (`listProjects` → `useListProjects`), so it must be unique and descriptive.
- `./mvnw verify` exports the spec to **`docs/api/openapi.json`** (committed). It is the contract file: its diff in a PR shows exactly how the API changed.
- The frontend client is **generated** from that file (`pnpm api:generate`). After changing any endpoint or DTO, run `./mvnw verify`, regenerate the client and commit both in the same PR.
- A breaking change to an existing endpoint requires bumping the version or an explicit, documented migration.

## Idempotency & safety
- `GET`, `PUT`, `DELETE` must be idempotent.
- Optimistic locking: updates carry `version`; a stale version returns 409.
