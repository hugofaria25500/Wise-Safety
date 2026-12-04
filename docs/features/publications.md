# Feature: Publications (news, case studies, events)

- **Status:** Approved
- **Owner:** Hugo Faria
- **Date:** 2026-12-04

## 1. Goal
WiseSafety staff publish news, case studies and events on the public site from the admin panel, without a developer.

## 2. User stories
- As an admin, I want to write a publication with a rich text editor, a cover image and a summary, save it as a draft and publish it when ready.
- As an admin, I want to write it in Portuguese and English.
- As an admin, I want to create an **event** with a date (and optional end date and location), so that the site shows upcoming and past events.
- As a visitor, I want to browse news, case studies and events, newest first, and share one on LinkedIn with a proper preview.

## 3. Business rules
- **Type:** `NEWS` | `CASE_STUDY` | `EVENT`.
- **Fields per language** (`pt-PT` required, `en` optional): title (max 160), summary (max 300, plain text, used as the meta description), body (rich text, [ADR 0010](../adr/0010-rich-text-editor-for-publications.md)), slug.
  - Slug: auto-generated from the title, editable, unique per language and type, lowercase and dashes only.
  - If `en` is missing, the publication **is not listed** on the English site.
- **Shared fields:** cover image (required to publish), optional gallery images, tags (e.g. "Eventos", "Edifícios"), `featured` flag (shown on the home page).
  - **Events** also have `event_start` (required), `event_end` (optional, ≥ start), location (optional).
  - **Case studies** may name a client and a venue.
- **Status:** `DRAFT` → `PUBLISHED` → `ARCHIVED` (hidden from the site, kept in the admin).
  - `published_at` is set on first publish and can be edited (to back-date or schedule).
  - A future date means **scheduled**: it appears automatically at that time.
- **Listing:**
  - News and case studies: ordered by `published_at` descending.
  - Events: "Próximos" (`event_start ≥ today`, ascending) and "Anteriores" (descending).
- Changing the slug of a published item keeps the old slug as a 301 redirect.
- Images follow ADR 0010 (type, size, WebP conversion) and are stored in the public `media` bucket.

## 4. Permissions
| Action | Who |
|---|---|
| Create / edit / publish / archive / delete drafts | ADMIN |
| Read published publications | Public |

## 5. Data model
| Table | Key fields |
|---|---|
| publications | type, status, published_at, cover_image_key, featured, event_start, event_end, location, client_name, created_by, updated_by, version |
| publication_translations | publication_id, language, title, slug, summary, body (jsonb) — unique (language, type via publication, slug) |
| publication_tags | publication_id, tag |
| slug_redirects | language, old_slug, publication_id |
| media_files | key, content_type, size_bytes, width, height, uploaded_by |

## 6. API
| Method | Path | Notes |
|---|---|---|
| GET | /api/v1/publications?type=&lang=&tag=&upcoming=&page= | Public, published only |
| GET | /api/v1/publications/{lang}/{slug} | Public. 301 info for old slugs, 404 otherwise |
| CRUD | /api/v1/admin/publications | ADMIN, optimistic locking (`version`) as in the reference feature |
| POST | /api/v1/admin/publications/{id}/publish · /archive | ADMIN |
| POST | /api/v1/admin/media | ADMIN, multipart image upload → returns the public URL |

## 7. UI
- Admin `/admin/publicacoes`: table (type, status, language completeness, dates), editor page with PT/EN tabs, a live preview, publish button, schedule date picker.
- Public: list pages with filter chips, cards (cover, date, tag, summary), detail page with cover, body, share buttons and "Relacionados".
- Home: up to 3 featured items + next upcoming event.

## 8. Edge cases
- Publishing without a cover image or PT content → 422 with the missing fields listed.
- Two admins editing the same publication → the second save gets 409 `resource.stale`.
- Deleting is only allowed for drafts. Published items are archived instead (protects shared links).

## 9. Tests
- Unit: slug generation and uniqueness, scheduling visibility, event ordering, rich text allow-list validation.
- Integration: public endpoints return only published and visible items; admin security; image upload validation (type, size) against MinIO.
- Frontend: editor form, list filters, detail rendering of every allowed node type.
- E2E: admin publishes a news item → it appears on `/pt/noticias` with the right meta tags.

## 10. Out of scope
Comments, newsletter, multiple authors with approval workflow, version history of the body, Spanish language.
