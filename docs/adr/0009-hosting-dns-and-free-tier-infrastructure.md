# ADR 0009 — Hosting, DNS and free-tier infrastructure

- **Status:** Accepted
- **Date:** 2026-12-04

## Context
We need production hosting for the Docker stack (nginx + Spring Boot + PostgreSQL + ffmpeg worker) at **zero monthly cost**, accepting that a paid upgrade may come later.

Current domain situation for `wisesafety.pt`:
| Item | Today |
|---|---|
| Registrar | DMNS – Domínios, S.A. (expires 2029-06-21) |
| DNS / hosting | InMotion Hosting (`ns.inmotionhosting.com`) |
| Who holds these accounts | **Unknown** (WiseSafety or the agency Optimizing Concepts) |
| Company email `@wisesafety.pt` | Probably also on InMotion: **must be preserved** |

We may or may not keep the existing domain and hosting, so the plan must work either way.

## Options considered
### App server
- **Oracle Cloud "Always Free" ARM VM** (4 vCPU, 24 GB RAM, 200 GB disk): ✅ runs the whole `compose.prod.yml`, with enough CPU for ffmpeg. ❌ Needs a card at sign-up; idle free VMs may be reclaimed (our app is never idle, and we add a health check); free capacity varies by region.
- **Render / Railway / Fly free tiers:** ❌ They sleep, have tiny RAM for a JVM, and offer no persistent Postgres for free.
- **Paid VPS (Hetzner ~€5/month):** ✅ Simplest and most predictable. ❌ Not free. This is **the upgrade path**.

### DNS and CDN
- **Cloudflare free plan:** ✅ Free DNS, CDN, HTTPS and DDoS protection; needed to give R2 a custom domain (`media.wisesafety.pt`); free cookieless Web Analytics. ❌ We must get control of the registrar to change the nameservers.
- **Keep DNS at InMotion:** ✅ Nothing to migrate. ❌ No R2 custom domain; depends on an account we may not control.

## Decision
- **App:** Oracle Cloud Always Free VM running `compose.prod.yml` (nginx, backend + ffmpeg, PostgreSQL). Paid VPS as the documented fallback.
- **DNS:** move `wisesafety.pt` DNS to **Cloudflare free**.
- **Storage:** Cloudflare R2, with two buckets:
  - `videos`: private, presigned URLs only ([ADR 0006](0006-video-storage-and-delivery.md)).
  - `media`: public via `media.wisesafety.pt`, for publication images.
- **Backups:** a nightly `pg_dump` (compressed), uploaded to R2, keeping 14 days. The database is small, so this costs well under 1 GB.
- **Email:** Brevo SMTP ([ADR 0007](0007-transactional-email.md)) with SPF/DKIM records in Cloudflare DNS.

**Domain migration, safe order:**
1. Find out who controls the DMNS (registrar) and InMotion accounts.
2. Copy **every** existing DNS record into Cloudflare, especially **MX, SPF and DKIM for the company mailbox**.
3. Switch the nameservers at DMNS to Cloudflare. The old site keeps working because its records were copied.
4. Point `www` and the apex to the new server only on launch day. Old URLs get 301 redirects ([ADR 0008](0008-public-website-seo-rendering.md)).

**Current situation (2026-12-04): access is unknown, so this is the starting path.** **If we can't get registrar access:** launch on a temporary domain (a Cloudflare-managed domain, ~€10/year, the only cost) and move later. Everything except the domain name stays the same.

## Consequences
- Monthly cost: €0 (only the domain renewal, already paid until 2029).
- Single server: no high availability. Acceptable for this audience, and backups make recovery possible.
- New env vars: R2 credentials and bucket names, mail settings, `PUBLIC_MEDIA_BASE_URL`.
- Follow-up: write `docs/guides/deployment.md` (server setup, Cloudflare, backups, restore test).
