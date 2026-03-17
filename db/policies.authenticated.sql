-- Authenticated workspace-scoped access.
-- Requires the helpers and tables from db/schema.sql / db/migrations/20260313_workspace_foundation.sql.

revoke usage on schema public from anon;
grant usage on schema public to authenticated;

revoke all privileges on all tables in schema public from anon;
grant select, insert, update, delete on all tables in schema public to authenticated;

alter default privileges in schema public revoke all on tables from anon;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;

alter table public.users enable row level security;
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.clients enable row level security;
alter table public.campaigns enable row level security;
alter table public.contents enable row level security;
alter table public.tasks enable row level security;
alter table public.resources enable row level security;
alter table public.activities enable row level security;
alter table public.settings enable row level security;

drop policy if exists workspace_users_can_view_profiles on public.users;
create policy workspace_users_can_view_profiles
on public.users
for select
to authenticated
using (
  id = auth.uid()::text
  or exists (
    select 1
    from public.workspace_members as self_membership
    join public.workspace_members as peer_membership
      on peer_membership.workspace_id = self_membership.workspace_id
    where self_membership.user_id = auth.uid()::text
      and self_membership.archived_at is null
      and peer_membership.archived_at is null
      and peer_membership.user_id = public.users.id
  )
);

drop policy if exists users_can_insert_own_profile on public.users;
create policy users_can_insert_own_profile
on public.users
for insert
to authenticated
with check (id = auth.uid()::text);

drop policy if exists users_can_update_own_profile on public.users;
create policy users_can_update_own_profile
on public.users
for update
to authenticated
using (id = auth.uid()::text)
with check (id = auth.uid()::text);

drop policy if exists workspace_members_can_view_workspaces on public.workspaces;
create policy workspace_members_can_view_workspaces
on public.workspaces
for select
to authenticated
using (public.is_workspace_member(id));

drop policy if exists workspace_creators_can_insert_workspaces on public.workspaces;
create policy workspace_creators_can_insert_workspaces
on public.workspaces
for insert
to authenticated
with check (created_by_id = auth.uid()::text);

drop policy if exists workspace_managers_can_update_workspaces on public.workspaces;
create policy workspace_managers_can_update_workspaces
on public.workspaces
for update
to authenticated
using (public.can_manage_workspace(id))
with check (public.can_manage_workspace(id));

drop policy if exists workspace_members_can_view_memberships on public.workspace_members;
create policy workspace_members_can_view_memberships
on public.workspace_members
for select
to authenticated
using (public.is_workspace_member(workspace_id));

drop policy if exists workspace_managers_can_manage_memberships on public.workspace_members;
create policy workspace_managers_can_manage_memberships
on public.workspace_members
for all
to authenticated
using (public.can_manage_workspace(workspace_id))
with check (public.can_manage_workspace(workspace_id));

drop policy if exists workspace_members_can_access_clients on public.clients;
drop policy if exists workspace_members_can_view_clients on public.clients;
drop policy if exists workspace_collaborators_can_manage_clients on public.clients;
create policy workspace_members_can_view_clients
on public.clients
for select
to authenticated
using (public.is_workspace_member(workspace_id));

create policy workspace_collaborators_can_manage_clients
on public.clients
for all
to authenticated
using (public.can_edit_workspace_data(workspace_id))
with check (public.can_edit_workspace_data(workspace_id));

drop policy if exists workspace_members_can_access_campaigns on public.campaigns;
drop policy if exists workspace_members_can_view_campaigns on public.campaigns;
drop policy if exists workspace_collaborators_can_manage_campaigns on public.campaigns;
create policy workspace_members_can_view_campaigns
on public.campaigns
for select
to authenticated
using (public.is_workspace_member(workspace_id));

create policy workspace_collaborators_can_manage_campaigns
on public.campaigns
for all
to authenticated
using (public.can_edit_workspace_data(workspace_id))
with check (public.can_edit_workspace_data(workspace_id));

