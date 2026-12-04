# ADR 0007 — Transactional email

- **Status:** Accepted
- **Date:** 2026-12-04

## Context
The app must send email for:
- **Invitations:** an admin creates an account and the trainee gets a link to set a password.
- **Password reset.**
- **Contact form:** a notification to WiseSafety when a visitor writes from the public site.

Constraints:
- **Free tier only.**
- Admins may invite hundreds of people at once (≈5,000 trainees per year).
- Email must not block or fail the HTTP request that triggered it.

## Options considered
### Option A — Brevo free plan over SMTP
- ✅ Free: **300 emails/day**, no monthly cap. Good EU deliverability.
- ✅ Plain SMTP: we use `spring-boot-starter-mail`, with no vendor SDK and no lock-in.
- ❌ 300/day means a 600-person invite takes 2 days.

### Option B — Resend free plan
- ✅ Nice API.
- ❌ Only 100/day and 3,000/month on the free plan.

### Option C — Amazon SES
- ✅ Very cheap (~$0.10 per 1,000) and no daily cap in practice.
- ❌ Not free, and needs an AWS account plus sandbox approval.

## Decision
We choose **Option A (Brevo over SMTP)**, behind an **outbox table**.

- Every email is first saved to an `email_outbox` table in the same transaction as the business change. If that change rolls back, no email is sent.
- A `@Scheduled` sender reads pending rows and sends them by SMTP. It stops for the day at a configurable **daily limit** (default 280, below Brevo's 300).
- Failed sends are retried with backoff, up to 5 attempts, then marked `FAILED` and shown in the admin panel.
- Email text comes from templates in `pt-PT` and `en`, chosen by the recipient's language.
- **Dev:** **Mailpit** in `compose.yml` catches every email locally.

Because we use plain SMTP, moving to SES or a paid Brevo plan later is only a config change (`MAIL_HOST`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_DAILY_LIMIT`).

## Consequences
- Requests never wait for SMTP. A provider outage delays emails but loses none.
- Large invite batches are spread over days. The admin panel shows each invite's state (`queued`, `sent`, `failed`).
- Deliverability needs **SPF and DKIM DNS records** for the sending domain (see [ADR 0009](0009-hosting-dns-and-free-tier-infrastructure.md)).
- Invite and reset emails contain one-time tokens. They are stored **hashed** in the DB and never logged (security rules).
- New dependency: `spring-boot-starter-mail`. It is part of Spring Boot, so it is not a new kind of library.
