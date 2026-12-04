# ADR 0010 — Rich text editor for publications

- **Status:** Accepted
- **Date:** 2026-12-04

## Context
WiseSafety staff (non-technical) will write news, case studies and events in the admin panel. They need headings, bold text, lists, links and images.

The security rules forbid rendering untrusted HTML (`dangerouslySetInnerHTML`) unless it is sanitized and justified.

## Options considered
### Option A — Tiptap, content stored as JSON
- ✅ A WYSIWYG editor that feels like Word/Google Docs to staff.
- ✅ Content is stored as **structured JSON**, not HTML. The public page renders it with Tiptap in read-only mode, so **no raw HTML is injected** and there is nothing to sanitize.
- ✅ We enable only the elements we allow (headings H2–H3, bold, italic, lists, links, images, quotes).
- ❌ A new frontend dependency, and the JSON is Tiptap-specific.

### Option B — Markdown textarea + react-markdown
- ✅ Simple, portable text.
- ❌ Staff must learn Markdown syntax. A poor experience for the target users.

### Option C — HTML editor (e.g. Quill) + DOMPurify
- ✅ Mature.
- ❌ Stores HTML, so we depend on the sanitizer always being correct.

## Decision
We choose **Option A (Tiptap, JSON storage)**.

- Content is stored in a `jsonb` column. The backend checks it against an allow-list of node and mark types and **rejects** anything else (400).
- Links: only `https:` and `mailto:`. External links open with `rel="noopener noreferrer"`.
- Images are uploaded to the public `media` R2 bucket ([ADR 0009](0009-hosting-dns-and-free-tier-infrastructure.md)): JPEG, PNG or WebP only, max 5 MB, resized to max 1600 px wide and converted to WebP by the backend.
- The page meta description comes from a separate plain-text `summary` field, not from the body.

## Consequences
- New frontend dependencies: `@tiptap/react` and `@tiptap/starter-kit` (+ link and image extensions), loaded only in the admin and publication pages to keep the home page light.
- No `dangerouslySetInnerHTML` anywhere. The security rule holds without an exception.
- If we ever leave Tiptap, the JSON must be converted (Tiptap can export HTML).
