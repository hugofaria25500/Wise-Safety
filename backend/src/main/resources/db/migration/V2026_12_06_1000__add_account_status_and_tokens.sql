-- Invitation-only accounts (docs/features/training-accounts.md): an account is INVITED until the
-- person accepts the invitation and chooses a password, then ACTIVE. An admin can DISABLE it.
alter table users add column status varchar(20) not null default 'ACTIVE';
alter table users add column language varchar(5) not null default 'pt-PT';
alter table users add column last_login_at timestamptz;

-- An invited account has no password yet.
alter table users alter column password_hash drop not null;

alter table users add constraint ck_users_status check (status in ('INVITED', 'ACTIVE', 'DISABLED'));
alter table users add constraint ck_users_language check (language in ('pt-PT', 'en'));
alter table users
    add constraint ck_users_password_hash_required check (status = 'INVITED' or password_hash is not null);

create index idx_users_status on users (status);

-- One-time links sent by email. Only the SHA-256 hash of the token is stored.
create table account_tokens
(
    id         uuid primary key,
    user_id    uuid         not null,
    type       varchar(20)  not null,
    token_hash varchar(64)  not null,
    expires_at timestamptz  not null,
    used_at    timestamptz,
    created_at timestamptz  not null,
    updated_at timestamptz  not null,
    version    bigint       not null default 0,
    constraint fk_account_tokens_user_id foreign key (user_id) references users (id) on delete cascade,
    constraint ck_account_tokens_type check (type in ('INVITE'))
);

create unique index uq_account_tokens_token_hash on account_tokens (token_hash);
create index idx_account_tokens_user_id on account_tokens (user_id);
