-- Refresh tokens (only the SHA-256 hash is stored). One family per login session.
create table refresh_tokens
(
    id         uuid primary key,
    user_id    uuid        not null,
    token_hash varchar(64) not null,
    family_id  uuid        not null,
    expires_at timestamptz not null,
    revoked_at timestamptz,
    created_at timestamptz not null,
    updated_at timestamptz not null,
    version    bigint      not null default 0,
    constraint fk_refresh_tokens_user_id foreign key (user_id) references users (id) on delete cascade,
    constraint uq_refresh_tokens_token_hash unique (token_hash)
);

create index idx_refresh_tokens_user_id on refresh_tokens (user_id);
create index idx_refresh_tokens_family_id on refresh_tokens (family_id);
