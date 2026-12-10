# How it all works — a guided tour

This guide explains **how the pieces of this boilerplate fit together and why each one was chosen**. It follows real requests through the system, one step at a time. For each technology it covers what it does, why it's here, what else was considered, and what it costs.

Read it top to bottom once; later, jump to a section when you touch that area.
The short, formal record of each decision is in the [ADRs](../adr/README.md). This guide is the long, friendly version.

**Contents**
1. [The big picture](#1-the-big-picture)
2. [Follow a request: logging in](#2-follow-a-request-logging-in)
3. [Follow a request: listing projects](#3-follow-a-request-listing-projects)
4. [The database: PostgreSQL + Flyway](#4-the-database-postgresql--flyway)
5. [The backend: Spring Boot](#5-the-backend-spring-boot)
6. [Security: JWT + rotating refresh tokens](#6-security-jwt--rotating-refresh-tokens)
7. [The contract: OpenAPI → generated client](#7-the-contract-openapi--generated-client)
8. [The frontend: React + TypeScript + Vite](#8-the-frontend-react--typescript--vite)
9. [State: four kinds, four tools](#9-state-four-kinds-four-tools)
10. [Forms, validation and errors](#10-forms-validation-and-errors)
11. [Translations (i18n)](#11-translations-i18n)
12. [Styling: Tailwind + design tokens + shadcn/ui](#12-styling-tailwind--design-tokens--shadcnui)
13. [Tests: the pyramid](#13-tests-the-pyramid)
14. [Code quality tools](#14-code-quality-tools)
15. [Docker](#15-docker)
16. [CI: GitHub Actions + Dependabot](#16-ci-github-actions--dependabot)
17. [The AI layer: Claude Code](#17-the-ai-layer-claude-code)
18. [Lessons from real bugs](#18-lessons-from-real-bugs)
19. [Glossary](#19-glossary)

---

## 1. The big picture

```
                         ┌──────────────────────── Docker Compose ─────────────────────────┐
  Browser                │                                                                  │
  (React SPA)  ──HTTP──► │  frontend (nginx)  ──/api/*──►  backend (Spring Boot)  ──SQL──►  db (PostgreSQL)
                         │   serves the SPA                 business rules, security          data
                         └──────────────────────────────────────────────────────────────────┘
```

Three services, one job each:

| Service | Job | Technology |
|---|---|---|
| **frontend** | Send the app (HTML/JS/CSS) to the browser; forward `/api` calls to the backend | nginx serving a React build |
| **backend** | Check who you are and what you may do; apply business rules; talk to the database | Java 25 + Spring Boot 4 |
| **db** | Store data safely | PostgreSQL 18 |

Two ideas shape everything else:

1. **The backend is the source of truth.** It validates every input and checks every permission. The frontend validates too, but only for a nicer experience — never for security.
2. **One contract between them.** The backend describes its API in a file (`docs/api/openapi.json`); the frontend's API code is *generated* from it. They can't silently drift apart.

Everything lives in **one repository** (a *monorepo*): a feature that touches the database, backend and frontend is one branch and one pull request, reviewed together.

---

## 2. Follow a request: logging in

You type your email and password and press **Log in**. Here's the journey.

```
 1. LoginPage            form validated by Zod (empty? invalid email?)
 2. useLogin()           calls the generated function login({ email, password })
 3. httpClient           POST /api/v1/auth/login  (adds X-Correlation-Id)
 4. nginx                /api/* → forwards to backend:8080
 5. CorrelationIdFilter  puts the id in every log line of this request
 6. SecurityConfig       /auth/login is public → let it through
 7. AuthController       @Valid on the request body → 400 if invalid
 8. AuthService          find user, check password hash (BCrypt)
 9. AccessTokenService   sign a JWT valid for 15 minutes
10. RefreshTokenService  create a random refresh token, store only its hash
11. Response             body: { accessToken, user }   cookie: refresh token (httpOnly)
12. auth-store           keeps the access token IN MEMORY
13. Router               GuestOnly sees you're logged in → goes to /projects
```

A few steps deserve a closer look:

- **Step 3 — one HTTP client.** Every request goes through `frontend/src/api/http-client.ts`. That's the only place that adds the token, handles 401 and turns errors into `ApiError`. One place to read, one place to fix.
- **Step 5 — correlation id.** If something fails, the error response includes a `correlationId`. Search the logs for it and you find every line of that request. Small thing, huge time saver.
- **Step 8 — timing attacks.** If the email doesn't exist, the service *still* checks the password against a dummy hash. Without that, "unknown email" would answer faster than "wrong password", and an attacker could discover which emails have accounts by timing the responses. The error message is the same in both cases too: "invalid credentials".
- **Steps 9–12 — two tokens.** Explained in [section 6](#6-security-jwt--rotating-refresh-tokens).

---

## 3. Follow a request: listing projects

> The `project` example feature this walkthrough uses came with the boilerplate and has been removed from this repository. The flow is the same for every list endpoint we build (organizations, courses, publications…).

You're on `/projects?q=web&page=1`.

```
 1. RequireAuth             no session? → /login?redirect=/projects...
 2. useProjectFilters       reads q, status, page FROM THE URL
 3. useProjects             calls generated hook useListProjects({ q, page, size: 12 })
 4. TanStack Query          cached? show it now. Stale? refetch in the background
 5. httpClient              GET /api/v1/projects?q=web&page=1  + Authorization: Bearer <jwt>
 6. Spring Security         verifies the JWT signature and expiry → 401 if bad
 7. ProjectController       @CurrentUserId gives the user id FROM THE TOKEN
 8. ProjectService          builds the query: owner = me AND name contains "web"
 9. ProjectRepository       Spring Data runs SQL with bound parameters
10. ProjectMapper           entity → ProjectResponse (DTO)
11. PageResponse            { content, page, size, totalElements, totalPages }
12. ProjectListPage         renders cards, or skeleton / error / empty state
```

What to notice:

- **Step 2 — filters live in the URL.** Reload the page or send the link to a colleague and you see the same list. No hidden state.
- **Step 4 — caching.** Go to another page and come back: the list appears instantly from the cache, then refreshes quietly.
- **Step 7 — the user id comes from the token, never from the request.** A client can't ask for "projects of user X". This is how we prevent *IDOR* (insecure direct object reference), one of the most common security bugs.
- **Step 8 — ownership in the query.** `findByIdAndOwnerId`: someone else's project is simply "not found" (404). We don't even confirm it exists.
- **Step 10 — never return entities.** The API returns a DTO (`ProjectResponse`), so database fields don't leak by accident, and the database can change without breaking the API.
- **Step 12 — three states, always.** Loading (skeleton), error (message + retry), empty (friendly message + action). A rule, not a nice-to-have.

---

## 4. The database: PostgreSQL + Flyway

**PostgreSQL** is the database. **Flyway** manages its structure (the *schema*).

**Why PostgreSQL:** reliable, free, fast, excellent with JSON, full-text search and constraints. It's the default choice for new projects for good reason.

**How the schema changes — migrations:**
Each change is a numbered SQL file in `backend/src/main/resources/db/migration/`, e.g. `V2026_12_03_1000__create_projects.sql`. On startup Flyway runs the ones the database hasn't seen yet, in order, and records them.

```
V2026_12_03_1000__create_users.sql          ✔ applied
V2026_12_03_1001__create_refresh_tokens.sql ✔ applied
V2026_12_03_1002__create_projects.sql       ✔ applied
V2027_01_15_0930__add_project_color.sql     ← new: runs on next start
```

| Decision | Why |
|---|---|
| Timestamps in file names, not `V1, V2…` | Two developers on two branches can't both create `V4` |
| **Never edit a committed migration** | Other databases already ran it. Editing it makes environments differ silently. Create a new one instead (a Claude hook even blocks the edit). |
| `ddl-auto=validate` | Hibernate *checks* that entities match the tables but never changes the database. Only Flyway changes the schema — one source of truth. |
| Demo data in `DevDataSeeder`, not in migrations | Migrations run in production too; demo data must not. |

**Alternative considered:** Liquibase (similar, XML/YAML-based). Flyway's plain SQL is easier to read and review.

---

## 5. The backend: Spring Boot

**Spring Boot** is a Java framework that gives you a web server, dependency injection, database access, security, validation and configuration — wired together with sensible defaults.

**Why Java + Spring Boot:** mature, very well documented, huge ecosystem, strong typing, and excellent for business applications that must last years. Java 25 brings records, pattern matching and *virtual threads* (thousands of concurrent requests without complex async code — enabled with one line in `application.yml`).

### Package by feature
```
pt.wisesafety
├── shared/     cross-cutting: security, errors, pagination
├── auth/       login, register, refresh, logout
├── user/
└── project/    ← everything about projects, in one folder
```
**Why not `controllers/`, `services/`, `repositories/` folders?** Because when you work on "projects" you want all project code together. Adding a feature = adding a folder. Removing it = deleting a folder.

### Layers inside a feature
| Layer | Does | Never does |
|---|---|---|
| `ProjectController` | HTTP ↔ DTOs, `@Valid`, status codes, OpenAPI docs | Business logic |
| `ProjectService` | Rules, ownership checks, transactions | Know about HTTP |
| `ProjectRepository` | Database queries | Business logic |
| `ProjectMapper` | Entity ↔ DTO | Anything else |

**Why separate?** Each layer can be tested and understood on its own. The service can be unit-tested without a web server; the controller can't accidentally skip a business rule.

### Tools used in the backend
| Tool | What it does | Why this one |
|---|---|---|
| **Spring Data JPA / Hibernate** | Maps Java classes to tables; generates queries from method names (`findByIdAndOwnerId`) | Standard, little boilerplate; queries always use bound parameters, so no SQL injection |
| **Records for DTOs** | `record ProjectResponse(UUID id, String name, ...)` | Immutable, one line, no Lombok needed |
| **MapStruct** | Generates the entity↔DTO conversion code at compile time | A forgotten field is a **compile error**, not a silent bug. No reflection, fast. |
| **Bean Validation** | `@NotBlank`, `@Size(max = 120)` on request records | Declarative; the error message is an error *code* (`project.name.required`) the frontend translates |
| **Problem Details (RFC 9457)** | Standard JSON format for errors | Every error has the same shape: `status`, `code`, `correlationId`, field `errors`. One handler (`GlobalExceptionHandler`) for the whole app. |
| **JSpecify `@Nullable`** | Marks what may be null | Everything else is non-null — and the generated TypeScript types follow it ([section 7](#7-the-contract-openapi--generated-client)) |
| **`Clock` bean** | Services ask the clock for "now" | Tests can freeze time. (This fixed a real bug: two clocks disagreed and a token lasted 899 s instead of 900 s.) |

**Why no Lombok?** It's a compiler hack that hides code. Modern Java (records) covers most of what it was used for.

---

## 6. Security: JWT + rotating refresh tokens

This is the part with the most reasoning behind it. The goal: stay logged in comfortably, without making a stolen token useful for long.

### Two tokens, two jobs
| | Access token | Refresh token |
|---|---|---|
| What | A **JWT**: signed JSON saying "user X, valid until 10:15" | A long random string |
| Lifetime | **15 minutes** | 7 days |
| Sent with | Every API request (`Authorization: Bearer …`) | Only to `/api/v1/auth/refresh` |
| Stored in browser | **JavaScript memory** (a variable) | **httpOnly cookie** |
| Stored in database | Nothing — the signature proves it's valid | Only a **SHA-256 hash** of it |

**Why a JWT for access?** The backend checks the signature — no database lookup per request. Fast and simple.
**Why so short?** A JWT can't be cancelled before it expires. Keeping it short limits the damage if it leaks.

### Why memory and not localStorage?
Any JavaScript on the page can read `localStorage`. If an attacker manages to inject a script (*XSS*), they'd steal the token. A variable in memory disappears when the tab closes, and a scripted attack has a much harder time reaching it.

**The catch:** after a reload, memory is empty. That's what the refresh token is for.

### Why an httpOnly cookie for the refresh token?
- `httpOnly` → JavaScript **cannot read it at all**. Not even our own code.
- `SameSite=Strict` → the browser doesn't send it when *another site* makes the request. Protects against *CSRF*.
- `Path=/api/v1/auth` → it's only sent to the auth endpoints, nowhere else.
- `Secure` (in production) → only over HTTPS.

When a page behind login (or the login page) opens, the route guard calls `refreshSession()` (`useRestoreSession`); public pages never do: the browser sends the cookie automatically, the backend answers with a fresh access token. You stay logged in, and the token never touched storage JavaScript can read.

### Rotation and reuse detection
Every refresh **replaces** the refresh token with a new one, and the old one dies. The tokens of one login form a *family*.

```
login        → token A          (family F)
refresh(A)   → token B, A dies
refresh(B)   → token C, B dies
refresh(A)   → A is already used!  → revoke the WHOLE family F → everyone must log in again
```

If an old token is used again, someone has a copy — maybe an attacker, maybe the real user. We can't tell which, so we end both sessions. The attacker's stolen token becomes useless.

**One consequence for the frontend:** if two requests get a 401 at the same time and both try to refresh, the second refresh would look like token theft. So `http-client.ts` makes refresh **single-flight**: concurrent callers wait for the same refresh request.

### Other protections
| Protection | Where |
|---|---|
| **Deny by default:** every endpoint needs a token unless listed as public | `SecurityConfig` |
| Passwords hashed with BCrypt (slow on purpose, salted) | `PasswordEncoder` |
| Security headers: CSP, `X-Frame-Options`, `nosniff`… | `SecurityConfig` (API) and `infra/nginx/security-headers.conf` (SPA) |
| CORS: only listed origins may call the API from a browser | `CORS_ALLOWED_ORIGINS` |
| Errors never reveal internals or whether an email exists | `GlobalExceptionHandler`, `AuthService` |

**Alternatives considered:** server-side sessions (simple, but need sticky sessions or a shared store to scale), or an external identity provider like Keycloak/Auth0 (powerful, but a whole extra system for a starting point). The full reasoning is in [ADR 0002](../adr/0002-authentication-with-jwt-and-rotating-refresh-tokens.md).

---

## 7. The contract: OpenAPI → generated client

This is the chain that keeps frontend and backend in sync:

```
 Java controllers + DTOs          (you write these)
        │  springdoc reads the annotations
        ▼
 docs/api/openapi.json            (generated by ./mvnw verify, committed)
        │  orval reads it
        ▼
 frontend/src/api/generated/      (generated by pnpm api:generate, never edited)
   ├── types:  ProjectResponse, CreateProjectRequest, ...
   └── hooks:  useListProjects(), useCreateProject(), ...
```

**Why generate instead of writing by hand?**
- Change a DTO field in Java → regenerate → TypeScript shows a **compile error** everywhere the old field was used. The bug is caught before it runs.
- The `openapi.json` diff in a pull request shows exactly how the API changed, in one file.
- CI fails if either file is out of date, so nobody can forget to regenerate.

**`operationId` matters:** `@Operation(operationId = "listProjects")` becomes the hook name `useListProjects`. Without it, names would be ugly and unstable.

**Making the types precise:** by default the generated types made *every* field optional (`name?: string`), so the frontend would need `?.` everywhere. A small backend class, `NullabilityOpenApiCustomizer`, writes the Java rule into the contract: fields are required unless marked `@Nullable`. Result: `name: string` and `description: string | null` — exactly true.

**Why code-first** (write Java, generate the spec) instead of design-first (write the spec, generate Java)? For a small team, the code is where the truth lives; design-first means maintaining a big YAML by hand. **Why orval** instead of `openapi-typescript`? orval also generates the TanStack Query hooks, so there's almost no hand-written API code. See [ADR 0003](../adr/0003-frontend-api-contract-and-tooling.md).

---

## 8. The frontend: React + TypeScript + Vite

| Technology | What it does | Why |
|---|---|---|
| **React 19** | Builds the UI from components | The most widely used UI library: huge ecosystem, easy hiring, great tools |
| **TypeScript (strict)** | Adds types to JavaScript | Most bugs become compile errors. `strict` + `noUncheckedIndexedAccess` = TypeScript doesn't let you assume a value exists. |
| **Vite** | Dev server and build tool | Starts instantly, updates the browser as you save (HMR), produces small optimized bundles |
| **React Router** | Maps URLs to pages | Standard; each feature exports its routes; pages are lazy-loaded (downloaded only when visited) |
| **pnpm** | Installs packages | Faster than npm and stricter: a package can only import what it declares |

### The SPA model
The app is a **Single Page Application**: the browser downloads it once, then only data (JSON) travels. React Router runs in **framework mode** without a server (`ssr: false`): the build writes static HTML files, nginx serves them, and React Router takes over in the browser. Public pages will be prerendered to full HTML for search engines ([ADR 0008](../adr/0008-public-website-seo-rendering.md)). The few inline scripts in that HTML run thanks to a per-request CSP nonce ([ADR 0014](../adr/0014-csp-nonce-for-framework-mode.md)).

### Folder structure
```
src/
├── root.tsx      HTML document + providers;  routes.ts: all routes
├── app/          shell: layouts, route guards (RequireAuth, GuestOnly, RequireRole)
├── api/          http-client + generated code
├── components/   shared UI (ui/ = shadcn primitives)
├── features/
│   ├── auth/
│   └── training/   ← one folder per feature
├── i18n/  lib/  hooks/  stores/  styles/
```
Like the backend: **by feature**. A feature exposes a small public API through its `index.ts`.

### Development mode
`pnpm dev` runs Vite on port 5173 and forwards `/api` to the backend on 8080. For the browser, frontend and API share **the same origin** — so the refresh cookie works with no CORS setup. Production does the same thing with nginx.

---

## 9. State: four kinds, four tools

"State" is any data the UI remembers. Mixing kinds of state is the most common source of frontend bugs, so each kind has exactly one home:

| Kind | Example | Tool | Why |
|---|---|---|---|
| **Server data** | The list of projects | **TanStack Query** | It's a *cache* of the server, with loading/error states, background refetch, deduplication. Don't copy it into anything else. |
| **URL state** | Search text, filter, page | **Search params** | Shareable, survives reload, back button works |
| **Form state** | What you're typing | **React Hook Form** | Fast (doesn't re-render on every keystroke), integrates with Zod |
| **Global client state** | Theme, current session | **Zustand** | Tiny, no boilerplate. The auth store is memory-only; the theme store is saved to localStorage. |

**After a change (mutation)**, we don't manually refetch: we *invalidate* the cached list (`invalidateQueries`) and TanStack Query refetches it.

**Why not Redux?** It was the standard for years, but most of what it held was server data, which TanStack Query handles far better. What remains is small enough for Zustand.

---

## 10. Forms, validation and errors

Validation happens **twice**, for different reasons:

| Where | Tool | Purpose |
|---|---|---|
| Frontend | **Zod** schema + React Hook Form | Fast feedback while typing. *Not* security. |
| Backend | **Bean Validation** (`@Valid`) | The real check. Anyone can call the API without our frontend. |

Both use the **same error codes**:
```ts
// frontend/src/features/projects/schemas.ts
name: z.string().trim().min(1, { error: 'project.name.required' }).max(120, { error: 'project.name.tooLong' })
```
```java
// backend: CreateProjectRequest.java
@NotBlank(message = "project.name.required") @Size(max = 120, message = "project.name.tooLong") String name
```

And one translation file turns codes into text (`i18n/locales/*/errors.json`). Benefits:
- The backend never sends sentences — translation is the frontend's job.
- A server error (e.g. `project.nameAlreadyExists`, 409) appears **under the right field**, thanks to `applyServerErrors()`, exactly like a local validation error.

---

## 11. Translations (i18n)

**i18next** translates the UI. Default language `pt-PT`, also `en`.

- Texts live in JSON files per language and per feature: `locales/pt-PT/projects.json`.
- Components use keys: `t('projects:list.title')`. **No text is written directly in JSX** — ESLint enforces it.
- **Keys are type-checked:** a typo in a key is a compile error.
- Dates and numbers use `Intl` formatters (`lib/format.ts`), so `4/12/2026` vs `12/4/2026` is handled by the locale.

> **Lesson learned:** a config option (`nonExplicitSupportedLngs`) made the app treat `pt-PT` as unsupported, so Portuguese browsers saw raw keys like `login.title`. No test caught it because **every test ran in English**. Now there are tests for language resolution and an E2E test with a Portuguese browser. Takeaway: test in the language most of your users actually use.

---

## 12. Styling: Tailwind + design tokens + shadcn/ui

| Piece | What it is |
|---|---|
| **Tailwind CSS** | Utility classes in the markup: `className="flex gap-4 rounded-lg bg-card p-4"` |
| **Design tokens** | CSS variables in `src/styles/globals.css`: `--primary`, `--background`, `--radius`… |
| **shadcn/ui** | Ready-made accessible components (Button, Dialog, DropdownMenu…) **copied into** `components/ui/`, built on Radix |

**Why Tailwind?** No separate CSS files to keep in sync, no naming debates, unused styles are removed from the build, and the classes are consistent across the team.

**Why tokens?** Components use *meaning*, not colors: `bg-primary`, never `bg-indigo-600`. To rebrand, you change a handful of variables in one file. Dark mode works the same way: the `.dark` class on `<html>` switches every token at once (the public site always stays light).

**Why shadcn/ui instead of a component library like MUI?** The code is *ours* (copied, not installed), so we can change anything, and it's styled with the same Tailwind tokens. Radix underneath provides the hard part: keyboard navigation, focus management and screen-reader support.

**Accessibility (WCAG 2.2 AA)** is a rule, not a phase: labels on every input, errors linked to their field, keyboard-only use works, contrast checked. ESLint (`jsx-a11y`) catches the common mistakes. A nice side effect: tests find elements the way a user does (`getByRole('button', { name: 'Save' })`), which only works if the UI is accessible.

**Fonts** (Inter, JetBrains Mono) are self-hosted: no request to Google — faster and more private.

---

## 13. Tests: the pyramid

```
            ▲   E2E (Playwright)          7–8 tests   slow, very realistic
           ▲▲▲  Integration               29 tests    real database, real HTTP
         ▲▲▲▲▲▲ Unit / component          ~95 tests   fast, many
```

| Layer | Tool | Tests what | Example |
|---|---|---|---|
| Backend unit | JUnit 5 + Mockito + AssertJ | One service, dependencies faked | `ProjectServiceTest` |
| Backend integration | `@SpringBootTest` + **Testcontainers** + MockMvc | The full backend with a **real PostgreSQL** in Docker | `ProjectControllerIT`: 401 without token, 404 for another user's project, 409 on duplicate name… |
| Frontend component | Vitest + Testing Library + **MSW** | Pages through the real router, API faked at the network level | `ProjectListPage.test.tsx` |
| E2E | **Playwright** | The whole stack in a real browser | `projects.spec.ts`: create → edit → archive → delete |

**Key choices and why:**
- **Testcontainers, not H2.** H2 is an in-memory database that *pretends* to be PostgreSQL. Tests pass on H2 and fail in production. Testcontainers starts a real PostgreSQL in Docker for the tests.
- **MSW fakes the network, not our code.** The fake API (`src/test/msw/`) follows the backend's rules and error codes, so the frontend code under test is exactly the production code.
- **Security tests are mandatory:** every protected endpoint is tested with no token (401), another user (404) and the right user (success).
- **Every E2E test registers its own user**, so tests never share data and can run in parallel.
- **No retries.** A test that sometimes fails is a bug to fix, not to hide.
- **Coverage gate: 80% of lines on logic** (services, hooks, utils). It's a floor, not a goal.

> **Lesson learned:** curl said login worked through nginx; a real browser got 403. The browser sends an `Origin` header that curl doesn't — and nginx was forwarding the host without the port, so Spring thought the request came from another site. Only the E2E test in a real browser caught it. That's the value of the top of the pyramid.

---

## 14. Code quality tools

Machines check the boring things so code review can focus on the important ones.

| Tool | Area | Checks | Runs |
|---|---|---|---|
| **Spotless** (google-java-format) | Backend | Formatting — and fixes it | `./mvnw verify` / `spotless:apply` |
| **Checkstyle** | Backend | Bans Lombok, `System.out`, `@Autowired`, star imports | `./mvnw verify` |
| **Error Prone** | Backend | Common bug patterns, **at compile time** | Every compile |
| **JaCoCo** | Backend | Coverage ≥ 80% on services | `./mvnw verify` |
| **Prettier** | Frontend | Formatting | `pnpm format` |
| **ESLint** (typescript-eslint strict, react-hooks, jsx-a11y, i18next) | Frontend | Type-aware bugs, hook rules, accessibility, hardcoded text, `dangerouslySetInnerHTML` | `pnpm lint` |
| **TypeScript** | Frontend | Types | `pnpm typecheck` |
| **Vitest coverage** | Frontend | Coverage ≥ 80% on logic | `pnpm coverage` |

**Why format automatically?** Formatting discussions in code review are a waste of time, and auto-formatting makes diffs show only real changes.

---

## 15. Docker

### Why Docker at all
"It works on my machine" disappears: the database, backend and frontend run the same way on every computer and in CI. One command starts everything: `docker compose up --build`.

### Multi-stage images
Each image is built in two stages:

```
infra/backend/Dockerfile
  Stage 1 "build":   eclipse-temurin:25-jdk   → ./mvnw package → app.jar
  Stage 2 "runtime": eclipse-temurin:25-jre-alpine + app.jar      ← only this ships

infra/frontend/Dockerfile
  Stage 1 "build":   node:24-alpine           → pnpm build → dist/
  Stage 2 "runtime": nginx-unprivileged       + dist/            ← only this ships
```
**Why?** The compilers and build tools (hundreds of MB, more attack surface) stay in stage 1. The final image has only what's needed to run.

| Practice | Why |
|---|---|
| **Non-root user** | If an attacker breaks into the app, they're not root in the container |
| **`apk upgrade`** in the runtime stage | Picks up OS security fixes released after the base image |
| **Pinned versions** (`25-jre-alpine`, `1.31-alpine`) | Builds are reproducible; Dependabot proposes upgrades |
| **Health checks** | Docker knows when a service is *ready*, not just started. The backend waits for a healthy database; the frontend for a healthy backend. |
| **No secrets in images** | Secrets come from environment variables at runtime |

### nginx: same origin
nginx serves the SPA and forwards `/api/*` to the backend. To the browser, everything comes from one origin (`localhost:3000`): no CORS needed, and the refresh cookie just works. nginx also adds the security headers (CSP…) and caches the hashed asset files for a year.

### Dev workflow
| You're working on | Run |
|---|---|
| Nothing in particular — just see the app | `docker compose up --build` |
| Frontend (instant reload) | `docker compose up -d db backend` + `pnpm dev` |
| Backend | `docker compose up -d db` + run Spring Boot from the IDE |

**Why not hot reload inside containers?** Mounting source code into containers is slow on Windows/macOS and breaks native packages. Running the part you're changing locally is faster and simpler. See the [Docker guide](docker.md).

---

## 16. CI: GitHub Actions + Dependabot

**CI** (*continuous integration*) runs every check on a clean machine for every pull request. Red = don't merge.

```
                ┌──► backend    ./mvnw verify  + openapi.json up to date?
 PR opened ─► changes ──► frontend   lint, types, tests, build + generated client up to date?
 (what changed?)├──► e2e        docker compose up + Playwright
                └──► security   gitleaks (secrets) + Trivy (vulnerable dependencies)
```

| Choice | Why |
|---|---|
| **Path filters** (`changes` job) | A docs-only change doesn't need 4 minutes of E2E |
| **"Up to date" checks** for `openapi.json` and the generated client | Nobody can forget to regenerate |
| **gitleaks** over the whole history | A leaked key in an old commit is still leaked. If it fires: **rotate the secret**, deleting it isn't enough. |
| **Trivy** on the frontend lockfile | Known vulnerabilities (HIGH/CRITICAL) block the merge |
| Third-party actions pinned by **commit SHA** | A compromised action tag can't inject code into our pipeline |
| `permissions: contents: read` | Least privilege: CI can't push or change settings |

**Dependabot** opens a pull request each week to update dependencies (Maven, npm, Docker images, GitHub Actions). The CI tests each update before you merge it. Some updates need human judgment: for example a PostgreSQL major version needs a data migration, and Node should stay on LTS (even) versions.

**Trunk-based Git:** short branches (`feat/…`, `fix/…`), one pull request each, squash-merged into `main`. Commit messages follow *Conventional Commits* (`feat(project): add archive endpoint`), so history reads like a changelog.

---

## 17. The AI layer: Claude Code

The boilerplate is built to be developed **with** an AI assistant that behaves like a disciplined senior developer. Four pieces make that happen:

| Piece | Where | What it does |
|---|---|---|
| **Briefing** | `CLAUDE.md` | Read at the start of every session: map of the repo, commands, workflow, non-negotiables |
| **Rules** | `.claude/rules/*.md` | The coding standards. Some load only for matching paths (frontend rules when editing `frontend/**`). Same rules for humans and AI. |
| **Agents** | `.claude/agents/` | Specialists with their own instructions and tools: `architect` plans, `code-reviewer` and `security-reviewer` review (read-only), `test-writer`, `debugger`… |
| **Skills** | `.claude/skills/` | Step-by-step recipes: `/new-feature`, `/fix-bug`, `/new-migration`, `/sync-api`, `/new-adr`… |
| **Hooks** | `.claude/hooks/` + `settings.json` | Code that runs automatically: formats every edited file, **blocks** editing `.env`/committed migrations/generated code, **blocks** dangerous commands (force push, `DROP TABLE`) |

**Why rules + hooks, and not just instructions?** Instructions can be forgotten; hooks can't. Anything that must *never* happen (editing a committed migration, leaking `.env`) is enforced by a hook. Everything that needs judgment is a rule.

**The workflow it enforces:**
- Feature: spec → plan → **human approval** → code with tests → review → PR
- Bug: **failing test first** → fix → test passes → PR (exactly how the i18n bug was fixed)

More detail in the [AI setup guide](ai-setup.md).

---

## 18. Lessons from real bugs

Each of these happened while building the boilerplate. Each one is now prevented by a test or a rule.

| Bug | Root cause | Caught by | Lesson |
|---|---|---|---|
| Token valid 899 s instead of 900 s | Two different clocks read "now" | Integration test | Inject one `Clock`; never call `Instant.now()` in services |
| Login 403 through nginx (but OK with curl) | nginx sent `Host` without the port, so Spring saw a cross-origin request | E2E in a real browser | Test through the real path, with a real browser |
| Frontend container "unhealthy" | `localhost` resolved to IPv6 in Alpine; nginx listens on IPv4 | Docker health check | Use `127.0.0.1` in health checks |
| 5 critical CVEs in the nginx image | The stable image lagged behind a security fix | Trivy scan | Scan images; prefer mainline nginx |
| CI: `./mvnw: Permission denied` | File committed from Windows without the executable bit | First CI run | `git update-index --chmod=+x`; CI on Linux catches Windows-only assumptions |
| `openapi.json` changed after every Windows build | JSON written with CRLF line endings | Fresh-clone verification | Normalize generated files to LF |
| Portuguese UI showed `login.title` | i18n option treated `pt-PT` as unsupported | **You**, testing manually | Test in your users' language; manual testing still matters |

---

## 19. Glossary

| Term | Meaning |
|---|---|
| **ADR** | Architecture Decision Record: a short document saying what was decided and why |
| **API** | The set of URLs the backend exposes (`/api/v1/projects`) |
| **CI** | Continuous Integration: automatic checks on every change |
| **CORS** | Browser rule that blocks a page from calling another origin's API unless allowed |
| **CSP** | Content Security Policy: header telling the browser which scripts/styles may run |
| **CSRF** | An attack where another site makes your browser send a request with your cookies |
| **CVE** | A publicly known security vulnerability, with an id |
| **DTO** | Data Transfer Object: the shape of data sent over the API (not the database entity) |
| **E2E** | End-to-end test: the whole system, through a real browser |
| **Entity** | Java class mapped to a database table |
| **HMR** | Hot Module Replacement: the browser updates as you save, keeping state |
| **httpOnly cookie** | Cookie JavaScript cannot read |
| **IDOR** | Accessing someone else's data by changing an id in the request |
| **JWT** | JSON Web Token: signed JSON that proves identity until it expires |
| **Migration** | A versioned SQL file that changes the database schema |
| **Monorepo** | One repository for several parts (backend, frontend, infra) |
| **Origin** | Scheme + host + port, e.g. `http://localhost:3000` |
| **SPA** | Single Page Application: loads once, then only exchanges data |
| **Testcontainers** | Library that starts real services (PostgreSQL) in Docker for tests |
| **Token rotation** | Replacing a token with a new one on each use |
| **XSS** | Cross-site scripting: an attacker's script running on your page |
