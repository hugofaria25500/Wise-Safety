# Feature: Training courses, modules and lessons

- **Status:** Approved (plan approved by the product owner on 2026-12-10)
- **Owner:** Hugo Faria
- **Date:** 2026-12-10

## 1. Goal
WiseSafety staff build **courses**. A course has **modules** in order, and a module has video **lessons** in order. The whole course is built on one page. Trainees see the published courses.

Each module will end with a quiz and each course with a final exam: that comes next, in [Quizzes](training-quizzes.md).

> History: this replaces the categories with shared modules of [ADR 0016](../adr/0016-training-structure-categories-modules-lessons.md); see [ADR 0022](../adr/0022-courses-own-their-modules.md). Videos are stored as MP4 files, see [ADR 0018](../adr/0018-mp4-videos-without-transcoding.md).

## 2. User stories
- As an admin, I create a course and build it on one page: I add modules, add lessons to each module, upload their videos and put everything in order. Then I publish it.
- As an admin, I drop several MP4 files on a module and get one lesson per file, uploaded one after the other.
- As an admin, I see what is missing before I publish (a lesson without a video).
- As a trainee, I browse the published courses, open a module and watch its lessons.

## 3. Business rules
- **Course:** title (max 160), description (max 2000), icon (`FIRE` | `EVENTS` | `FIRST_AID` | `BUILDINGS`), status `DRAFT` | `PUBLISHED`. A new course is a draft. Trainees only see published courses.
- **Module:** title (max 160), description (max 2000). It belongs to exactly one course and has a position in it. A new module goes to the end of its course.
- **Lesson:** title (max 160), description (max 2000), position inside its module, and a duration that is empty until a video is attached. A new lesson goes to the end of its module.
- **Order:** modules and lessons are moved up or down. The client sends the full list of ids with the version of the course (for modules) or of the module (for lessons). A list that isn't exactly the course's modules (or the module's lessons) is refused (422); an old version is refused (409). Reordering bumps that version.
- **Video:** MP4 only, at most `app.training.video.max-size` (default 2 GB). The browser reads the video's length, sends the file straight to the storage with a presigned URL (the signature fixes type and exact size), then asks the server to attach it. The server checks that the file arrived. Replacing or removing a video, and deleting a lesson, a module or a course, delete the files too. Playback uses a presigned GET URL that lasts `app.training.video.playback-ttl` (default 4 h).
- **Several videos at once:** dropping (or choosing) several MP4 files on a module creates one lesson per file, at the end of the module, titled after the file name without its extension (cut to 160 characters). The files are uploaded one at a time, each with its progress. A file that isn't an MP4 is skipped with a message; the others go on. If an upload fails, its lesson stays without a video and the admin can retry from it.
- **Deleting:** a course with its modules, lessons and videos; a module with its lessons and videos (the gap in the course's order closes); a lesson with its video (the gap in the module's order closes).
- **Versions:** every update carries the `version` the client saw; an old version returns 409.
- **What is missing:** the course page shows how many lessons have no video yet. It doesn't block publishing: trainees just don't see those lessons.
- **Trainee visibility:** a lesson is visible when it has a video and its course is published. A module with no visible lesson is hidden, and so is a course with no visible module. Anything else is 404, so drafts never leak.
- **Progress** is per user and per lesson, stored on the server; finishing a lesson is idempotent.
- **Existing data** ([ADR 0022](../adr/0022-courses-own-their-modules.md)): a module that was in several categories stays in the oldest one; a module in no category is deleted with its lessons. Their video files stay in the bucket.
- Course access per organization comes later; until then every trainee sees every published course.

## 4. Permissions
| Action | Who |
|---|---|
| Create, edit, delete and order courses, modules and lessons; upload videos | ADMIN |
| See published courses, modules and lessons, stream videos, save progress | Trainee (USER) |

## 5. Data model
| Table | Key fields |
|---|---|
| training_courses | title, description, icon, status (was `training_categories`) |
| training_modules | course_id (deleted with the course), position, title, description |
| training_lessons | module_id (deleted with the module), position, title, description, duration_seconds, video_key, video_size_bytes (the last three are null until a video is attached; the key is never returned by the API) |
| training_lesson_completions | user_id, lesson_id, completed_at (primary key is the pair; removed with the user or the lesson) |

`training_category_modules` is dropped.

## 6. API
### Admin (under `/api/v1/admin`)
| Method | Path | Notes |
|---|---|---|
| GET, POST | /courses | List (filters `status`, `q`) with the number of modules, lessons and lessons without video; create (title, description, icon, status) |
| GET | /courses/{id} | The course with its modules and their lessons, in order |
| PUT, DELETE | /courses/{id} | Edit (with `version`); delete with everything in it |
| POST | /courses/{courseId}/modules | Add a module at the end |
| PUT | /courses/{courseId}/module-order | Body `moduleIds` and the course `version`. Returns the modules in their new order |
| PUT, DELETE | /modules/{id} | Edit, delete |
| POST | /modules/{moduleId}/lessons | Add a lesson at the end |
| PUT | /modules/{moduleId}/lesson-order | Body `lessonIds` and the module `version`. Returns the lessons in their new order |
| PUT, DELETE | /lessons/{id} | Edit, delete |
| POST | /lessons/{id}/video-upload | Body `contentType` (`video/mp4`) and `sizeBytes`. Returns `uploadUrl`, `key`, `expiresAt` |
| POST | /lessons/{id}/video-upload/complete | Body `key` and `durationSeconds`. Attaches the file |
| DELETE | /lessons/{id}/video | Remove the video |

Error codes: `course.notFound`, `module.notFound`, `lesson.notFound` (404); `course.invalidModuleOrder`, `module.invalidLessonOrder`, `lesson.video.notMp4`, `lesson.video.tooLarge`, `lesson.video.notUploaded` (422).

An upload that is never completed leaves a file in the bucket. Add a lifecycle rule in R2 to expire old `lessons/` objects that no lesson uses, or clean them by hand.

### Trainee (under `/api/v1/training`)
| Method | Path | Notes |
|---|---|---|
| GET | /catalog | Published courses, their modules and watchable lessons as flat lists linked by id, plus `completedLessonIds` of the caller |
| GET | /lessons/{id}/playback | `url` and `expiresAt` of a temporary link to stream the video. 404 `lesson.notFound` when not visible |
| PUT | /lessons/{id}/completion | Mark as finished. 204, also when already done. 404 when not visible |

## 7. UI
### Admin
- **Courses** (`/admin/cursos`): one card per course (icon, title, status, "3 módulos · 12 aulas", and how many lessons have no video). "Novo curso" asks for the title, description and icon, creates a draft and opens its page.
- **Course page** (`/admin/cursos/:id`), the whole course on one page:
  - Header: the way back to the courses, icon, title, status, description, totals (modules, lessons, length). Buttons: "Editar", "Publicar" (or "Passar a rascunho") and "Apagar".
  - A warning line when lessons have no video yet.
  - The modules in order, each a panel: "Módulo 1", title, description, number of lessons and length; buttons to move it up or down, edit and delete it. Inside, its lessons in order (number, title, video length and size or "Ainda sem vídeo"; upload, replace or remove the video; edit; move; delete) and "Adicionar aula". Step 2 adds a drop zone for several MP4 files.
  - "Adicionar módulo" after the last module. An empty course invites to add the first one.
- Deleting asks for confirmation and says what goes with it.

### Trainee
As today, with "Cursos": overview, in progress, completed, one entry per course in the sidebar; `/formacao/cursos/:id`, `/formacao/modulos/:id`, `/formacao/aulas/:id`. The breadcrumb always shows the course.

## 8. Edge cases & errors
- An upload is interrupted or refused by the storage → the lesson keeps its previous video (or none); the admin retries.
- Two admins edit or reorder the same course → the second gets 409 and the page reloads the course.
- A module is deleted while its videos are uploading → the uploads fail with "lesson not found" and stop.

## 9. Tests
- Integration (`CourseCatalogIT`): every endpoint 401 and 403; course CRUD and filters; modules added at the end, reordered, invalid order 422, stale 409; deleting a course deletes its modules and lessons; deleting a module closes the gap; validation.
- Integration (`LessonVideoIT`, real RustFS): upload and attach, replace, remove; deleting a lesson, a module or a course deletes its files; wrong type, size or key refused.
- Integration (`TraineeTrainingIT`): 401, 403 for admins, published vs draft, lessons without video hidden, per-user progress, idempotent completion, playback, 404s.
- Frontend: the course list and the course page against the fake API (`CourseListPage.test.tsx`, `CourseBuilderPage.test.tsx`, including videos, and several files at once in step 2); the trainee pages (`TrainingArea.test.tsx`, `progress.test.ts`).
- E2E: an admin builds a course with a module and a lesson, publishes it, then deletes it (`training-catalog.spec.ts`); uploads a video (`lesson-video.spec.ts`); a trainee watches a published lesson and keeps their progress (`trainee-playback.spec.ts`).

## 10. Delivery
1. Courses own their modules: database, API, trainee wording, the course list and the course page (one video per lesson). **Done.**
2. Several videos at once on a module.

## 11. Out of scope
Quizzes and the final exam ([Quizzes](training-quizzes.md)), course access per organization, moving a module to another course, copying a course, drag-and-drop ordering, subtitles, attachments, HLS.
