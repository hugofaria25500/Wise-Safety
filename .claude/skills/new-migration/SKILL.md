---
name: new-migration
description: Create a new Flyway SQL migration for PostgreSQL following the project's naming and safety rules. Use when a table, column, index or constraint must be added or changed.
argument-hint: <what the migration does>
---

# New database migration

Change: **$ARGUMENTS**

1. Read `.claude/rules/database.md` and the existing migrations in `backend/src/main/resources/db/migration/`.
2. Generate the file name with the current **UTC** time:
   `V<yyyy>_<MM>_<dd>_<HHmm>__<snake_case_description>.sql`
   (e.g. `V2026_12_03_1430__add_status_to_projects.sql`).
3. Write the SQL:
   - New table: `id uuid primary key`, `created_at timestamptz not null`, `updated_at timestamptz not null`, `version bigint not null default 0`.
   - Named constraints: `fk_`, `uq_`, `ck_`, `idx_` (see rules). Index every FK.
   - `varchar(n)` sizes match the DTO `@Size`.
   - Existing data: new `NOT NULL` columns need a default or a backfill step.
4. Never edit an existing (committed) migration — the protect-files hook will block it anyway.
5. Update the JPA entity to match.
6. Verify: `cd backend && ./mvnw verify` (Testcontainers runs all migrations on a fresh PostgreSQL).
7. Explain any risk (locks, data changes, need for expand/contract).
