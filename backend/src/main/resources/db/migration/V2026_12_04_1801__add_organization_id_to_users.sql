-- A user belongs to at most one organization. An organization with users can't be deleted.
alter table users add column organization_id uuid;

alter table users
    add constraint fk_users_organization_id foreign key (organization_id)
        references organizations (id) on delete restrict;

create index idx_users_organization_id on users (organization_id);
