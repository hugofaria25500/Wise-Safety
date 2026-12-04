# Backend — Spring Boot API

Java 25 · Spring Boot 4 · PostgreSQL · Flyway · Spring Security (JWT).
Rules: [backend-java](../.claude/rules/backend-java.md) · [API](../.claude/rules/backend-api.md) · [database](../.claude/rules/database.md).

## Run it

| What | Command |
|---|---|
| Everything with Docker | `docker compose up --build` from the repo root ([Docker guide](../docs/guides/docker.md)) |
| Database only, for running the API locally | `docker compose up -d db` |
| Only the API (needs a PostgreSQL on `localhost:5432`) | `./mvnw spring-boot:run -Dspring-boot.run.profiles=dev` |
| All tests + format/style checks + coverage | `./mvnw verify` (needs Docker running) |
| Only unit tests (fast, no Docker) | `./mvnw test` |
| Fix formatting | `./mvnw spotless:apply` |

On Windows use `mvnw.cmd` instead of `./mvnw` in PowerShell/cmd.

With the `dev` profile:
- API: http://localhost:8080 · Swagger UI: http://localhost:8080/swagger-ui.html
- A demo account is created: **demo@example.com / Password123!** (with 3 projects).

## How the code is organized

```
com.example.app
├── shared/        ← infrastructure every feature uses
│   ├── error/        exceptions → Problem Details (GlobalExceptionHandler)
│   ├── security/     JWT, CORS, security headers, @CurrentUserId
│   ├── persistence/  BaseEntity (UUID id, createdAt, updatedAt, version)
│   ├── web/          PageResponse, correlation id filter
│   └── config/       OpenAPI, Clock
├── auth/          ← register, login, refresh, logout
├── user/          ← accounts, GET /users/me
├── project/       ← REFERENCE FEATURE — copy this shape
└── devdata/       ← demo data (dev profile only)
```

Every feature has the same pieces:

| File | Job |
|---|---|
| `Project.java` | JPA entity (table `projects`) |
| `ProjectRepository.java` | Database queries (Spring Data) |
| `ProjectService.java` | Business rules, ownership checks, transactions |
| `ProjectController.java` | HTTP endpoints only |
| `ProjectMapper.java` | Entity → DTO (MapStruct generates the code) |
| `dto/*Request`, `dto/*Response` | What the API receives / returns |
| `*Exception.java` | Errors with a stable code (`project.notFound`) |

## How a request flows

```
HTTP request
  → CorrelationIdFilter     gives the request an id (X-Correlation-Id)
  → Spring Security         checks the Bearer token (401 if missing/invalid)
  → Controller              validates the body (@Valid → 400)
  → Service                 business rules (404 / 409 / 422) + DB transaction
  → Mapper                  entity → DTO
  → JSON response
Any exception → GlobalExceptionHandler → Problem Details JSON with code + correlationId
```

## Authentication in 30 seconds
- `POST /api/v1/auth/login` returns an **access token** (JWT, 15 min) in the body and sets a **refresh token** cookie (httpOnly, 7 days).
- Send the access token as `Authorization: Bearer <token>`.
- When it expires, `POST /api/v1/auth/refresh` (the browser sends the cookie) returns a new pair. Each refresh token works **once**; reusing one logs out that session everywhere (theft protection).
- Details and reasoning: [ADR 0002](../docs/adr/0002-authentication-with-jwt-and-rotating-refresh-tokens.md).

## Errors
All errors use the same JSON shape (RFC 9457):
```json
{ "status": 404, "title": "Not Found", "detail": "Project not found.",
  "code": "project.notFound", "correlationId": "1b6f..." }
```
The frontend translates `code`; use `correlationId` to find the request in the logs.

## Quality gates (`./mvnw verify`)
| Tool | Checks |
|---|---|
| Spotless | Formatting (google-java-format) |
| Checkstyle | No Lombok, no `System.out`, no `@Autowired`, no star imports, naming |
| Error Prone | Common bug patterns, at compile time |
| Surefire / Failsafe | Unit tests (`*Test`) and integration tests (`*IT`, real PostgreSQL via Testcontainers) |
| JaCoCo | ≥ 80% line coverage on `*Service` classes |

`verify` also writes the API contract to [`docs/api/openapi.json`](../docs/api/openapi.json), which the frontend uses to generate its client.

## Adding a feature
Use `/new-feature` in Claude Code, or follow [the workflow guide](../docs/guides/development-workflow.md) and copy the `project` package.
