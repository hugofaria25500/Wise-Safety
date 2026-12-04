-- Reference feature: projects owned by a user.
create table projects
(
    id          uuid primary key,
    owner_id    uuid          not null,
    name        varchar(120)  not null,
    description varchar(2000),
    status      varchar(20)   not null default 'ACTIVE',
    created_at  timestamptz   not null,
    updated_at  timestamptz   not null,
    version     bigint        not null default 0,
    constraint fk_projects_owner_id foreign key (owner_id) references users (id) on delete cascade,
    constraint ck_projects_status check (status in ('ACTIVE', 'ARCHIVED'))
);

-- A user can't have two projects with the same name (case-insensitive).
-- Also serves as the index for the owner_id foreign key (leading column).
create unique index uq_projects_owner_id_name on projects (owner_id, lower(name));

-- Default list order: newest first per owner.
create index idx_projects_owner_id_created_at on projects (owner_id, created_at desc);
