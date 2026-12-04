# ADR 0014 — A per-request CSP nonce for the router's inline scripts

- **Status:** Accepted
- **Date:** 2026-12-04

## Context
[ADR 0008](0008-public-website-seo-rendering.md) moved React Router to framework mode (`ssr: false`), so pages can be prerendered to HTML. The generated HTML now contains **inline scripts**: the router's context, its route manifest and the data for hydration.

Our CSP has `script-src 'self'`, which blocks inline scripts. Without a fix, the app would not start. The HTML files are static, served by nginx, with no server code per request.

## Options considered
### Option A — `'unsafe-inline'` in `script-src`
- ✅ One word to change.
- ❌ Removes most of the CSP's protection against XSS.

### Option B — Hashes of every inline script in the CSP
- ✅ Fully static.
- ❌ The scripts differ per prerendered page (they carry page data). The header would need a list of hashes, regenerated on every build and growing with every page.

### Option C — A nonce added by nginx on every request
- ✅ The build puts a fixed placeholder on every inline script (`<Scripts nonce>`, `<ScrollRestoration nonce>`, and `src/entry.server.tsx` for the streamed scripts).
- ✅ nginx replaces the placeholder with `$request_id` (128 random bits per request) via `sub_filter`, and sends the same value in the CSP header.
- ✅ One placeholder covers every page, now and later.
- ❌ HTML responses are rewritten by nginx. This is cheap, and HTML is never cached anyway (`Cache-Control: no-cache`).

## Decision
We choose **Option C**. The CSP stays strict without a list to maintain.

## Consequences
- `CSP_NONCE` (`frontend/src/app/csp-nonce.ts`) is the only placeholder. Any new inline script must use it.
- Anything that serves our HTML must replace the placeholder, or the app won't start. That covers nginx today and the publication meta endpoint planned in ADR 0008. The e2e test `security.spec.ts` checks that it does.
- Fonts are no longer inlined as `data:` URIs by Vite, because `font-src 'self'` blocks them.
