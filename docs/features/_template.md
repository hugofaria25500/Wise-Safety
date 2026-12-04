# Feature: <Name>

- **Status:** Draft | Approved | Implemented
- **Owner:** <name>
- **Date:** YYYY-MM-DD

## 1. Goal
One or two sentences: what problem this solves and for whom.

## 2. User stories
- As a <role>, I want to <action>, so that <benefit>.

## 3. Business rules
- Rule 1 (e.g. "A project name is unique per owner").
- Rule 2.

## 4. Permissions
| Action | Who can do it |
|---|---|
| List | Authenticated user (own items only) |
| Create | ... |

## 5. Data model
| Field | Type | Required | Rules |
|---|---|---|---|
| name | varchar(120) | yes | unique per owner |

## 6. API
| Method | Path | Description | Success | Errors |
|---|---|---|---|---|
| GET | /api/v1/... | ... | 200 | 401 |

## 7. UI
- Screens / routes, main components, empty/loading/error states.
- Sketch or screenshot link if useful.

## 8. Edge cases & errors
- What happens when ...?

## 9. Tests
- Backend: unit (...), integration (...).
- Frontend: (...).
- E2E: yes/no — which journey.

## 10. Out of scope
- What this feature deliberately does **not** do.
