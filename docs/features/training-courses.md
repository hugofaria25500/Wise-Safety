# Feature: Training categories, modules and lessons

- **Status:** Approved (admin catalogue API and admin screens implemented; video upload, enrollment and the trainee API come next)
- **Owner:** Hugo Faria
- **Date:** 2026-12-06

## 1. Goal
WiseSafety staff organise training into **categories** (âmbitos), each with **modules**, each with video **lessons**. A module can belong to several categories. Trainees browse them from a sidebar.

> History: this replaces the earlier Course → Module → Video structure, see [ADR 0016](../adr/0016-training-structure-categories-modules-lessons.md). Videos are stored as MP4 files, see [ADR 0018](../adr/0018-mp4-videos-without-transcoding.md).

## 2. User stories
- As an admin, I want to create a category and choose its modules and their order.
- As an admin, I want to create a module and add, edit, delete and order its lessons.
- As an admin, I want to upload a video for a lesson and see when it is ready.
- As a trainee, I want to browse the published categories, open a module and watch its lessons.

## 3. Business rules
- **Category (âmbito):** title (max 160), description (max 2000), icon (`FIRE` | `EVENTS` | `FIRST_AID` | `BUILDINGS`), status `DRAFT` | `PUBLISHED`, and an ordered list of modules. Each module appears at most once in a category. Trainees only see `PUBLISHED` categories.
- **Module:** title (max 160), description (max 2000). It can be in many categories; its lessons count towards the progress of each of them.
- **Lesson:** title (max 160), description (max 2000), position inside its module, and a duration that is empty until a video is attached. A lesson belongs to exactly one module. New lessons go to the end; the admin sets the order by sending the full list of lesson ids.
- **Video** (step 3): MP4 only, uploaded straight to the storage with a presigned URL, played back with a short-lived presigned URL. Maximum size is set in configuration.
- Deleting a category keeps its modules. Deleting a module deletes its lessons, and is refused (422 `module.inUse`) while any category includes it.
- Deleting a lesson closes the gap in the module's order.
- Updates carry the `version` the client saw; an old version returns 409. Reordering lessons sends the module's `version` and bumps it.
- Enrollment per user or organization is decided later (see [Training accounts](training-accounts.md)). Until then every signed-in user sees every published category.

## 4. Permissions
| Action | Who |
|---|---|
| Create / edit / delete / order categories, modules, lessons | ADMIN |
| See published categories, modules and lessons, stream videos | Signed-in user |

## 5. Data model
| Table | Key fields |
|---|---|
| training_categories | title, description, icon, status |
| training_modules | title, description |
| training_category_modules | category_id, position, module_id (module FK is RESTRICT) |
| training_lessons | module_id, position, title, description, duration_seconds (nullable) |

## 6. API (admin, all under `/api/v1/admin`)
| Method | Path | Notes |
|---|---|---|
| GET, POST | /categories | List (filters `status`, `q`) and create. Create takes `moduleIds` in order |
| GET, PUT, DELETE | /categories/{id} | PUT replaces everything, including `moduleIds` |
| GET, POST | /modules | List (filter `q`) with lessons and `categoryIds`; create |
| GET, PUT, DELETE | /modules/{id} | Delete: 422 `module.inUse` |
| POST | /modules/{moduleId}/lessons | Add a lesson at the end |
| PUT | /modules/{moduleId}/lesson-order | Body `lessonIds` (every lesson once, else 422 `module.invalidLessonOrder`) and the module `version` (409 if stale) |
| PUT, DELETE | /lessons/{id} | Edit, delete |

Error codes: `category.notFound`, `module.notFound`, `lesson.notFound`, `category.unknownModule` (422), `category.duplicateModules` (422), `module.inUse` (422).
Planned next: video upload (`POST /lessons/{id}/video`...) and the trainee read API (`GET /categories`, `GET /modules/{id}`, `GET /lessons/{id}/playback`).

## 7. UI
- Admin "Formações" section in the admin sidebar (`/admin/formacoes`): categories and modules with create, edit and delete; a module page (`/admin/formacoes/modulos/:id`) with its lessons, which can be added, edited, deleted and moved up or down. Video upload with a progress bar comes next.
- Trainee area `/formacao` as today: overview, in progress, completed, one entry per category; `/formacao/categorias/:id`, `/formacao/modulos/:id`, `/formacao/aulas/:id`.
- Status: the trainee area is built on mock data (localStorage progress) until step 4.

## 8. Edge cases & errors
- Upload interrupted → the lesson keeps no video; the admin retries.
- Two admins edit the same item → the second save gets 409 and reloads.

## 9. Tests
- Integration (`TrainingCatalogIT`): every endpoint 401 and 403, CRUD, ordering, shared modules, delete rules, stale versions.
- Frontend: the admin pages against the fake API (`TrainingAdminPage.test.tsx`, `ModuleAdminPage.test.tsx`). E2E: an admin builds a category, a module and a lesson, then removes them.

## 10. Out of scope
Subtitles, downloadable attachments, prerequisites, multiple admins editing live, quizzes ([Quizzes](training-quizzes.md)), transcoding to HLS.
