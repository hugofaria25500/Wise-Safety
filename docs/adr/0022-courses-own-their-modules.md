# ADR 0022 — Training structure: courses own their modules

- **Status:** Accepted
- **Date:** 2026-12-10
- **Supersedes:** [ADR 0016](0016-training-structure-categories-modules-lessons.md)

## Context
ADR 0016 grouped training into **categories** (âmbitos) whose modules could be shared: the same module could sit in several categories. Building training was then spread over two lists (categories and modules) and a module page, which the owner found confusing. The owner now describes training as:

- a **course** has several **modules**, in order;
- a module has several video **lessons**, in order;
- each module ends with a **quiz**, and each course with a **final exam** ([Quizzes](../features/training-quizzes.md)).

The trainee screens already say "Cursos". The app is not in production yet: the database only holds test data.

## Options considered
### Option A — Keep categories and shared modules, call them courses in the UI
- ✅ No database change.
- ❌ The confusing part stays: a module lives outside the course, and a quiz or a progress figure "of a module" has no single course.
- ❌ The code and the UI use different words.

### Option B — A course owns its modules; rename categories to courses everywhere
- ✅ The structure is the one the owner describes, and the one quizzes and exams need (a module's quiz, a course's exam).
- ✅ One word in the UI, the API, the code and the database.
- ✅ The course can be built on one page.
- ❌ A module needed in two courses must be created twice.
- ❌ The API changes in place, and existing shared modules must be resolved.

## Decision
We choose **Option B**:
- `training_categories` becomes `training_courses`. A module belongs to exactly one course (`training_modules.course_id`, deleted with the course) and has a position in it. The table that linked categories to modules is dropped.
- In the code and the API, category becomes course (`/api/v1/admin/courses`, `CourseService`...). The internal API changes in place, with the frontend in the same pull request: there is no other client.
- **Existing data:** a module that was in several categories stays in the oldest one; a module in no category is deleted with its lessons. Their video files stay in the bucket. Only test data exists, so no expand/contract over two releases is needed.
- Progress stays per lesson.

## Consequences
- Simpler: everything about a course is under it; deleting a course deletes its modules, lessons and videos.
- The admin builds a course on one page ([Training courses](../features/training-courses.md)).
- Quizzes attach to a module and the final exam to a course, with no ambiguity.
- Copying a module or a whole course to reuse it is a possible later feature.
