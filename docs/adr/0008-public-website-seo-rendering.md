# ADR 0008 — Rendering the public website for search engines

- **Status:** Accepted
- **Date:** 2026-12-04

## Context
The app now has two parts in the same frontend:
- **Public website** (home, services, case studies, news, contacts): it must rank on Google and show rich previews when shared on LinkedIn or WhatsApp.
- **Academy and admin panel** (behind login): SEO doesn't matter.

[ADR 0001](0001-baseline-stack-and-conventions.md) made the frontend a client-side SPA, which sends an empty HTML shell:
- Google renders JavaScript, but more slowly and less reliably.
- LinkedIn, Facebook and WhatsApp **do not run JavaScript**, so shared links have no title or image.

Publications (news, case studies, events) are created at runtime from the admin panel, so a build-time step alone can't cover them. We want to keep the current stack and avoid running a Node server in production.

## Options considered
### Option A — Build-time prerender of static routes + server-injected meta tags for publications
- ✅ Static pages (home, services, about, contacts) become full HTML files at build time with React Router's prerendering (framework mode, `ssr: false`). They are served by nginx as today.
- ✅ Publication pages get correct `<title>`, description, `og:*` and `hreflang` tags: nginx sends `/{lang}/noticias/{slug}` (and similar) to a small backend endpoint that returns the SPA `index.html` with those tags filled in.
- ✅ No Node server in production.
- ❌ The body of a publication page is still rendered by JavaScript (Google handles this; social previews only need the meta tags).
- ❌ Moving the router to framework mode is a one-off refactor of `router.tsx`.

### Option B — Full server-side rendering (Node server)
- ✅ Best SEO for every page.
- ❌ A new runtime in production (a Node container), harder caching, and every component must be SSR-safe. Too much for this site.

### Option C — Separate static site generator (Astro, Next.js) for the public site
- ✅ Excellent SEO.
- ❌ A second frontend stack, duplicated design system and i18n. Against "keep the stack".

### Option D — Keep the plain SPA
- ✅ No work.
- ❌ Poor link previews and weaker SEO, which is the main goal of the redesign.

## Decision
We choose **Option A**. The backend also generates `sitemap.xml` (static routes plus published items) and `robots.txt`, which excludes `/academia` and `/admin`.

## Consequences
- Public URLs are language-prefixed (`/pt/...`, `/en/...`) with `hreflang` links. The Academy and admin stay unprefixed and use the user's language setting.
- The backend gets one public, read-only "page meta" endpoint. It is listed as public in the security config.
- If the old domain is kept, the old URLs (`/pt/noticia/<slug>`, anchors) get **301 redirects** in nginx so existing Google rankings carry over.
- Follow-up: refactor the router to framework mode with the prerender list. Check the exact API against the installed React Router version before starting, and update `frontend-react.md` if routing conventions change.
