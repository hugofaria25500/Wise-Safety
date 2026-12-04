# Feature: Training quizzes and final exams

- **Status:** Approved
- **Owner:** Hugo Faria
- **Date:** 2026-12-04

## 1. Goal
Each module ends with a quiz, and each course can end with a final exam. Both draw random single-choice questions from a large bank, so every attempt is different.

## 2. User stories
- As an admin, I want to manage a bank of questions per module (e.g. 100) and say how many to draw (e.g. 20).
- As an admin, I want to see which questions most people get wrong.
- As a trainee, I want to take the module quiz, see my score right away and retry if I fail.
- As a trainee, I want to take the final exam after finishing all modules.

## 3. Business rules
- **Question:** text (max 1000), 2–6 options (max 300 each), **exactly one correct**, optional explanation. Status `ACTIVE` | `ARCHIVED`.
- **Module quiz:** draws `quiz_question_count` random **active** questions from the module's bank (default 20; must be ≤ active questions). Option order is shuffled too.
- **Final exam:** draws `final_exam_question_count` questions from the banks of **all modules in the course**, spread proportionally across modules (at least 1 per module).
- **Pass mark: 70%** for both.
- **Attempts: unlimited, no waiting time.** Each attempt draws a new set.
- There is no time limit, but an attempt left unanswered for 24 h expires.
- **Server-side only:**
  - The draw happens on the server.
  - Correct answers are **never sent** before the attempt is submitted.
  - Scoring is done by the server.
  - An attempt can be submitted only once.
- **After submitting:** the trainee sees the score, pass/fail, and which of their answers were right or wrong. **The correct option isn't revealed**, which protects the bank given unlimited retries (open question: see §10).
- **Editing:**
  - Questions that already have answers can't be edited in a way that changes meaning. They are archived and a new question is created ("duplicate and archive"). This keeps old results and metrics correct.
  - Typo fixes before anyone has answered are allowed.

## 4. Permissions
| Action | Who |
|---|---|
| Manage question banks and quiz settings | ADMIN |
| Start / answer / submit an attempt | Enrolled USER, quiz unlocked ([Progress](training-progress.md)) |
| See own attempts | USER |
| See all attempts and question stats | ADMIN |

## 5. Data model
| Table | Key fields |
|---|---|
| questions | module_id, text, explanation, status, created_at |
| question_options | question_id, text, is_correct, position |
| quiz_attempts | user_id, kind (MODULE / FINAL), module_id or course_id, started_at, submitted_at, score_percent, passed, expires_at |
| attempt_questions | attempt_id, question_id, position, chosen_option_id, is_correct |

At 5,000 users × ~10 attempts × 20 questions ≈ 1M `attempt_questions` rows per year. That is small for PostgreSQL, with indexes on `question_id` (stats) and `attempt_id`.

## 6. API
| Method | Path | Notes |
|---|---|---|
| CRUD | /api/v1/admin/modules/{id}/questions | Plus `POST .../questions/import` (paste many) — see §10 |
| POST | /api/v1/modules/{id}/quiz-attempts | Start: returns questions + shuffled options, no answers. 403 `quiz.locked` |
| POST | /api/v1/courses/{id}/final-exam-attempts | Start the final exam. 403 `exam.locked` |
| PUT | /api/v1/quiz-attempts/{id}/answers/{questionId} | Save one answer (survives a page reload) |
| POST | /api/v1/quiz-attempts/{id}/submit | Score: 200 result. 409 `attempt.alreadySubmitted`, 410 `attempt.expired` |
| GET | /api/v1/quiz-attempts/{id} | Own result |

## 7. UI
- Trainee: one question per screen with a progress indicator ("7 / 20") and a review screen before submitting, then the result screen (score ring, passed/failed, a "Tentar novamente" or "Próximo módulo" button).
- Admin: question bank table per module (search, active/archived), question form with a radio button for the correct option, setting "perguntas por quiz".

## 8. Edge cases & errors
- The bank has fewer active questions than the configured draw → the quiz can't start (422 `quiz.notEnoughQuestions`) and the admin sees a warning on the module.
- A question is archived during someone's attempt → it still counts in that attempt.
- Double-click on submit → the second call gets 409.

## 9. Tests
- Unit: random draw (count, no duplicates, proportional final exam), scoring, pass threshold at exactly 70%.
- Integration: answers never present in the start response; security; lock rules; resubmit 409.
- Frontend: answering flow, reload keeps answers, result screen.
- E2E: fail a quiz, retry, pass → next module unlocks.

## 10. Out of scope / open questions
- **Open:** after a failed attempt, show the correct answers + explanation? (Default: no.)
- **Open:** bulk import of questions by pasting text in a simple format. This makes 100 questions per module practical to enter. Proposed for v1, confirm.
- Other question types (multiple choice, true/false, images), time limits, certificates (future).
