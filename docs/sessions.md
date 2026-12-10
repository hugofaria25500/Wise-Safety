# Session log

A short history of the work, newest first. **Read it at the start of a session** to know what exists,
what was decided and what is still open. **Add an entry at the end of every session** (use `/log-session`).

## How to write an entry

- One entry per working session, headed `## YYYY-MM-DD — short title`. Same day, same topic: extend the entry.
- Keep it to about 10 lines. Link PRs (`#30`), specs and ADRs instead of repeating them.
- Sections: **Done**, **Decisions** (and why), **Open** (what is left, known gaps).
- Facts only. Never put secrets, passwords or personal data here.

---

## 2026-12-10 — Courses own their modules
**Done**
- Phase 1 of the training structure ([training-courses.md](features/training-courses.md), [ADR 0022](adr/0022-courses-own-their-modules.md), superseding ADR 0016): a module belongs to one course and has a place in it. Migration `V2026_12_10_1800`: `training_categories` becomes `training_courses`, modules get `course_id` and `position`, the link table is dropped.
- Admin API built around the course: `GET /courses/{id}` returns its modules and lessons in order; `POST /courses/{id}/modules` and `PUT /courses/{id}/module-order`. The module list and module page endpoints, and the "module in use" rule, are gone.
- Admin UI: `/admin/cursos` shows one card per course (status, size, lessons without video). "Novo curso" creates a draft and opens `/admin/cursos/:id`, where the whole course is built: edit, publish or back to draft, delete; numbered module panels (move, edit, delete) with their lessons and videos inside.
- Trainee area: courses instead of categories; the breadcrumb always shows the course.
- Verified: backend `verify` (44 unit, 112 integration), frontend 212 tests, lint, types and format, e2e 16.

**Decisions**
- Existing data: a module that was in several categories stays in the oldest one; modules in none are deleted (test data only).
- The move buttons stay disabled until the course is reloaded, because a new order changes the versions the next move sends.

**Open**
- Step 2 of the spec: several MP4 files dropped on a module, one lesson per file.
- Phases 2 to 5: quizzes and final exam, trainee grades, temporary passwords and courses per organization, results and statistics.
- A move button loses keyboard focus while it is disabled during the save (as before).

