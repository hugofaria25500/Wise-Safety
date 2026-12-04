# Feature: Projects (reference feature)

- **Status:** Implemented
- **Date:** 2026-12-03

> This is the **reference feature** of the boilerplate. It exists to show every layer done the right way. Copy its shape for new features.

## 1. Goal
Users organize their work in projects they own.

## 2. User stories
- As a user, I want to create, view, rename and delete my projects.
- As a user, I want to archive a project I'm done with, so that it can't be changed by accident.
- As a user, I want to search and filter my projects.

## 3. Business rules
- A project belongs to exactly one user (the owner). Other users can't see it — it is "not found" for them.
- Name: required, max 120 chars, trimmed, unique per owner (case-insensitive).
- Description: optional, max 2000 chars; blank becomes empty (`null`).
- Archived projects are read-only (can still be viewed and deleted). Archiving twice is allowed and changes nothing.
- Updates carry the `version` the user saw; if someone changed the project meanwhile → 409.

## 4. Permissions
| Action | Who |
|---|---|
| All actions | The owner only |

## 5. Data model
| Field | Type | Required | Rules |
|---|---|---|---|
| name | varchar(120) | yes | unique per owner, case-insensitive |
| description | varchar(2000) | no | |
| status | varchar(20) | yes | `ACTIVE` \| `ARCHIVED` |
| owner_id | uuid | yes | FK users, cascade delete |

## 6. API
| Method | Path | Success | Errors |
|---|---|---|---|
| GET | /api/v1/projects?status=&q=&page=&size=&sort= | 200 page | 400 `request.invalidSort`, 401 |
| GET | /api/v1/projects/{id} | 200 | 401, 404 `project.notFound` |
| POST | /api/v1/projects | 201 + Location | 400, 401, 409 `project.nameAlreadyExists` |
| PUT | /api/v1/projects/{id} | 200 | 400, 401, 404, 409 (`project.nameAlreadyExists`, `resource.stale`), 422 `project.archived` |
| POST | /api/v1/projects/{id}/archive | 200 | 401, 404 |
| DELETE | /api/v1/projects/{id} | 204 | 401, 404 |

## 7. UI
List page (search, status filter, pagination, empty state), create/edit dialog, archive and delete with confirmation (`features/projects`).

## 8. Edge cases & errors
- Two tabs editing the same project → second save gets 409 `resource.stale`.
- Two simultaneous creates with the same name → DB unique index → 409.

## 9. Tests
- Unit: `ProjectServiceTest`.
- Integration: `ProjectControllerIT` (security, ownership, validation, filters, paging, locking, archive).
- Frontend: `ProjectListPage.test.tsx`, `useProjectFilters.test.tsx`, `schemas.test.ts`.
- E2E: `frontend/e2e/projects.spec.ts` (create/edit/archive/delete, duplicate name, search in URL, users only see their own projects).

## 10. Out of scope
Sharing projects with other users, project members, soft delete.
