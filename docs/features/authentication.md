# Feature: Authentication

- **Status:** Implemented
- **Date:** 2026-12-03

## 1. Goal
Let people create an account, log in, stay logged in safely, and log out.

## 2. User stories
- As a visitor, I want to register with email and password, so that I can use the app.
- As a user, I want to stay logged in for days without re-typing my password.
- As a user, I want to log out, so that my session can't be used on this device.

## 3. Business rules
- Email is unique, case-insensitive, stored in lower case.
- Password: 8–128 characters.
- New accounts get role `USER`.
- See [ADR 0002](../adr/0002-authentication-with-jwt-and-rotating-refresh-tokens.md) for token rules.

## 4. Permissions
All auth endpoints are public. `GET /users/me` requires a valid access token.

## 5. Data model
`users` (email, password_hash, display_name, role) · `refresh_tokens` (user_id, token_hash, family_id, expires_at, revoked_at).

## 6. API
| Method | Path | Success | Errors |
|---|---|---|---|
| POST | /api/v1/auth/register | 201 + cookie | 400, 409 `user.emailAlreadyUsed` |
| POST | /api/v1/auth/login | 200 + cookie | 400, 401 `auth.invalidCredentials` |
| POST | /api/v1/auth/refresh | 200 + new cookie | 401 `auth.invalidRefreshToken` |
| POST | /api/v1/auth/logout | 204, cookie cleared | — |
| GET | /api/v1/users/me | 200 | 401 |

## 7. UI
Login and register pages; silent refresh on app start; redirect to login on session expiry (`features/auth`, `app/RequireAuth.tsx`).

## 8. Edge cases & errors
- Reused refresh token → family revoked → 401.
- Unknown email and wrong password return the same error.

## 9. Tests
- Unit: `AuthServiceTest`, `RefreshTokenServiceTest`, `UserServiceTest`.
- Integration: `AuthControllerIT`, `UserControllerIT`.
- Frontend: `LoginPage.test.tsx`, `RegisterPage.test.tsx`, `RequireAuth.test.tsx`, `http-client.test.ts`.
- E2E: `frontend/e2e/auth.spec.ts` (register, login, session survives reload, logout, wrong credentials).

## 10. Out of scope
Password reset, email verification, MFA, social login, rate limiting.
