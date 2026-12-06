-- The training catalogue: categories (âmbitos) group modules, modules hold ordered lessons.
-- A module can belong to several categories.
create table training_categories
(
    id          uuid primary key,
    title       varchar(160)  not null,
    description varchar(2000) not null,
    icon        varchar(20)   not null,
    status      varchar(20)   not null default 'DRAFT',
    created_at  timestamptz   not null,
    updated_at  timestamptz   not null,
    version     bigint        not null default 0,
    constraint ck_training_categories_icon check (icon in ('FIRE', 'EVENTS', 'FIRST_AID', 'BUILDINGS')),
    constraint ck_training_categories_status check (status in ('DRAFT', 'PUBLISHED'))
);

create table training_modules
(
    id          uuid primary key,
    title       varchar(160)  not null,
    description varchar(2000) not null,
    created_at  timestamptz   not null,
    updated_at  timestamptz   not null,
    version     bigint        not null default 0
);

-- Ordered modules of a category (a plain join table: no audit columns or version of its own).
-- A module in use can't be deleted (RESTRICT).
create table training_category_modules
(
    category_id uuid    not null,
    position    integer not null,
    module_id   uuid    not null,
    primary key (category_id, position),
    constraint ck_training_category_modules_position check (position >= 0),
    constraint fk_training_category_modules_category_id
        foreign key (category_id) references training_categories (id) on delete cascade,
    constraint fk_training_category_modules_module_id
        foreign key (module_id) references training_modules (id) on delete restrict
);

create index idx_training_category_modules_module_id on training_category_modules (module_id);

-- A lesson belongs to one module. The video is attached to it later.
create table training_lessons
(
    id               uuid primary key,
    module_id        uuid          not null,
    position         integer       not null,
    title            varchar(160)  not null,
    description      varchar(2000) not null,
    duration_seconds integer,
    created_at       timestamptz   not null,
    updated_at       timestamptz   not null,
    version          bigint        not null default 0,
    constraint fk_training_lessons_module_id
        foreign key (module_id) references training_modules (id) on delete cascade,
    constraint ck_training_lessons_position check (position >= 0),
    constraint ck_training_lessons_duration check (duration_seconds is null or duration_seconds > 0)
);

create index idx_training_lessons_module_id_position on training_lessons (module_id, position);
