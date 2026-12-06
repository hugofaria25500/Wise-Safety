# Feature: Training categories, modules and lessons

- **Status:** Approved
- **Owner:** Hugo Faria
- **Date:** 2026-12-04

## 1. Goal
WiseSafety staff organise training into **categories** (âmbitos), each with **modules**, each with video **lessons**. A module can belong to several categories. Trainees browse them from a sidebar.

> Update 2026-12-06: the structure is now Category → Module → Lesson (it was Course → Module → Video). The "Course" below plays the role of the category until the backend feature is written; see [ADR 0016](../adr/0016-training-structure-categories-modules-lessons.md). Enrollment is still per course in this spec; whether it becomes per category is decided when the backend is built. The mock trainee area (`frontend/src/features/training/`) shows every category to every user.

## 2. User stories
- As an admin, I want to create a module with ordered videos and a question bank, so that I can reuse it in several courses.
- As an admin, I want to create a course by picking modules and ordering them.
- As an admin, I want to upload a video and see when it is ready to watch.
- As an admin, I want to enroll trainees (one by one or a whole organization) in a course.
- As a trainee, I want to see the courses I'm enrolled in and open the next thing to do.

## 3. Business rules
- **Module:** title (max 160), description (max 2000), ordered videos, and a quiz config ([Quizzes](training-quizzes.md)). A module can belong to **many courses**.
- **Course:** title, description, cover image, status `DRAFT` | `PUBLISHED` | `ARCHIVED`, ordered list of modules, optional final exam config.
  - Trainees only see `PUBLISHED` courses.
  - `ARCHIVED` courses stay visible to trainees already enrolled but accept no new enrollments.
- **Video:** title, description, duration (read from the file), status `UPLOADING` | `PROCESSING` | `READY` | `FAILED`. Upload and processing follow [ADR 0006](../adr/0006-video-storage-and-delivery.md).
  - Accepted upload: MP4 or MOV, max 4 GB.
  - Only `READY` videos count for a module.
  - A course can't be published while any of its modules has no `READY` video.
- **Category (âmbito):** title, description, icon, ordered list of modules. A module can be in many categories; its lessons count towards the progress of each of them.
- **Enrollment:** user + course, created by an admin. Enrolling twice does nothing. Unenrolling hides the course but keeps progress.
- Changing a published course's module order or content applies to everyone immediately. Completed modules stay completed.
- Deleting a module used by a course is blocked. Deleting a video that someone has watched is blocked: archive it instead.

## 4. Permissions
| Action | Who |
|---|---|
| Create / edit / publish courses, modules, videos | ADMIN |
| Enroll / unenroll | ADMIN |
| See a course, its modules and stream its videos | Enrolled USER (others get 404) |

## 5. Data model
| Table | Key fields |
|---|---|
| courses | title, description, cover_image_key, status, final_exam_question_count (nullable = no final exam) |
| modules | title, description, quiz_question_count |
| course_modules | course_id, module_id, position — unique (course_id, module_id) and (course_id, position) |
| videos | module_id, position, title, description, duration_seconds, status, storage_prefix, size_bytes |
| video_jobs | video_id, status, attempts, error, started_at, finished_at |
| enrollments | user_id, course_id, enrolled_at, enrolled_by — unique (user_id, course_id) |

## 6. API
| Method | Path | Notes |
|---|---|---|
| CRUD | /api/v1/admin/courses, /admin/modules | ADMIN |
| PUT | /api/v1/admin/courses/{id}/modules | Replace the ordered module list |
| POST | /api/v1/admin/modules/{id}/videos | Create a video and return presigned multipart upload URLs |
| POST | /api/v1/admin/videos/{id}/upload-complete | Finish the multipart upload and queue transcoding |
| POST/DELETE | /api/v1/admin/courses/{id}/enrollments | Body: userIds or organizationId |
| GET | /api/v1/admin/storage-usage | Bytes used vs 10 GB |
| GET | /api/v1/courses | Trainee: own enrolled courses with progress |
| GET | /api/v1/courses/{id} | Trainee: modules, videos, lock state, progress |
| GET | /api/v1/videos/{id}/playback | Trainee: playlist URL with presigned segments; 403 `video.locked` if not unlocked |

## 7. UI
- Admin `/admin/formacoes`, `/admin/modulos`: lists, editors with drag-and-drop ordering, video upload with a progress bar and processing status, storage-usage meter.
- Trainee area `/formacao` has a sidebar (a collapsible menu on small screens): Overview, In progress, Completed, and one entry per category.
- `/formacao`: "Continue" card with overall progress, then a card per category.
- `/formacao/categorias/:id`: the category's modules with progress.
- `/formacao/modulos/:id`: the module's lessons, and the categories it belongs to.
- `/formacao/aulas/:id`: the player ([Progress](training-progress.md)) with the module's lessons beside it.
- `/formacao/em-curso`, `/formacao/concluidas`: modules started / finished.
- Status: the trainee area is built on mock data (localStorage progress); the API and real video come later.

## 8. Edge cases & errors
- Upload interrupted → the video stays `UPLOADING`. The admin can retry, and stale uploads are cleaned up after 24 h.
- Transcoding fails → `FAILED` with the reason. The admin can re-upload.
- Storage would exceed 10 GB → a warning before upload, not a block (the cost past 10 GB is cents).

## 9. Tests
- Unit: publish rules, ordering, enrollment idempotency.
- Integration: admin CRUD + security; trainee sees only enrolled + published; playback 403/404 rules; presigned upload against MinIO (Testcontainers).
- Transcoding: one integration test with a tiny sample video through real ffmpeg.
- E2E: admin creates module + course + uploads a small video → trainee enrolled sees and plays it.

## 10. Out of scope
Subtitles (can be added to HLS later), downloadable attachments, prerequisites between courses, multiple admins editing the same course at once.
