-- Accounts that can log in.
create table users
(
    id            uuid primary key,
    email         varchar(254) not null,
    password_hash varchar(100) not null,
    display_name  varchar(100) not null,
    role          varchar(20)  not null,
    created_at    timestamptz  not null,
    updated_at    timestamptz  not null,
    version       bigint       not null default 0,
    constraint ck_users_role check (role in ('USER', 'ADMIN'))
);

-- Emails are unique regardless of case.
create unique index uq_users_email on users (lower(email));
