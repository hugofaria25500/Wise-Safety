# Security rules

Security is not optional and not "later". These apply to every change.

## Secrets
- No secrets in code, config files, tests, logs or commits. Use environment variables.
- Only `.env.example` (with fake values) is committed. Real `.env` files are git-ignored.
- `gitleaks` runs in CI on every push. If it flags something, rotate the secret — removing it from the code is not enough.

## Authentication & authorization
- Access token: JWT, short-lived (15 min), sent in the `Authorization: Bearer` header, kept **in memory** on the frontend (never `localStorage`).
- Refresh token: opaque, stored hashed in the DB, sent as `httpOnly; Secure; SameSite=Strict` cookie scoped to `/api/v1/auth`. Rotated on every use; reuse of an old token revokes the whole family.
- Passwords hashed with BCrypt/Argon2 via Spring Security `PasswordEncoder`. Never log or return them.
- **Deny by default:** every endpoint requires authentication unless explicitly listed as public in the security config.
- Authorization is checked on the backend for every request — hiding a button on the frontend is not security.
- Check **ownership**, not just role: a user may only read/modify resources they own or are allowed to (avoid IDOR).

## Input & output
- Validate all input at the boundary: Bean Validation (`@Valid`) on request DTOs, Zod on frontend forms.
- Never build SQL by string concatenation. Use JPA/Spring Data or bound parameters.
- Never render untrusted HTML (`dangerouslySetInnerHTML` is forbidden unless sanitized with DOMPurify and justified).
- Error responses never expose stack traces, SQL, internal class names or whether a user exists ("invalid credentials", not "user not found").
- Uploaded files: validate type and size, store outside the web root, never trust the original filename.

## HTTP baseline (configured once in `shared/`)
- CORS: explicit allowed origins per environment, never `*` with credentials.
- Security headers: `Content-Security-Policy`, `Strict-Transport-Security` (prod), `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options: DENY`.
- CSRF: not needed for the Bearer-token API; the refresh cookie is `SameSite=Strict` and only accepted on the refresh endpoint.

## Logging
- Never log tokens, passwords, full card numbers, personal documents or full request bodies of auth endpoints.
- Log security events: login success/failure, token reuse detected, permission denied.

## Dependencies
- Dependabot keeps dependencies updated; CI runs dependency vulnerability scans.
- A HIGH/CRITICAL vulnerability blocks the merge unless documented as a false positive.

## When in doubt
Use the `security-reviewer` agent on any change touching auth, permissions, user data, file handling or external input.