drop policy if exists workspace_members_can_access_contents on public.contents;
drop policy if exists workspace_members_can_view_contents on public.contents;
drop policy if exists workspace_collaborators_can_manage_contents on public.contents;
create policy workspace_members_can_view_contents
on public.contents
for select
to authenticated
using (public.is_workspace_member(workspace_id));

create policy workspace_collaborators_can_manage_contents
on public.contents
for all
to authenticated
using (public.can_edit_workspace_data(workspace_id))
with check (public.can_edit_workspace_data(workspace_id));

drop policy if exists workspace_members_can_access_tasks on public.tasks;
drop policy if exists workspace_members_can_view_tasks on public.tasks;
drop policy if exists workspace_collaborators_can_manage_tasks on public.tasks;
create policy workspace_members_can_view_tasks
on public.tasks
for select
to authenticated
using (public.is_workspace_member(workspace_id));

create policy workspace_collaborators_can_manage_tasks
on public.tasks
for all
to authenticated
using (public.can_edit_workspace_data(workspace_id))
with check (public.can_edit_workspace_data(workspace_id));

drop policy if exists workspace_members_can_access_resources on public.resources;
drop policy if exists workspace_members_can_view_resources on public.resources;
drop policy if exists workspace_collaborators_can_manage_resources on public.resources;
create policy workspace_members_can_view_resources
on public.resources
for select
to authenticated
using (public.is_workspace_member(workspace_id));

create policy workspace_collaborators_can_manage_resources
on public.resources
for all
to authenticated
using (public.can_edit_workspace_data(workspace_id))
with check (public.can_edit_workspace_data(workspace_id));

drop policy if exists workspace_members_can_access_activities on public.activities;
drop policy if exists workspace_members_can_view_activities on public.activities;
drop policy if exists workspace_collaborators_can_manage_activities on public.activities;
create policy workspace_members_can_view_activities
on public.activities
for select
to authenticated
using (public.is_workspace_member(workspace_id));

create policy workspace_collaborators_can_manage_activities
on public.activities
for all
to authenticated
using (public.can_edit_workspace_data(workspace_id))
with check (public.can_edit_workspace_data(workspace_id));

drop policy if exists workspace_members_can_access_settings on public.settings;
drop policy if exists workspace_members_can_view_settings on public.settings;
drop policy if exists workspace_managers_can_manage_settings on public.settings;
create policy workspace_members_can_view_settings
on public.settings
for select
to authenticated
using (public.is_workspace_member(workspace_id));

create policy workspace_managers_can_manage_settings
on public.settings
for all
to authenticated
using (public.can_manage_workspace_settings(workspace_id))
with check (public.can_manage_workspace_settings(workspace_id));

drop policy if exists workspace_assets_bucket_visible on storage.buckets;
create policy workspace_assets_bucket_visible
on storage.buckets
for select
to authenticated
using (id = 'workspace-assets');

drop policy if exists workspace_assets_select on storage.objects;
create policy workspace_assets_select
on storage.objects
for select
to authenticated
using (
  bucket_id = 'workspace-assets'
  and public.is_workspace_member(public.storage_workspace_id(name))
);

drop policy if exists workspace_assets_insert on storage.objects;
create policy workspace_assets_insert
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'workspace-assets'
  and public.can_edit_workspace_data(public.storage_workspace_id(name))
);

drop policy if exists workspace_assets_update on storage.objects;
create policy workspace_assets_update
on storage.objects
for update
to authenticated
using (
  bucket_id = 'workspace-assets'
  and public.can_edit_workspace_data(public.storage_workspace_id(name))
)
with check (
  bucket_id = 'workspace-assets'
  and public.can_edit_workspace_data(public.storage_workspace_id(name))
);

drop policy if exists workspace_assets_delete on storage.objects;
create policy workspace_assets_delete
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'workspace-assets'
  and public.can_edit_workspace_data(public.storage_workspace_id(name))
);
