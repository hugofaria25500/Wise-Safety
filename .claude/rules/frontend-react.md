---
paths:
  - "frontend/**"
---

# Frontend rules — React + TypeScript

## Folder structure
```
frontend/src/
├── root.tsx                 # HTML document, global providers, root error boundary (route module)
├── routes.ts                # ALL routes, assembled from each feature's routes.ts
├── entry.server.tsx         # build-time HTML render (adds the CSP nonce)
├── app/                     # app shell: providers, layouts, guards; app/routes/ = layout route modules
├── api/
│   ├── generated/           # ← orval output from docs/api/openapi.json. NEVER edit by hand
│   ├── http-client.ts       # every request: auth header, single-flight refresh on 401, correlation-id
│   └── api-error.ts         # ApiError: status, code, fieldErrors, correlationId
├── components/
│   ├── ui/                  # shadcn/ui primitives (Button, Input, Dialog...)
│   └── <shared>.tsx         # shared app components (PageHeader, EmptyState...)
├── features/
│   └── organizations/       # ← reference: the shape every feature follows
│       ├── components/      # feature-only components (table, filters, form/delete dialogs)
│       ├── hooks/           # wrap generated hooks: params, cache invalidation, toasts; URL filters
│       ├── pages/           # route components (OrganizationListPage.tsx)
│       ├── layouts/         # layout route modules of the feature, if any (site/layouts/SiteLayout.tsx)
│       ├── schemas.ts       # Zod schemas for forms
│       ├── routes.ts        # feature routes (route config, no React imports)
│       └── index.ts         # public API of the feature (only if other features need something)
├── hooks/                   # shared hooks
├── i18n/                    # i18next setup + locales/<lang>/<namespace>.json
├── lib/                     # pure utils (cn, formatters)
├── stores/                  # Zustand stores (client state only)
└── styles/                  # globals.css with design tokens
```
- A feature imports from `components/`, `hooks/`, `lib/`, `api/` and other features **only via their `index.ts`**.
- Use the `@/` path alias (`@/components/ui/button`), not long relative paths (`../../../`).

## TypeScript
- `strict: true`, plus `noUncheckedIndexedAccess`. No `any` — use `unknown` and narrow. No `@ts-ignore` (use `@ts-expect-error` with a reason, if ever).
- `type` for props and unions; `interface` only when extending is needed. Be consistent within a file.
- API types come from the generated client — never redefine them by hand.
- Prefer named exports. Default export only where a tool requires it.

## Components
- Function components only. One exported component per file; the file name equals the component name.
- Props typed as `type XProps = { ... }`. Destructure in the signature.
- Keep components small: if JSX goes past ~100 lines or has several responsibilities, extract.
- Pages compose; components render; hooks hold logic. Business logic doesn't live in JSX.
- No inline `style={{}}` — use Tailwind classes (see `frontend-styling.md`).
- Conditional classes via `cn()` from `@/lib/utils` (merges Tailwind classes, last wins).
- Lists need a stable `key` (the entity id, never the array index for dynamic lists).

## State — where things live
| Kind of state | Tool |
|---|---|
| Server data (anything from the API) | **TanStack Query** (via generated hooks) |
| Form state | **React Hook Form** |
| URL state (filters, page, tabs) | **Search params** (React Router) |
| Global client state (theme, session user, sidebar) | **Zustand** store in `stores/` |
| Local UI state | `useState` / `useReducer` |

- Never copy server data into Zustand or `useState`. Query is the cache.
- After mutations, invalidate the related queries (or update the cache) — don't refetch manually.

## Data fetching
- Use the orval-generated hooks (`useListOrganizations`, `useCreateOrganization`...); wrap them in feature hooks when you need to add behavior (toasts, invalidation). Import the generated hook with an alias (`useCreateOrganization as useCreateOrganizationRequest`) and export the wrapper under the plain name.
- After a mutation, invalidate by the generated key prefix: `queryClient.invalidateQueries({ queryKey: getListOrganizationsQueryKey() })`.
- Always handle the 3 states: **loading** (skeleton), **error** (message + retry), **empty** (EmptyState component).
- API errors arrive as `ApiError` (with the backend `code`). Show them with `useErrorMessage()` — it translates codes from the `errors` namespace.

## Forms
- React Hook Form + `zodResolver(schema)`. Schema in the feature's `schemas.ts`.
- Zod messages are **error codes** (`{ error: 'organization.name.required' }`), the same format as the backend, translated in `errors.json`.
- Fields: use `<TextField label error {...register('name')} />` — it wires label, `aria-invalid`, `aria-describedby` and translation.
- Server errors: `applyServerErrors(error, form.setError, { 'organization.nameAlreadyExists': 'name' })`; form-level ones show in `<FormAlert code={errors.root?.server?.message} />`.
- Zod limits must match the backend (`max` length = DB column size).
- Show field errors under the field; disable the submit button while submitting; show server errors (409, 422) on the form.

## Routing
- React Router **framework mode** with `ssr: false` (ADR 0008): static files for nginx, public pages prerendered. Config in `react-router.config.ts`.
- Each feature declares its routes in `routes.ts` with `route('path', 'features/x/pages/XPage.tsx')` (paths from `src/`); `src/routes.ts` assembles them. Import those files directly there: the build reads them in Node.
- A page file is a **route module**: it keeps its named export and adds `export default XPage;` at the end. Layouts that need a guard get a small module in `app/routes/`.
- Every route module is code-split automatically. Protected routes are wrapped by `RequireAuth`; admin routes live under `/admin` behind `RequireRole requiredRole="ADMIN"` + `AdminLayout`.

## Performance
- Don't optimize prematurely: `useMemo`/`useCallback` only for measurable issues or referential stability for deps.
- Lazy-load routes and heavy components. Images have explicit width/height.

## Tests
See `testing.md`. Tests next to the file (`OrganizationListPage.test.tsx`).
- `renderApp('/admin/organizacoes')` renders the real app (the routes from `src/routes.ts`, guards, layouts); `renderWithProviders(<X />)` renders one component; `signIn()` starts logged in as a trainee, `signInAsAdmin()` as an admin.
- The fake API lives in `src/test/msw/` (`handlers.ts` + one `<feature>-handlers.ts` per feature, in-memory `db.ts`, `problem()` for errors). When the backend gains an endpoint or rule, add it there with the same error codes.
- Tests run in English (`en`).
