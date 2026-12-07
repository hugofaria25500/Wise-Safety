---
paths:
  - "backend/src/main/resources/db/**"
  - "backend/src/main/java/**/*.java"
---

# Database rules — PostgreSQL + Flyway

## Migrations
- Location: `backend/src/main/resources/db/migration/`.
- File name: `V<yyyy>_<MM>_<dd>_<HHmm>__<description>.sql` → `V2026_12_03_1430__create_projects_table.sql`.
  Timestamps avoid version clashes between parallel branches.
- **A committed migration is immutable.** To change something, write a new migration. (A hook blocks editing tracked migrations.)
- One logical change per migration. Plain SQL, no Java migrations unless unavoidable.
- Every migration must work on a database that already has data:
  - Adding a `NOT NULL` column → add nullable, backfill, then set `NOT NULL` (or give a default).
  - Renaming/dropping columns used by running code → expand/contract over two releases.
- Large tables: create indexes with `CREATE INDEX CONCURRENTLY` in a separate migration (and `-- flyway:executeInTransaction=false`).
- Seed/demo data goes in `devdata/DevDataSeeder` (runs only in the `dev` profile), never in versioned migrations.

## Naming
| Object | Convention | Example |
|---|---|---|
| Table | snake_case, plural | `projects`, `project_members` |
| Column | snake_case | `owner_id`, `created_at` |
| Primary key | `id` (UUID) | `id uuid primary key` |
| Foreign key column | `<singular_table>_id` | `project_id` |
| FK constraint | `fk_<table>_<column>` | `fk_projects_owner_id` |
| Index | `idx_<table>_<columns>` | `idx_projects_owner_id` |
| Unique | `uq_<table>_<columns>` | `uq_users_email` |
| Check | `ck_<table>_<rule>` | `ck_projects_status` |

## Column standards
- Every table has: `id uuid primary key`, `created_at timestamptz not null`, `updated_at timestamptz not null`, `version bigint not null default 0`.
- Timestamps: always `timestamptz` (stored as UTC). Never `timestamp` without time zone.
- Strings: `varchar(n)` with an explicit limit matching the DTO `@Size`; `text` only for long free text.
- Money: `numeric(19,4)`, never `float`/`double`.
- Enums: `varchar` + `CHECK` constraint (easier to evolve than PG enums).
- Booleans: `boolean not null default false` — avoid nullable booleans.
- Email uniqueness: unique index on `lower(email)`.

## Link tables
- A pure link table (no behavior of its own, e.g. `training_lesson_completions`) may use a composite primary key and skip `id`, `updated_at` and `version`. It is then read and written with plain SQL (`JdbcClient`, `ON CONFLICT DO NOTHING` for idempotency) instead of a JPA entity.

## Integrity & performance
- Foreign keys always declared, with explicit `ON DELETE` behavior.
- Index every foreign key and every column used in frequent `WHERE`/`ORDER BY`.
- Prefer soft constraints in the DB (NOT NULL, CHECK, UNIQUE) over app-only validation — the DB is the last line of defense.
- Soft delete (`deleted_at`) only when the feature requires it; document it in the spec.

## Never
- `ddl-auto=update/create` — Hibernate never touches the schema.
- Destructive statements (`DROP TABLE`, `TRUNCATE`, `DELETE` without `WHERE`) outside a reviewed migration.
