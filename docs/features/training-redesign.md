# Feature: Training screens redesign

- **Status:** Approved
- **Owner:** Hugo Faria
- **Date:** 2026-12-10

## 1. Goal
Make the training area (Formação) more intuitive and more beautiful, with the same look as the public site. Frontend only: no API, database or rule changes. Done in two phases: **phase 1 = trainee screens**, **phase 2 = admin screens** (its own plan, after phase 1 is merged).

## 2. User stories
- As a trainee, I see at once where to continue and how far I am, so that I do not have to look for my lesson.
- As a trainee, I move from a category to a module to a lesson without getting lost (I always see where I am).
- As a trainee, I watch a lesson large, see the other lessons of the module and their state, and go to the previous or next one in one click.
- As a trainee, I feel I am in the same WiseSafety product as the public site.

## 3. Business rules
None change. Visibility, progress and unlocking stay as in [Training courses](training-courses.md) and [Training progress](training-progress.md). Everything shown comes from data the app already loads (catalogue, progress, user name).

## 4. Permissions
Unchanged: signed-in users see the trainee screens; only admins see the admin screens.

## 5. Data model
None.

## 6. API
None. Existing hooks and generated client only.

## 7. UI (phase 1: trainee)
**Look** (decided with the product owner): same as the public site — soft blue-grey tones instead of pure white, serif headings, gradients from the logo colours, rounded panels. Tokens only (no hardcoded values). The dark theme keeps working: the soft tones apply to the light theme only, dark keeps its tokens.

**Navigation** (decided): keep the sidebar, redesigned. Overview, In progress and Completed, then the categories with their small progress. On a phone it opens as a menu, as today. Pages also show a breadcrumb (Início › Category › Module) so the trainee always knows where they are.

| Screen | Route | Changes |
|---|---|---|
| Overview | `/formacao` | Welcome with the trainee's name and overall progress (ring). A large "Continue where you left off" panel with the lesson, its module and a clear button. Categories as larger cards with a gradient icon, module count and progress. |
| In progress / Completed | `/formacao/em-curso`, `/formacao/concluidas` | Same card list as the overview, with a friendly empty state each. |
| Category | `/formacao/categorias/:id` | Header panel with icon, description and progress. Its modules as cards with progress and the next lesson to take. |
| Module | `/formacao/modulos/:id` | Header with progress; lessons as a numbered timeline with state (done, next, not started) and duration; the "next" one highlighted. |
| Lesson | `/formacao/aulas/:id` | **Large video** with the module's lesson list beside it (state per lesson, current highlighted). Under the video: title, description, a clear "Mark as completed" and **Previous / Next lesson** buttons. When the last lesson of a module is done, a short congratulation with the way to the next module or back to the overview. |

States: every screen keeps loading (skeleton), error (retry) and empty states. All text through i18n (pt-PT and en). Accessible: visible focus, contrast ≥ 4.5:1, keyboard navigation, real headings and landmarks. Motion stays subtle and stops with reduced motion.

## 8. Edge cases & errors
- Module with one lesson: no Previous/Next, but the congratulation still works.
- A lesson without a video is not shown (rule unchanged).
- First visit with no progress: "Start" instead of "Continue".
- Everything done: a celebration state with a link to Completed.
- Long titles wrap; no layout break on a phone (360 px) or a wide screen.

## 9. Tests
- Frontend: update the training area tests (`TrainingArea.test.tsx`) to the new structure; component tests for the new pieces (continue panel, lesson list, previous/next, breadcrumb, progress ring); the fake API in `src/test/msw/` is unchanged.
- E2E: the existing trainee journey must keep passing.
- Manual: check each screen in Edge (light and dark, desktop and 360 px) with the demo account.

## 10. Out of scope
- Admin screens (phase 2).
- New data or features: quizzes, certificates, notes, enrollment, search.
- Changes to video upload or playback technology.
