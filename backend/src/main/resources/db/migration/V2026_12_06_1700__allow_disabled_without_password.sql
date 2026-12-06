-- An invitation that was never accepted can be deactivated: such an account has no password yet.
alter table users drop constraint ck_users_password_hash_required;
alter table users add constraint ck_users_password_hash_required
    check (status in ('INVITED', 'DISABLED') or password_hash is not null);
