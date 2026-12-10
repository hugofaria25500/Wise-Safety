# Feature: Training screens redesign

- **Status:** Approved (the app shell, roles apart and the "Cursos" wording are implemented; the screens below follow)
- **Owner:** Hugo Faria
- **Date:** 2026-12-10

## 1. Goal
Make the training area (Formação) more intuitive and more beautiful, with the same look as the public site. Done in two phases: **phase 1 = trainee screens**, **phase 2 = admin screens** (its own plan).

## 2. User stories
- As a trainee, I see at once where to continue and how far I am, so that I do not have to look for my lesson.
- As a trainee, I move from a course to a module to a lesson without getting lost (I always see where I am).
- As a trainee, I watch a lesson large, see the other lessons of the module and their state, and go to the previous or next one in one click.
- As a trainee, I feel I am in the same WiseSafety product as the public site.
- As WiseSafety staff, I work only in the admin area; the trainee area is for trainees.

## 3. Business rules
- **Roles apart** (decided with the product owner): admins have no trainee area and trainees no admin area. After login each goes to their own area; opening the other one sends them back. The trainee API (`/api/v1/training/**`) answers trainees only (403 for admins).
- Otherwise none change. Visibility, progress and unlocking stay as in [Training courses](training-courses.md) and [Training progress](training-progress.md).

## 4. Permissions
| Action | Who |
|---|---|
| Trainee screens and the trainee API | USER (trainee) |
| Admin screens and the admin API | ADMIN |

## 5. Data model
None.

## 6. API
No new endpoint. `/api/v1/training/**` becomes trainees only (see §3).

## 7. UI (phase 1: trainee)
**Look** (decided with the product owner): the public site's look — soft blue-grey tones instead of pure white, gradients from the logo colours, rounded panels. Light and dark themes and the language (PT / EN), chosen with small buttons at the foot of the sidebar and in a corner of the login pages; the public site stays light ([ADR 0021](../adr/0021-theme-and-language-switches-in-the-app.md)). Tokens only (no hardcoded values).

**Wording** (decided): what the code calls a *category* is a **curso** (course) on screen, for trainees and admins.

**App shell** (decided): a sidebar from the top to the bottom of the screen — not a card — with the logo, the area's navigation and, at the bottom, the signed-in person with "Terminar sessão". Trainees see Overview, In progress, Completed, then their courses with a small progress count. Admins see Overview, Courses, Users and Organizations. On a phone the sidebar opens as a menu under a top bar. Pages also show a breadcrumb (Visão geral › Course › Module).

| Screen | Route | Changes |
|---|---|---|
| Overview | `/formacao` | Welcome with the trainee's name and overall progress (ring). A large "Continue where you left off" panel with the lesson, its module and a clear button. Courses as larger cards with a gradient icon, module count and progress. |
| In progress / Completed | `/formacao/em-curso`, `/formacao/concluidas` | Same card list as the overview, with a friendly empty state each. |
| Course | `/formacao/cursos/:id` | Header panel with icon, description and progress. Its modules as cards with progress and the next lesson to take. |
| Module | `/formacao/modulos/:id` | Header with progress; lessons as a numbered timeline with state (done, next, not started) and duration; the "next" one highlighted. |
| Lesson | `/formacao/aulas/:id` | **Large video** with the module's lesson list beside it (state per lesson, current highlighted). Under the video: title, description, a clear "Mark as completed" and **Previous / Next lesson** buttons. When the last lesson of a module is done, a short congratulation with the way to the next module or back to the overview. |

States: every screen keeps loading (skeleton), error (retry) and empty states. All text through i18n (pt-PT and en). Accessible: visible focus, contrast ≥ 4.5:1, keyboard navigation, real headings and landmarks. Motion stays subtle and stops with reduced motion.

## 8. Edge cases & errors
- Module with one lesson: no Previous/Next, but the congratulation still works.
- A lesson without a video is not shown (rule unchanged).
- First visit with no progress: "Start" instead of "Continue".
- Everything done: a celebration state with a link to Completed.
- Long titles wrap; no layout break on a phone (360 px) or a wide screen.
- An admin opens `/formacao`, or a trainee opens `/admin` → sent to their own area.

## 9. Tests
- Frontend: the training area tests (`TrainingArea.test.tsx`), the shell (`AppShell.test.tsx`), the role guards (`RequireRole.test.tsx`, login of an admin); component tests for the new pieces (continue panel, lesson list, previous/next, breadcrumb, progress ring); the fake API in `src/test/msw/`.
- Backend: admins get 403 on every trainee endpoint (`TraineeTrainingIT`).
- E2E: the existing journeys keep passing (admins land in the admin area; sign-out from the sidebar).
- Manual: check each screen in Edge (desktop and 360 px) with the demo accounts.

## 10. Out of scope
- Admin screens (phase 2, planned separately).
- New data or features: quizzes, exams, grades, certificates, enrollment, search.
- Changes to video upload or playback technology.
