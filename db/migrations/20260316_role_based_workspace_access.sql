create or replace function public.can_edit_workspace_data(target_workspace_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_workspace_role(target_workspace_id) in ('admin', 'manager', 'editor', 'contributor'), false);
$$;

create or replace function public.can_manage_workspace_settings(target_workspace_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_workspace_role(target_workspace_id) in ('admin', 'manager'), false);
$$;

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
