-- Outbox of transactional emails (ADR 0007). Rows are written in the same transaction as the
-- business change and sent later by a scheduled job, within the provider's daily limit.
create table email_outbox
(
    id              uuid primary key,
    recipient       varchar(254)  not null,
    template        varchar(60)   not null,
    language        varchar(5)    not null,
    params          jsonb         not null,
    status          varchar(20)   not null,
    attempts        integer       not null default 0,
    next_attempt_at timestamptz   not null,
    last_error      varchar(1000),
    sent_at         timestamptz,
    created_at      timestamptz   not null,
    updated_at      timestamptz   not null,
    version         bigint        not null default 0,
    constraint ck_email_outbox_status check (status in ('PENDING', 'SENT', 'FAILED')),
    constraint ck_email_outbox_language check (language in ('pt-PT', 'en'))
);

-- The sender picks due emails in order.
create index idx_email_outbox_status_next_attempt_at on email_outbox (status, next_attempt_at);
-- The daily limit counts emails sent today.
create index idx_email_outbox_sent_at on email_outbox (sent_at);