## 2026-12-10 — App shell and roles apart
**Done**
- After feedback on the first redesign PR (#40): one app shell for both signed-in areas, a sidebar from the top to the bottom of the screen (logo, navigation, the signed-in person with sign-out) instead of the card sidebar.
- Roles apart: admins work only in `/admin`, trainees only in `/formacao`. Login and the guards send each role home; the backend answers 403 to admins on `/api/v1/training/**`.
- Light only, with no theme or language switch in the app ([ADR 0020](adr/0020-light-theme-and-no-switches-in-the-app.md)). The soft blue-grey tones are now the base palette.
- "Categorias" are "Cursos" in the texts and URLs (`/formacao/cursos/:id`, `/admin/cursos`).
- Verified: frontend 202 tests, backend `verify`, e2e 16.

**Decisions**
- To see the trainee area, staff sign in with a trainee account.
- The app follows the language chosen on the public site, or else the browser's.

**Open**
- Course structure asked by the user, plan proposed and waiting for approval: course → modules → lessons (no shared modules, would supersede ADR 0016), a quiz per module, a final exam per course, trainee grades, and admin sections for accesses, results and statistics.
- Local branch `feat/admin-redesign` (not pushed) holds an outdated draft spec and an ADR numbered 0020 that must be renumbered.
- Removing the email invitations in favour of temporary passwords is not confirmed yet.

## 2026-12-10 — Public site always light
**Done**
- Training screens redesign, phase 1 started (spec [training-redesign.md](features/training-redesign.md), approved): first PR is the visual base — the public site's soft tones in the light theme, a logo-colour line under the header, a card-style sidebar with each category's progress, and breadcrumbs on the category, module and lesson pages. Next PRs: overview, category and module, lesson. Phase 2 (admin) comes after.
- Hero background is now a montage of five photos side by side (three on a phone), fading in from the middle, under the same blue tint (`HeroMontage`). All five are free-licence placeholders credited in `CREDITS.md`; the single hero photo and its i18n description were removed because the photos are decorative.
- Section transitions use soft logo-colour gradients: the light panels (services, news, testimonials) fade from a pale green corner to a pale blue one, the Formação panel deepens towards the logo blue, and the hero ends in a thin green-to-blue line. A flat light-green panel was tried first and dropped as odd.
- Pause buttons removed from the hero and the two illustrated scenes: the decorative animations now just run (they still stop with reduced motion). The client names wall and the testimonials carousel keep theirs. Deviation from WCAG 2.2.2 recorded in [ADR 0019](adr/0019-no-pause-button-for-decorative-motion.md).
- The public site no longer turns dark when the visitor's system is in dark mode: its layout keeps it light (`useForceLightTheme`), including the browser's own scrollbar and controls. The Formação and admin areas still follow the theme choice. The forced state is not saved with the preference.
- The light tones are a soft blue-grey instead of pure white (`.site-tones` in `globals.css`, set on the site layout only), with slightly lighter cards. Contrast checked (≥ 5:1 for text).

**Decisions**
- The site is designed in light; its dark bands (hero, Formação panel, footer) stay dark in both themes.

## 2026-12-09 — Landing page motion

**Done**

- Follow-up: the commitment and training photos were replaced by our own animated SVG scenes (a shield with its three pillars; a video lesson with a progress bar and completed badge) that loop on their own, whether or not the visitor scrolls (draw in, rest, wipe out every 10 s), with a pause button on each scene. The hero got a soft "glaze": blurred blue and green light drifting over the photo and a faint sheen sweeping across, also pausable. Then the glaze was refined (two cool soft-light patches, slower) and the key numbers now count up over 3.5 s.
- Hero, after trying a glaze and a montage of animated scenes: back to the photo under a blue tint, with twelve outline safety icons (shield, extinguisher, camera, helmet, siren, lock, exit, megaphone...) rising from the bottom to the top at different paces, as in a reference the user sent. The decorative rings in the page now turn (dotted ring and arcs with dots). One shared pause switch (`useMotionStore`) stops every looping decoration. The glaze, backdrop and montage code was dropped.
- Hero photo changed to a glass office tower lit in blue (Wikimedia Commons, CC BY-SA 2.0, credited in `public/brand/CREDITS.md`), picked after comparing nine candidates in the real hero. It is still a placeholder until WiseSafety supplies its own.
- Home page made lighter and livelier, texts unchanged: hero photo settles with a slow zoom and the title, lead and buttons enter in sequence; a scroll hint points to the content; the three key numbers count up when seen; the nine services have our own line-drawing SVGs that redraw on hover; the commitment and training photos drift with the scroll; two thin logo-gradient rings float behind "Quem somos" and "Contactos".
- Everything stops with reduced motion; nothing loops, so no pause button is needed. New styles are listed in [frontend-styling.md](../.claude/rules/frontend-styling.md) (Motion).
- Also: session log and `/log-session` skill added (#32).

**Decisions**

- Illustrations are our own SVG, not stock images; texts kept as they are (user's choice).
- Only motion that runs once or follows the scroll, to avoid the WCAG 2.2.2 pause rule.

**Open**

- Real photos from WiseSafety still replace the stock ones; spacing between sections was left as it was.

## 2026-12-07 — Video upload, trainee playback, upload fix

**Done**

- Admin uploads one MP4 per lesson straight to the storage with a presigned URL (#29). MP4 only, up to 2 GB.
- Trainees see the catalogue from the API, watch the video and their progress is saved per user (#30).
- Fix (#31): the nginx CSP blocked `blob:` in `media-src`, so every upload failed with "could not be read as a video". Fragmented MP4s (no length in the header) are now read too. Found by running a real upload in Edge; the earlier tests had no CSP.
- Verified: a real 49 MB MP4 uploads in the admin and the lesson shows 30:00 · 50.6 MB. Backend 113 tests, frontend 185, e2e 15.

**Decisions**

- A lesson is visible to trainees only if it has a video and its module is in a published category. Empty modules and categories are hidden.
- Playback URLs are signed and last 4 h; the player refreshes them from `expiresAt`.

**Open**

- Playback of a real video in the trainee area was not checked by hand yet.
- Production (Cloudflare R2): set the bucket CORS by hand and add a lifecycle rule for abandoned `lessons/` uploads ([docker guide](guides/docker.md)).
- Public `POST /auth/register` still exists; deactivating a user does not cut a token they already hold (up to 15 min).
- No enrolment per user or organization yet: everyone sees every published category.
- Frontend tests are slow and can time out when Docker is busy (RTL timeout raised to 4 s).

## 2026-12-06 — Trainee area, admin area, catalogue

**Done**

- Trainee area with categories, shared modules and lessons (#22, #23).
- Admin layout with sidebar, overview and users list (#24); invite users by email with a 72 h link and manage accounts (#25).
- Top navigation removed; the two areas link to each other from the sidebars (#26).
- Admin catalogue API (#27) and the Formações screens to manage categories, modules and lessons (#28).

**Decisions**

- Modules are shared: one module can belong to several categories.
- Clean, minimal look for the training area (no decoration).

## 2026-12-04 — Project start and public site

**Done**

- Project created from the boilerplate (#2); specs and ADRs written first (#1).
- Dev stack with RustFS storage and Mailpit (#4); transactional email outbox (#6, ADR 0013); organizations admin (#7, now the reference feature).
- Router moved to React Router framework mode with a CSP nonce (#8, ADR 0014).
- Public site: shell and home page (#9), real logo and colours (#11, #12), news, contact cards and footer (#14), animations (#15), inset rounded section panels (#21).
- "Academy" renamed to **Formação / Training** everywhere (#13, ADR 0015).
- Login redesigned as a centred card on a clean background (#17, #18).

**Decisions**

- Build the public site first, then the training area.
- Free tiers only; merge to `main` yourself once CI is green (squash).
- Brand: "WiseSafety". Gradients between sections were rejected; use inset panels.

**Open**

- Official vector logo, brand guide and real photos are still pending from the client.
