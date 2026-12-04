# Testing rules

## What must be tested
- **Every feature** ships with tests at the relevant layers.
- **Every bugfix** starts with a test that reproduces the bug (fails before the fix, passes after).
- Coverage gate: **80% lines on logic** (backend services/domain, frontend hooks/utils/schemas). DTOs, config and generated code are excluded.
- Coverage is a floor, not a goal. Test behavior, not lines.

## Test pyramid
| Layer | Tool | What | Where |
|---|---|---|---|
| BE unit | JUnit 5 + Mockito + AssertJ | Services, mappers, validators — no Spring context | `backend/src/test/.../<feature>/*Test.java` |
| BE integration | `@SpringBootTest` + Testcontainers (real PostgreSQL) + MockMvc | Controllers end-to-end through DB, security rules, migrations | `*IT.java` |
| FE unit/component | Vitest + Testing Library + MSW (fake API in `src/test/msw/`) | Hooks, utils, components, pages through the real router | next to the file: `X.test.tsx` |
| E2E | Playwright against the Docker stack | Critical user journeys only (login, main CRUD). Each test registers its own user. | `frontend/e2e/` |

Never use H2 or an in-memory DB as a PostgreSQL substitute — use Testcontainers.

## How to write tests
- Name tests by behavior: `shouldReturn404WhenProjectDoesNotExist` / `it('shows an error when the name is empty')`.
- Structure: **Arrange / Act / Assert** (or Given / When / Then), visually separated.
- One behavior per test. Multiple asserts are fine if they describe the same behavior.
- Test the public contract, not private methods or implementation details.
- Frontend: query by role/label/text like a user (`getByRole('button', { name: /save/i })`), not by CSS class or test-id unless unavoidable.
- Mock only at boundaries (HTTP via MSW, external services, clock). Don't mock what you own just to make a test pass.
- Tests are independent: no shared mutable state, no order dependency. Each integration test cleans up or uses its own data.
- Use test data builders/factories instead of copy-pasting big object setups.
- No `Thread.sleep` / arbitrary timeouts; use awaitility / `findBy*` / Playwright auto-waiting.

## Security tests (mandatory for protected endpoints)
For each protected endpoint, test at least: unauthenticated → 401, wrong role/not owner → 403/404, valid → success.

## Flaky tests
A flaky test is a bug. Fix it or delete it with an issue — never retry-until-green.
