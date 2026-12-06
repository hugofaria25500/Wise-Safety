# Feature: Training accounts and invitations

- **Status:** Approved
- **Owner:** Hugo Faria
- **Date:** 2026-12-04

## 1. Goal
Only people invited by WiseSafety can use the training area. Staff create accounts in the admin panel. The trainee gets an email link to set a password. Nobody can sign up alone.

## 2. User stories
- As a WiseSafety admin, I want to invite a trainee by email, choosing their organization and courses, so that they get access without me handling passwords.
- As an admin, I want to paste a list of emails and invite them all at once, so that onboarding a 200-person company is quick.
- As an admin, I want to manage organizations (companies and universities), so that I can group trainees and filter metrics.
- As an admin, I want to deactivate an account, so that someone who left their company loses access but their history is kept.
- As an admin, I want to resend an invitation that expired or got lost.
- As a trainee, I want to open the invite link, set my password and land in my courses.
- As a trainee, I want to reset a forgotten password by email.

## 3. Business rules
- **Public registration is removed.** `POST /auth/register` is deleted and the register page goes away. This changes the [Authentication](authentication.md) spec.
- Roles: `ADMIN` = WiseSafety staff; `USER` = trainee. Only admins can create accounts. The first admin is created by a startup command or env-based seed, never by a public endpoint.
- **Invitation:**
  - It creates a user with status `INVITED` and no password.
  - It sends an email with a one-time link (token: random, 32 bytes, stored **hashed**, valid **72 hours**). See [ADR 0007](../adr/0007-transactional-email.md).
  - Accepting the invite sets the password (8–128 chars), sets status to `ACTIVE`, invalidates the token and logs the user in.
  - Resending creates a new token and invalidates the old one.
  - With `app.invitations.email-enabled=false` (dev and tests only) no email is sent and the account is `ACTIVE` at once. See [ADR 0017](../adr/0017-invitations-email-flag.md).
- **Bulk invite:**
  - Up to 500 emails per batch, one organization and a set of courses for the whole batch.
  - Invalid emails are reported per line.
  - Emails that already exist are **not** re-invited. They are only enrolled in the chosen courses, and reported as "existing user".
- **Password reset:** "forgot password" always answers the same way, whether or not the email exists. It sends a one-time link valid for 1 hour, only to `ACTIVE` users.
- **Deactivate:** status becomes `DISABLED`, all refresh tokens are revoked, login fails with the generic "invalid credentials". Progress and results are kept. Reactivating restores access.
- Access never expires.
- Organization: name required and unique (case-insensitive), max 160; type `COMPANY` | `UNIVERSITY` | `OTHER`. A user belongs to at most one organization, which is optional.
- An organization can't be deleted while it has users.

## 4. Permissions
| Action | Who |
|---|---|
| Invite / bulk invite / resend / deactivate / reactivate users | ADMIN |
| Manage organizations | ADMIN |
| List and view users | ADMIN |
| Accept invite, reset password | Public (with a valid token) |
| Change own password and display name | Authenticated user |

## 5. Data model
| Table | Field | Type | Rules |
|---|---|---|---|
| organizations | name | varchar(160) | unique (lower) |
| | type | varchar(20) | COMPANY / UNIVERSITY / OTHER |
| users (changed) | status | varchar(20) | INVITED / ACTIVE / DISABLED |
| | password_hash | varchar | **nullable** while INVITED |
| | organization_id | uuid | FK organizations, nullable |
| | language | varchar(5) | `pt-PT` / `en`, for emails |
| | last_login_at | timestamptz | |
| account_tokens | user_id, type, token_hash, expires_at, used_at | | type: INVITE / PASSWORD_RESET |
| email_outbox | recipient, template, params (jsonb), status, attempts, sent_at, last_error | | see ADR 0007 |

## 6. API
| Method | Path | Success | Errors |
|---|---|---|---|
| GET | /api/v1/admin/users?q=&organizationId=&status=&page= | 200 page | 401, 403 |
| POST | /api/v1/admin/users/invitations | 201 | 400, 409 `user.emailAlreadyUsed` |
| POST | /api/v1/admin/users/invitations/bulk | 200 (per-line report) | 400 |
| POST | /api/v1/admin/users/{id}/resend-invitation | 202 | 404, 422 `user.notInvited` |
| POST | /api/v1/admin/users/{id}/deactivate · /reactivate | 200 | 404 |
| GET/POST/PUT/DELETE | /api/v1/admin/organizations[/{id}] | 200/201/204 | 409 `organization.nameAlreadyExists`, 422 `organization.hasUsers` |
| POST | /api/v1/auth/invitations/accept | 200 + cookie | 400, 410 `auth.tokenInvalidOrExpired` |
| POST | /api/v1/auth/password-reset/request | 202 (always) | 400 |
| POST | /api/v1/auth/password-reset/confirm | 204 | 400, 410 |
| DELETE | /api/v1/auth/register | *(removed)* | |

## 7. UI
- Admin `/admin/utilizadores`: table (search, filter by organization/status), "Convidar" dialog, "Convidar vários" page (textarea + organization + courses → report), actions to resend, deactivate and reactivate.
- Admin `/admin/organizacoes`: list and form.
- Public: `/convite/:token` (set password), `/recuperar-password`, `/recuperar-password/:token`.
- Login page: link "Esqueci-me da password". The register page is removed.

## 8. Edge cases & errors
- Expired or used token → a friendly page with "ask WiseSafety for a new invite".
- An admin deactivating themself → 422 `user.cannotDeactivateSelf`.
- Bulk list with duplicates → deduplicated before processing.
- Daily email limit reached → invites stay `queued`, and the admin sees the state.

## 9. Tests
- Unit: invitation service (token hashing, expiry, resend), bulk parsing and report, password reset.
- Integration: every admin endpoint 401/403/success; accept-invite flow end to end with Mailpit/outbox; disabled user can't log in or refresh.
- Frontend: invite dialog, bulk report, accept-invite and reset pages.
- E2E: admin invites a user → user accepts from the email (Mailpit API) → lands in "As minhas formações".

## 10. Out of scope
CSV file import (the textarea covers it), self-registration, MFA, client-side HR managers, SSO.
