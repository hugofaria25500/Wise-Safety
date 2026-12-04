# Frontend — React SPA

React 19 · TypeScript (strict) · Vite · Tailwind CSS 4 · shadcn/ui · TanStack Query · React Router · React Hook Form + Zod · i18next.
Rules: [frontend-react](../.claude/rules/frontend-react.md) · [styling & design system](../.claude/rules/frontend-styling.md).

## Run it

| What                                                                       | Command                                        |
| -------------------------------------------------------------------------- | ---------------------------------------------- |
| Install                                                                    | `pnpm install`                                 |
| Dev server (needs the backend on :8080: `docker compose up -d db backend`) | `pnpm dev` → http://localhost:5173             |
| Tests                                                                      | `pnpm test` (watch mode: `pnpm test:watch`)    |
| Coverage (80% gate on logic)                                               | `pnpm coverage`                                |
| Lint / types / format                                                      | `pnpm lint` · `pnpm typecheck` · `pnpm format` |
| Production build                                                           | `pnpm build` → `build/client/`                 |
| E2E tests (stack running: `docker compose up -d --build --wait`)           | `pnpm e2e` (first time: `pnpm e2e:install`)    |
| Regenerate the API client                                                  | `pnpm api:generate`                            |

Log in with the dev demo account: **demo@example.com / Password123!**

In development the browser only talks to Vite; Vite forwards `/api` to the backend (`API_PROXY_TARGET`, default `http://localhost:8080`). Same origin means the refresh-token cookie works without CORS.

## How the code is organized

```
src/
├── root.tsx              HTML document + global providers (React Router framework mode)
├── routes.ts             all routes, assembled from each feature
├── entry.server.tsx      build-time HTML render (CSP nonce, ADR 0014)
├── app/                  shell: providers, layouts, route guards
├── api/
│   ├── generated/        ← orval output from docs/api/openapi.json. NEVER edit
│   ├── http-client.ts    every request: token, refresh on 401, errors → ApiError
│   └── api-error.ts      ApiError (status, code, fieldErrors, correlationId)
├── components/
│   ├── ui/               shadcn/ui primitives (Button, Dialog, ...)
│   └── *.tsx             shared app components (PageHeader, EmptyState, TextField, ...)
├── features/
│   ├── auth/             login, register, logout
│   ├── training/         the trainee's courses
│   └── organizations/    ← REFERENCE FEATURE — copy this shape
├── hooks/                shared hooks (useErrorMessage, useDebouncedValue, useApplyTheme)
├── i18n/                 i18next setup + locales/{pt-PT,en}/<namespace>.json
├── lib/                  pure helpers (cn, format, safe-redirect, form-errors)
├── stores/               Zustand: auth (memory only), theme (persisted)
├── styles/globals.css    DESIGN TOKENS — colors, fonts, radius
└── test/                 test setup, fake API (MSW), render helpers
```

A feature folder:

| File          | Job                                                               |
| ------------- | ----------------------------------------------------------------- |
| `schemas.ts`  | Zod schemas for forms (messages are error codes)                  |
| `hooks/`      | Wrap generated API hooks: list params, cache invalidation, toasts |
| `components/` | Feature-only UI                                                   |
| `pages/`      | Route components                                                  |
| `routes.tsx`  | The feature's routes (lazy-loaded)                                |
| `index.ts`    | Public API — other code imports only from here                    |

## Talking to the API

1. The backend contract is generated into `docs/api/openapi.json` (`./mvnw verify`).
2. `pnpm api:generate` turns it into typed functions + hooks: `useListProjects`, `useCreateProject`...
3. Feature hooks wrap them (e.g. `features/projects/hooks/useProjects.ts`).
4. Every call goes through `api/http-client.ts`.

Never write API types by hand — if a type is wrong, fix the backend DTO and regenerate.

## Authentication in the browser

- The access token lives **only in memory** (`stores/auth-store.ts`), never in localStorage.
- On page load, `App` calls `refreshSession()`: the httpOnly cookie restores the session.
- On a 401, the client refreshes once and retries. Concurrent requests share **one** refresh (refresh tokens are single-use).
- `RequireAuth` protects pages; `GuestOnly` sends logged-in users away from login/register.

## Errors and translations

- The backend returns a stable `code` (`project.nameAlreadyExists`). Zod schemas use the same kind of codes (`project.name.required`).
- Every code is translated in `i18n/locales/<lang>/errors.json`. `useErrorMessage()` does the lookup.
- `applyServerErrors()` puts server errors on the right form field.
- Translation keys are type-checked: a missing key is a compile error. ESLint forbids hardcoded text in JSX.

## Styling

Use semantic tokens only (`bg-primary`, `text-muted-foreground`) — never raw colors or pixel values. To rebrand, change `src/styles/globals.css`. Details: [frontend-styling rules](../.claude/rules/frontend-styling.md).

## Tests

- Tests render the **real app** (`renderApp('/projects')`) against a **fake API** (`src/test/msw/handlers.ts`) that follows the backend's rules and error codes.
- `signIn()` starts a test logged in; otherwise tests start logged out.
- Query like a user: `getByRole('button', { name: 'Save' })`, `getByLabelText('Email')`. Tests run in English.
