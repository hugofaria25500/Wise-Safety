# Feature: Training metrics dashboard

- **Status:** Approved
- **Owner:** Hugo Faria
- **Date:** 2026-12-04

## 1. Goal
WiseSafety staff see how trainees and content are performing: who is progressing, where people drop off, and which questions are too hard. Trainees see their own summary.

## 2. User stories
- As an admin, I want an overview per course (enrolled, active, completed, average score), filterable by organization and date range.
- As an admin, I want to see where people stop watching each video, so that I can improve the content.
- As an admin, I want to see the questions with the lowest success rate.
- As an admin, I want to open one trainee and see their full history.
- As an admin, I want to export a course's results per trainee to a spreadsheet for a client.
- As a trainee, I want a summary of my own progress and scores.

## 3. Metrics
| Level | Metrics |
|---|---|
| Overview | Active trainees (last 30 days), enrollments, completions, completion rate, invites pending |
| Course | Enrolled · started · completed · completion rate · median days to complete · final exam pass rate and average score · funnel by module |
| Module | Completion rate · quiz pass rate · average score · average attempts to pass |
| Video | Average % watched · **drop-off curve** (share of viewers per 10 s segment, from `watched_segments`) · total watch time |
| Question | % correct · times answered · flagged when < 40% (too hard?) or > 95% (too easy?) |
| Organization | Same course metrics, limited to that organization's trainees |
| Trainee | Courses, % per course, module dates, every attempt with score, last login, total watch time |

## 4. Business rules
- All metrics are computed **on demand with SQL** over the existing tables. At this scale (thousands of users, ~1M answer rows per year) indexed queries take milliseconds. Add materialized views only if a query proves slow.
- Date range filter defaults to the last 90 days. Course totals ignore the range.
- Disabled users are included in history but marked as such.
- Export: CSV (UTF-8 with BOM so Excel opens accents correctly) per course: trainee, organization, % progress, modules completed, final score, completion date.

## 5. Permissions
| Action | Who |
|---|---|
| All admin metrics and exports | ADMIN |
| Own summary | USER |

## 6. API
| Method | Path |
|---|---|
| GET | /api/v1/admin/metrics/overview?organizationId=&from=&to= |
| GET | /api/v1/admin/metrics/courses/{id}?organizationId=&from=&to= |
| GET | /api/v1/admin/metrics/videos/{id}/drop-off |
| GET | /api/v1/admin/metrics/modules/{id}/questions |
| GET | /api/v1/admin/users/{id}/history |
| GET | /api/v1/admin/courses/{id}/results.csv?organizationId= |
| GET | /api/v1/me/summary |

## 7. UI
- `/admin` home: KPI tiles + a completions-over-time chart + "needs attention" lists (hardest questions, biggest drop-off videos).
- `/admin/metricas/formacoes/:id`: module funnel, per-module table, organization filter, export button.
- Video drop-off: a line chart (x = minute, y = % of viewers still watching).
- Trainee detail page with a timeline.
- Charts: one small chart library. Choosing it is a new kind of dependency, so it gets an ADR at implementation time (likely Recharts, which shadcn/ui charts build on).

## 8. Edge cases
- A course with no enrollments → empty states, not zeros dividing by zero.
- An organization filter with no users → empty state.

## 9. Tests
- Integration: each metric query against seeded data with known expected numbers; admin-only security; CSV format (header, encoding, escaping).
- Frontend: dashboard renders loading, empty and data states.

## 10. Out of scope
Real-time dashboards, scheduled email reports, client (HR) access to metrics, PDF reports.
