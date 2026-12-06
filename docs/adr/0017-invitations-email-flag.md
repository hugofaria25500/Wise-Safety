# ADR 0017 — A flag to switch invitation emails on and off

- **Status:** Accepted
- **Date:** 2026-12-06

## Context
Accounts are invitation-only. The invitee gets a link that works for 72 hours and chooses a password. In local development and tests there is often no real mail flow, so waiting for an email slows everything down.

## Options considered
### Option A — Always send the email
- ✅ One behaviour everywhere.
- ❌ Dev and e2e tests must read the inbox to activate every account.

### Option B — A flag: `app.invitations.email-enabled`
- ✅ Production behaves exactly as specified; dev and tests can skip the email.
- ❌ Two code paths to test; a wrong flag in production would create accounts with a shared password.

## Decision
We choose **Option B**.

| Flag | What happens on invite |
|---|---|
| `true` | The email is queued (outbox). The account is `INVITED` until the person accepts, within 72 hours. |
| `false` | No email. The account is `ACTIVE` at once, with the password `app.invitations.default-password` (at least 8 characters). |

- `application-prod.yml` sets the flag to `true`, and the `prod` profile refuses to start if it is `false` (an environment variable could override the file).
- Dev reads `INVITATIONS_EMAIL_ENABLED` (default `false`) and `INVITATIONS_DEFAULT_PASSWORD`.
- Startup fails if the flag is `false` and the default password is shorter than 8 characters.

## Consequences
- Local dev and e2e tests can create a user and log in straight away.
- The outbox clears the email params once the email is sent, so delivered links do not stay in the database.
- Both paths have integration tests (`AdminUserControllerIT`, `AdminUserEmailDisabledIT`).
- To try the real flow locally, set `INVITATIONS_EMAIL_ENABLED=true` and open the email in Mailpit (http://localhost:8025).
