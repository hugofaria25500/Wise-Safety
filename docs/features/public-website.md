# Feature: Public website (wisesafety.pt redesign)

- **Status:** Approved
- **Owner:** Hugo Faria
- **Date:** 2026-12-04

## 1. Goal
Replace the current one-page site with a modern, fast, multilingual site that:
- shows WiseSafety's real experience (major events and venues, 20+ years, reference clients),
- ranks for its services,
- turns visitors into contact requests.

The navbar links to the private **WiseSafety Academy**.

## 2. Problems with the current site (analysis 2026-12-04)
- A one-page site with anchors: no indexable page per service.
- News frozen in 2017–2018 with no dates; the terms page is "Lorem ipsum"; the EN version is half translated.
- The flagship work (Rock in Rio, NOS Alive, WYD, Coldplay, Ed Sheeran…) is on LinkedIn but **missing from the site**.
- Outdated privacy page, malformed URLs (spaces), missing alt text, no social links.

## 3. Sitemap
| Route (`/pt/...`, `/en/...`) | Content |
|---|---|
| `/` Home | Hero (event video or photo), who we are with the key numbers, the two service areas, how we work (values), featured case studies, client logos, testimonials, latest publications, contact CTA |
| `/servicos/eventos` + one page per service | Event safety plans, crowd management, licensing support, liaison with authorities |
| `/servicos/edificios` + one page per service | Internal safety plans (SCIE), self-protection measures, fire-safety projects, SCIE audits, ANPC inspection, civil-protection plans, training and drills |
| `/casos` and `/casos/:slug` | Case studies (from [Publications](publications.md)) |
| `/noticias` and `/noticias/:slug` | News and events with dates (from [Publications](publications.md)) |
| `/software` | ProSafe and safety records: what it does, screenshots, link to prosafe.pt |
| `/sobre` | History (since 2014), team, values, certifications if any |
| `/contactos` | Form by request type, phones, email, map (Sintra) |
| `/privacidade`, `/termos`, `/cookies` | Real legal texts (to be written or reviewed by WiseSafety) |
| Navbar → **Academia** | Goes to `/academia` (login if not authenticated) |

## 4. Business rules
- Languages: `pt-PT` (default) and `en`, with every text translated through i18n. The Spanish version is dropped: old `/es/` URLs redirect (301) to `/en/`.
- Rendering and SEO per [ADR 0008](../adr/0008-public-website-seo-rendering.md):
  - unique title and description per page,
  - one `h1`,
  - `hreflang`, Open Graph image, sitemap and JSON-LD `Organization`.
- **Contact form:** name, email, phone (optional), organization, request type (Eventos / Edifícios / Software / Academia / Outro), message, consent checkbox.
  - Spam protection: **Cloudflare Turnstile** (free) + a honeypot field.
  - Saved to the DB **and** emailed to WiseSafety ([ADR 0007](../adr/0007-transactional-email.md)).
  - Visible in the admin panel `/admin/contactos`.
- **Analytics:** Cloudflare Web Analytics (free, cookieless), so no cookie consent banner is needed for analytics.
- **Old URLs:** 301 redirects if the domain is kept.
- **Performance:**
  - Lighthouse ≥ 90 on mobile for performance, accessibility, best practices and SEO.
  - Images in AVIF/WebP with `srcset`; the hero video muted, compressed and lazy.
- **Accessibility:** WCAG 2.2 AA (contrast, keyboard, alt text, no auto-advancing carousels without a pause button).
- **Design:**
  - The brand stays "WiseSafety". The training area is branded "WiseSafety Academy".
  - New visual identity on the existing logo. A design proposal is approved before implementation (`ui-designer` agent).

## 5. Permissions
All public pages are public. Contact messages are visible to ADMIN only.

## 6. API
| Method | Path | Notes |
|---|---|---|
| POST | /api/v1/contact-messages | Public, Turnstile token required, rate-limited per IP |
| GET | /api/v1/admin/contact-messages | ADMIN, with a "handled" flag |
| GET | /sitemap.xml, page-meta endpoint | Per ADR 0008, from the backend (with publications) |
| GET | /robots.txt | A static file in `frontend/public/`: it never changes at runtime. It will point to the sitemap once that exists. |

## 7. UI
Built with the existing design system (Tailwind + shadcn/ui tokens), re-themed with WiseSafety colors. Public layout: transparent-on-hero sticky navbar, language switcher, "Academia" button, rich footer (contacts, social links: LinkedIn, Instagram).

## 8. Edge cases
- Turnstile unavailable → the form shows a friendly error and the email/phone as an alternative.
- A missing English translation is a build/lint error, not a silent fallback.

## 9. Tests
- Frontend: each page renders in both languages; contact form validation (Zod) and submission (MSW).
- Integration: contact endpoint validation, Turnstile check mocked at the boundary, rate limit.
- E2E: home → service page → contact form submit.
- CI: Lighthouse budget check on the built site (follow-up).

## 10. Placeholders, open questions and out of scope
**Built with placeholders until WiseSafety provides the real material.** Every placeholder lives in one place (tokens, `public/brand/`, i18n files), so swapping it doesn't touch components.
| Item | Placeholder now |
|---|---|
| Logo | **Real** (from WiseSafety, 2026-12-04): the "WS" ring symbol, redrawn as SVG (`BrandMark`, `favicon.svg`), next to the name. A vector original from WiseSafety would replace the redraw |
| Brand colors | **From the logo**: steel blue and lime green, sampled from it (no official brand guide yet) |
| Photos / hero video | Free-licence stock (e.g. Unsplash/Pexels), credited in `public/brand/CREDITS.md` |
| Event clients | Generic wording ("major music festivals", "international tours", "large sports and religious gatherings") with no client names or logos |
| Certifications | Section hidden (none to show for now) |
| Company story and values on Home | Draft copy ("Quem somos", Rigor / Responsabilidade / Proximidade) until WiseSafety approves the wording |

- **Open:** who controls the DMNS and InMotion accounts is unknown, so we develop and launch on the temporary-domain path of [ADR 0009](../adr/0009-hosting-dns-and-free-tier-infrastructure.md) and move to `wisesafety.pt` when access is sorted.
- Out of scope: Spanish version, blog comments, newsletter, online booking, chat.
