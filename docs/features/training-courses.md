# Feature: Training categories, modules and lessons

- **Status:** Approved (implemented: admin API and screens, video upload, trainee catalogue, playback and progress)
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
- **Video:** MP4 only ([ADR 0018](../adr/0018-mp4-videos-without-transcoding.md)), at most `app.training.video.max-size` (default 2 GB). The admin picks the file in the module page; the browser reads its length, sends it straight to the storage with a presigned URL (the signature fixes type and exact size) and then asks the server to attach it. The server checks the file arrived. Replacing or removing a video, and deleting a lesson or module, delete the file too. Playback uses a presigned GET URL that lasts `app.training.video.playback-ttl` (default 4 h, longer than any lesson).
- Deleting a category keeps its modules. Deleting a module deletes its lessons, and is refused (422 `module.inUse`) while any category includes it.
- Deleting a lesson closes the gap in the module's order.
- Updates carry the `version` the client saw; an old version returns 409. Reordering lessons sends the module's `version` and bumps it.
- **Trainee visibility:** a lesson is visible only when it has a video and its module is in a published category. A module with no visible lesson is hidden, and so is a category left with no visible module. Anything else is 404, so drafts never leak.
- **Progress** is per user and stored on the server: finishing a lesson is idempotent. A shared module's lessons count in every category that has it.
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
| training_lesson_completions | user_id, lesson_id, completed_at (primary key is the pair; removed with the user or the lesson) |
| training_lessons | module_id, position, title, description, duration_seconds, video_key, video_size_bytes (the last three are null until a video is attached; the key is never returned by the API) |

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
| POST | /lessons/{id}/video-upload | Body `contentType` (`video/mp4`) and `sizeBytes`. Returns `uploadUrl`, `key`, `expiresAt`. 422 `lesson.video.notMp4` / `lesson.video.tooLarge` |
| POST | /lessons/{id}/video-upload/complete | Body `key` and `durationSeconds`. Attaches the file. 422 `lesson.video.notUploaded` |
| DELETE | /lessons/{id}/video | Remove the video |

Error codes: `category.notFound`, `module.notFound`, `lesson.notFound`, `category.unknownModule` (422), `category.duplicateModules` (422), `module.inUse` (422), `lesson.video.notMp4`, `lesson.video.tooLarge`, `lesson.video.notUploaded` (all 422).

An upload that is never completed leaves a file in the bucket. Add a lifecycle rule in R2 to expire old `lessons/` objects that no lesson uses, or clean them by hand.

### Trainee API (any signed-in user, under `/api/v1/training`)
| Method | Path | Notes |
|---|---|---|
| GET | /catalog | Published categories, modules and watchable lessons as flat lists linked by id, plus `completedLessonIds` of the caller |
| GET | /lessons/{id}/playback | `url` and `expiresAt` of a temporary link to stream the video. 404 `lesson.notFound` when not visible |
| PUT | /lessons/{id}/completion | Mark as finished. 204, also when already done. 404 when not visible |

## 7. UI
- Admin "Formações" section in the admin sidebar (`/admin/formacoes`): categories and modules with create, edit and delete; a module page (`/admin/formacoes/modulos/:id`) with its lessons, which can be added, edited, deleted and moved up or down. Each lesson shows its video (length and size) with upload, replace and remove; uploading shows a progress bar.
- Trainee area `/formacao` as today: overview, in progress, completed, one entry per category; `/formacao/categorias/:id`, `/formacao/modulos/:id`, `/formacao/aulas/:id`.
- The trainee area reads the API. The lesson page plays the video in a native `<video>` player; a new trainee sees the categories with no progress.

## 8. Edge cases & errors
- Upload interrupted or refused by the storage → the lesson keeps its previous video (or none); the admin retries.
- Two admins edit the same item → the second save gets 409 and reloads.

## 9. Tests
- Integration (`TrainingCatalogIT`): every endpoint 401 and 403, CRUD, ordering, shared modules, delete rules, stale versions.
- Integration (`LessonVideoIT`, real RustFS): 401/403, upload and attach, replace, remove, deleting a lesson or module deletes its files, wrong type/size/key refused.
- Frontend: the admin pages against the fake API (`TrainingAdminPage.test.tsx`, `ModuleAdminPage.test.tsx`, including the video cases). E2E: an admin builds a category, a module and a lesson, then removes them (`training-catalog.spec.ts`), and uploads a video (`lesson-video.spec.ts`).

- Integration (`TraineeTrainingIT`): 401, published vs draft, lessons without video hidden, per-user progress, idempotent completion, playback link streams the file, 404s.
- Frontend: the trainee pages against the fake API (`TrainingArea.test.tsx`, `progress.test.ts`). E2E: a trainee sees a published lesson, streams its video and keeps progress after a reload (`trainee-playback.spec.ts`).

## 10. Out of scope
Subtitles, downloadable attachments, prerequisites, multiple admins editing live, quizzes ([Quizzes](training-quizzes.md)), transcoding to HLS.
