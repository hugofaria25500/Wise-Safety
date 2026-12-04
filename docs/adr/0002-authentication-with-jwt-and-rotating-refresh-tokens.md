# ADR 0002 — Authentication with JWT access tokens and rotating refresh tokens

- **Status:** Accepted
- **Date:** 2026-12-03

## Context
The SPA needs login without depending on an external identity provider (ADR 0001). It must be safe against the common attacks on browser apps: token theft via XSS, CSRF, and stolen long-lived tokens.

## Options considered
### Option A — Server-side session cookie
- ✅ Simple, revocation is immediate.
- ❌ Stateful server, needs CSRF tokens, harder to scale/run several instances without a session store.

### Option B — Long-lived JWT in localStorage
- ✅ Very simple.
- ❌ Any XSS steals a token that works for days; no way to revoke.

### Option C — Short JWT in memory + rotating refresh token in httpOnly cookie
- ✅ Access token lives only in JS memory for 15 minutes; refresh token is unreachable from JS.
- ✅ Stateless API checks; revocation via refresh tokens.
- ❌ More moving parts (refresh endpoint, rotation, frontend retry logic).

## Decision
**Option C.**
- **Access token:** JWT signed with HS256 (shared secret `JWT_SECRET`, ≥ 32 chars), 15 min, claims `sub` (user id), `roles`, `iss`. Built with Spring Security's Nimbus support — no extra JWT library.
- **Refresh token:** 256-bit random value, stored **hashed** (SHA-256) in `refresh_tokens`, 7 days, cookie `refresh_token` with `HttpOnly; SameSite=Strict; Secure; Path=/api/v1/auth`.
- **Rotation:** every refresh revokes the used token and issues a new one in the same *family*.
- **Reuse detection:** presenting an already-used token revokes the whole family (the legitimate user and the attacker both need to log in again).
- **Logout:** revokes the family and clears the cookie.
- **Login errors** never reveal whether an email exists; unknown emails still run a password hash check to keep timing equal.

## Consequences
- The frontend must keep the access token in memory, call `/auth/refresh` on page load and on 401, and make sure **only one refresh runs at a time** (parallel refreshes would trigger reuse detection).
- Switching to asymmetric keys (RS256) later is a config change in `JwtConfig` if other services need to verify tokens.
- Expired/revoked refresh tokens accumulate; a cleanup job can be added when volume matters.
- Rate limiting of login is not included (decided in ADR 0001 scope); add it before exposing the app publicly.
