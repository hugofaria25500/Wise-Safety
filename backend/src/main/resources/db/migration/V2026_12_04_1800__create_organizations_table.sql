-- Companies and universities whose people are trained in the Academy.
create table organizations
(
    id         uuid primary key,
    name       varchar(160) not null,
    type       varchar(20)  not null,
    created_at timestamptz  not null,
    updated_at timestamptz  not null,
    version    bigint       not null default 0,
    constraint ck_organizations_type check (type in ('COMPANY', 'UNIVERSITY', 'OTHER'))
);

-- Names are unique regardless of case.
create unique index uq_organizations_name on organizations (lower(name));
