# Feature: Training progress and unlocking

- **Status:** Approved
- **Owner:** Hugo Faria
- **Date:** 2026-12-04

## 1. Goal
Trainees see clearly how far they are in each course. The rules make sure content is actually watched, in order, before moving on.

## 2. User stories
- As a trainee, I want to resume a video where I stopped.
- As a trainee, I want to see my progress per course and per module (percentages, checkmarks, what's next).
- As WiseSafety, I want trainees to watch each video and pass each quiz before the next module opens.

## 3. Business rules
- **Seeking:** the trainee may go back freely but **can't skip past the furthest point already watched**.
  - The player enforces this.
  - The server also rejects progress that advances faster than real time × playback speed + 10 s tolerance.
  - Playback speed is allowed up to 1.5×.
- **Video completed** when at least **95%** of its 10-second segments were watched.
- **Module completed** when all its `READY` videos are completed **and** its quiz is passed (≥70%). A module with no quiz questions completes on videos alone.
- **Unlocking, within a course:**
  - Module 1 is open.
  - Module *n* opens when every earlier module in that course is completed.
  - Inside a module, video *n* opens when video *n − 1* is completed.
  - The quiz opens when all the module's videos are completed.
- **Shared modules:** progress belongs to the **user + module**, not the course. A module completed in course A shows as completed in course B too.
- **Final exam** opens when all modules of the course are completed. **Course completed** when the final exam is passed, or, if the course has no final exam, when all modules are completed.
- Course progress % = completed items / total items, where items = videos + quizzes + final exam.
- New content added to a completed module doesn't undo completion. It shows as "novo" to the trainee.

## 4. Permissions
| Action | Who |
|---|---|
| Send / read own progress | Enrolled USER |
| Read anyone's progress | ADMIN |

## 5. Data model
| Table | Key fields |
|---|---|
| video_progress | user_id, video_id, last_position_seconds, max_position_seconds, watched_segments (bit varying, 1 bit per 10 s), watch_time_seconds, completed_at, updated_at — PK (user_id, video_id) |
| module_completions | user_id, module_id, completed_at — PK (user_id, module_id) |
| course_completions | user_id, course_id, completed_at, final_score |

- Heartbeats **update one row per user/video** in place. No raw event log, so the table stays small: ≈5,000 users × ≈15 videos = 75k rows.
- `watched_segments` is used for the drop-off metrics ([Metrics](training-metrics.md)).

## 6. API
| Method | Path | Notes |
|---|---|---|
| PUT | /api/v1/videos/{id}/progress | Heartbeat every 15 s, on pause and on leaving: `{positionSeconds, playbackRate}`. 403 `video.locked`, 422 `progress.implausible` |
| GET | /api/v1/courses/{id} | Includes lock state and progress (see [Courses](training-courses.md)) |

## 7. UI
- Course page: a progress bar and a list of modules with their state (concluído / em curso / bloqueado + reason "Conclui o módulo anterior").
- Player: resumes at `last_position`, the seek bar shows the watched part, a "Concluído ✓" toast at 95%, and a "Próximo vídeo" / "Fazer o quiz" button at the end.
- Dashboard `/formacao`: courses in progress first, then a "continue where you left off" card.

## 8. Edge cases & errors
- Two tabs playing the same video → the higher `max_position` wins and segments are merged (OR of bits).
- Network drop → the frontend queues the last heartbeat and sends it on reconnect or `pagehide` (`navigator.sendBeacon`).
- Video replaced or re-encoded with a different duration → the segment bitmap is resized and the completion is kept.

## 9. Tests
- Unit: unlock calculation (including shared modules), completion thresholds, implausible-progress check.
- Integration: heartbeat security (not enrolled → 404, locked → 403), completion cascade video → module → course.
- Frontend: player blocks seeking past max; course page lock states.
- E2E: watch a short test video to the end → quiz unlocks.

## 10. Out of scope
Offline viewing, gamification (badges, streaks), notes on videos.
