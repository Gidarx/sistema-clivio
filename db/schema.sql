create extension if not exists pgcrypto;

create or replace function public.set_row_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create or replace function public.build_workspace_slug(input_value text)
returns text
language plpgsql
immutable
set search_path = public
as $$
declare
  normalized text;
begin
  normalized := lower(regexp_replace(coalesce(input_value, ''), '[^a-zA-Z0-9]+', '-', 'g'));
  normalized := trim(both '-' from normalized);

  if normalized = '' then
    return 'workspace';
  end if;

  return normalized;
end;
$$;

create table if not exists public.workspaces (
  id text primary key,
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default timezone('utc', now()),
  created_by_id text references public.users(id) on delete set null,
  updated_at timestamptz not null default timezone('utc', now()),
  updated_by_id text references public.users(id) on delete set null,
  archived_at timestamptz,
  archived_by_id text references public.users(id) on delete set null
);

create table if not exists public.workspace_members (
  id text primary key,
  workspace_id text not null references public.workspaces(id) on delete cascade,
  user_id text not null references public.users(id) on delete cascade,
  role text not null check (role in ('admin', 'manager', 'editor', 'contributor', 'viewer')),
  joined_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now()),
  created_by_id text references public.users(id) on delete set null,
  updated_at timestamptz not null default timezone('utc', now()),
  updated_by_id text references public.users(id) on delete set null,
  archived_at timestamptz,
  archived_by_id text references public.users(id) on delete set null,
  constraint workspace_members_workspace_user_unique unique (workspace_id, user_id)
);

alter table public.clients add column if not exists workspace_id text;
alter table public.campaigns add column if not exists workspace_id text;
alter table public.contents add column if not exists workspace_id text;
alter table public.tasks add column if not exists workspace_id text;
alter table public.resources add column if not exists workspace_id text;
alter table public.activities add column if not exists workspace_id text;
alter table public.settings add column if not exists workspace_id text;

alter table public.clients drop constraint if exists clients_workspace_id_fkey;
alter table public.campaigns drop constraint if exists campaigns_workspace_id_fkey;
alter table public.contents drop constraint if exists contents_workspace_id_fkey;
alter table public.tasks drop constraint if exists tasks_workspace_id_fkey;
alter table public.resources drop constraint if exists resources_workspace_id_fkey;
alter table public.activities drop constraint if exists activities_workspace_id_fkey;
alter table public.settings drop constraint if exists settings_workspace_id_fkey;

alter table public.clients
  add constraint clients_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.campaigns
  add constraint campaigns_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.contents
  add constraint contents_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.tasks
  add constraint tasks_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.resources
  add constraint resources_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.activities
  add constraint activities_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.settings
  add constraint settings_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;

alter table public.clients alter column workspace_id set not null;
alter table public.campaigns alter column workspace_id set not null;
alter table public.contents alter column workspace_id set not null;
alter table public.tasks alter column workspace_id set not null;
alter table public.resources alter column workspace_id set not null;
alter table public.activities alter column workspace_id set not null;
alter table public.settings alter column workspace_id set not null;

alter table public.clients drop constraint if exists clients_workspace_id_id_unique;
alter table public.campaigns drop constraint if exists campaigns_workspace_id_id_unique;
alter table public.contents drop constraint if exists contents_workspace_id_id_unique;
alter table public.tasks drop constraint if exists tasks_workspace_id_id_unique;

alter table public.clients
  add constraint clients_workspace_id_id_unique unique (workspace_id, id);
alter table public.campaigns
  add constraint campaigns_workspace_id_id_unique unique (workspace_id, id);
alter table public.contents
  add constraint contents_workspace_id_id_unique unique (workspace_id, id);
alter table public.tasks
  add constraint tasks_workspace_id_id_unique unique (workspace_id, id);

alter table public.settings alter column id drop default;
alter table public.settings drop constraint if exists settings_workspace_unique;
alter table public.settings add constraint settings_workspace_unique unique (workspace_id);
alter table public.settings add column if not exists notification_preferences_json jsonb;
update public.settings
set notification_preferences_json = coalesce(
  notification_preferences_json,
  '{"digestEnabled":true,"deadlineAlertsEnabled":true,"activityAlertsEnabled":true,"invitationAlertsEnabled":true}'::jsonb
)
where notification_preferences_json is null;
alter table public.settings alter column notification_preferences_json set default '{"digestEnabled":true,"deadlineAlertsEnabled":true,"activityAlertsEnabled":true,"invitationAlertsEnabled":true}'::jsonb;
alter table public.settings alter column notification_preferences_json set not null;
alter table public.settings alter column channels_json set default '[
  {"id":"instagram","label":"Instagram","enabled":true},
  {"id":"facebook","label":"Facebook","enabled":true},
  {"id":"tiktok","label":"TikTok","enabled":true},
  {"id":"linkedin","label":"LinkedIn","enabled":true},
  {"id":"youtube","label":"YouTube","enabled":true},
  {"id":"x","label":"X / Twitter","enabled":true},
  {"id":"other","label":"Outro","enabled":true}
]'::jsonb;
alter table public.settings alter column content_types_json set default '[
  {"id":"post","label":"Post","enabled":true},
  {"id":"carousel","label":"Carrossel","enabled":true},
  {"id":"reels","label":"Reels","enabled":true},
  {"id":"story","label":"Story","enabled":true},
  {"id":"video","label":"Video","enabled":true},
  {"id":"campaign","label":"Campanha","enabled":true},
  {"id":"single","label":"Peca avulsa","enabled":true}
]'::jsonb;

alter table public.campaigns drop constraint if exists campaigns_client_id_fkey;
alter table public.contents drop constraint if exists contents_client_id_fkey;
alter table public.contents drop constraint if exists contents_campaign_id_fkey;
alter table public.tasks drop constraint if exists tasks_client_id_fkey;
alter table public.tasks drop constraint if exists tasks_content_id_fkey;
alter table public.tasks drop constraint if exists tasks_campaign_id_fkey;
alter table public.campaigns drop constraint if exists campaigns_client_workspace_fkey;
alter table public.contents drop constraint if exists contents_client_workspace_fkey;
alter table public.contents drop constraint if exists contents_campaign_workspace_fkey;
alter table public.tasks drop constraint if exists tasks_client_workspace_fkey;
alter table public.tasks drop constraint if exists tasks_content_workspace_fkey;
alter table public.tasks drop constraint if exists tasks_campaign_workspace_fkey;

alter table public.campaigns
  add constraint campaigns_client_workspace_fkey
  foreign key (workspace_id, client_id) references public.clients(workspace_id, id) on delete cascade;

alter table public.contents
  add constraint contents_client_workspace_fkey
  foreign key (workspace_id, client_id) references public.clients(workspace_id, id) on delete cascade;

alter table public.contents
  add constraint contents_campaign_workspace_fkey
  foreign key (workspace_id, campaign_id) references public.campaigns(workspace_id, id) on delete set null;

alter table public.tasks
  add constraint tasks_client_workspace_fkey
  foreign key (workspace_id, client_id) references public.clients(workspace_id, id) on delete set null;

alter table public.tasks
  add constraint tasks_content_workspace_fkey
  foreign key (workspace_id, content_id) references public.contents(workspace_id, id) on delete set null;

alter table public.tasks
  add constraint tasks_campaign_workspace_fkey
  foreign key (workspace_id, campaign_id) references public.campaigns(workspace_id, id) on delete set null;

create table if not exists public.notification_reads (
  id text primary key,
  workspace_id text not null references public.workspaces(id) on delete cascade,
  user_id text not null references public.users(id) on delete cascade,
  notification_key text not null,
  read_at timestamptz not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint notification_reads_workspace_user_key_unique unique (workspace_id, user_id, notification_key)
);

create index if not exists idx_workspace_members_workspace on public.workspace_members(workspace_id, joined_at desc);
create index if not exists idx_workspace_members_user on public.workspace_members(user_id, workspace_id);
create index if not exists idx_clients_workspace_status on public.clients(workspace_id, status);
create index if not exists idx_campaigns_workspace_client_status on public.campaigns(workspace_id, client_id, status);
create index if not exists idx_contents_workspace_client_status_deadline on public.contents(workspace_id, client_id, status, deadline);
create index if not exists idx_contents_workspace_campaign on public.contents(workspace_id, campaign_id);
create index if not exists idx_tasks_workspace_status_deadline on public.tasks(workspace_id, status, deadline);
create index if not exists idx_tasks_workspace_assignee_status on public.tasks(workspace_id, assignee_id, status);
create index if not exists idx_resources_workspace_entity on public.resources(workspace_id, entity_type, entity_id);
create index if not exists idx_activities_workspace_entity on public.activities(workspace_id, entity_type, entity_id, created_at desc);
create index if not exists idx_settings_workspace on public.settings(workspace_id);
create index if not exists idx_notification_reads_workspace_user on public.notification_reads(workspace_id, user_id, updated_at desc);

drop trigger if exists trg_workspaces_set_updated_at on public.workspaces;
create trigger trg_workspaces_set_updated_at
before update on public.workspaces
for each row
execute function public.set_row_updated_at();

drop trigger if exists trg_workspace_members_set_updated_at on public.workspace_members;
create trigger trg_workspace_members_set_updated_at
before update on public.workspace_members
for each row
execute function public.set_row_updated_at();

drop trigger if exists trg_notification_reads_set_updated_at on public.notification_reads;
create trigger trg_notification_reads_set_updated_at
before update on public.notification_reads
for each row
execute function public.set_row_updated_at();

create or replace function public.is_workspace_member(target_workspace_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.workspace_members as membership
    where membership.workspace_id = target_workspace_id
      and membership.user_id = auth.uid()::text
      and membership.archived_at is null
  );
$$;

create or replace function public.current_workspace_role(target_workspace_id text)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select membership.role
  from public.workspace_members as membership
  where membership.workspace_id = target_workspace_id
    and membership.user_id = auth.uid()::text
    and membership.archived_at is null
  limit 1;
$$;

create or replace function public.can_manage_workspace(target_workspace_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_workspace_role(target_workspace_id) in ('admin', 'manager'), false);
$$;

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

create or replace function public.storage_workspace_id(object_name text)
returns text
language sql
immutable
set search_path = public
as $$
  select nullif((storage.foldername(object_name))[1], '');
$$;

create or replace function public.bootstrap_workspace(requested_name text default null)
returns table(workspace_id text)
language plpgsql
security definer
set search_path = public
as $$
declare
  auth_user_id text := auth.uid()::text;
  existing_workspace_id text;
  next_workspace_id text;
  next_workspace_name text;
  next_workspace_slug text;
  current_profile public.users%rowtype;
begin
  if auth_user_id is null then
    raise exception 'Usuario autenticado nao encontrado.';
  end if;

  select *
  into current_profile
  from public.users
  where id = auth_user_id;

  if current_profile.id is null then
    raise exception 'Perfil publico do usuario ainda nao foi sincronizado.';
  end if;

  select membership.workspace_id
  into existing_workspace_id
  from public.workspace_members as membership
  where membership.user_id = auth_user_id
    and membership.archived_at is null
  order by membership.joined_at asc
  limit 1;

  if existing_workspace_id is not null then
    return query select existing_workspace_id;
    return;
  end if;

  next_workspace_id := 'workspace-' || encode(extensions.gen_random_bytes(6), 'hex');
  next_workspace_name := coalesce(nullif(trim(requested_name), ''), trim(current_profile.name), split_part(current_profile.email, '@', 1) || ' Workspace');
  next_workspace_slug := public.build_workspace_slug(next_workspace_name);

  if exists (select 1 from public.workspaces where slug = next_workspace_slug) then
    next_workspace_slug := next_workspace_slug || '-' || right(next_workspace_id, 6);
  end if;

  insert into public.workspaces (
    id,
    name,
    slug,
    created_by_id,
    updated_by_id
  )
  values (
    next_workspace_id,
    next_workspace_name,
    next_workspace_slug,
    auth_user_id,
    auth_user_id
  );

  insert into public.workspace_members (
    id,
    workspace_id,
    user_id,
    role,
    joined_at,
    created_by_id,
    updated_by_id
  )
  values (
    'membership-' || encode(extensions.gen_random_bytes(6), 'hex'),
    next_workspace_id,
    auth_user_id,
    'admin',
    timezone('utc', now()),
    auth_user_id,
    auth_user_id
  );

  insert into public.settings (
    id,
    workspace_id,
    profile_name,
    profile_email,
    role,
    timezone,
    week_starts_on,
    notification_digest,
    updated_by_id
  )
  values (
    'settings-' || next_workspace_id,
    next_workspace_id,
    coalesce(nullif(trim(current_profile.name), ''), split_part(current_profile.email, '@', 1)),
    current_profile.email,
    coalesce(nullif(trim(current_profile.role), ''), 'Coordenacao'),
    'America/Sao_Paulo',
    'monday',
    '09:00',
    auth_user_id
  )
  on conflict on constraint settings_workspace_unique do nothing;

  return query select next_workspace_id;
end;
$$;

insert into storage.buckets (id, name, public, file_size_limit)
values ('workspace-assets', 'workspace-assets', false, 52428800)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit;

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
alter table public.notification_reads enable row level security;

drop policy if exists authenticated_workspace_access_users on public.users;
drop policy if exists authenticated_workspace_access_clients on public.clients;
drop policy if exists authenticated_workspace_access_campaigns on public.campaigns;
drop policy if exists authenticated_workspace_access_contents on public.contents;
drop policy if exists authenticated_workspace_access_tasks on public.tasks;
drop policy if exists authenticated_workspace_access_resources on public.resources;
drop policy if exists authenticated_workspace_access_activities on public.activities;
drop policy if exists authenticated_workspace_access_settings on public.settings;
drop policy if exists authenticated_workspace_access_notification_reads on public.notification_reads;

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

drop policy if exists workspace_members_can_view_own_notification_reads on public.notification_reads;
drop policy if exists workspace_members_can_insert_own_notification_reads on public.notification_reads;
drop policy if exists workspace_members_can_update_own_notification_reads on public.notification_reads;
create policy workspace_members_can_view_own_notification_reads
on public.notification_reads
for select
to authenticated
using (
  public.is_workspace_member(workspace_id)
  and user_id = auth.uid()::text
);

create policy workspace_members_can_insert_own_notification_reads
on public.notification_reads
for insert
to authenticated
with check (
  public.is_workspace_member(workspace_id)
  and user_id = auth.uid()::text
);

create policy workspace_members_can_update_own_notification_reads
on public.notification_reads
for update
to authenticated
using (
  public.is_workspace_member(workspace_id)
  and user_id = auth.uid()::text
)
with check (
  public.is_workspace_member(workspace_id)
  and user_id = auth.uid()::text
);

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

create table if not exists public.workspace_invitations (
  id text primary key,
  workspace_id text not null references public.workspaces(id) on delete cascade,
  email text not null,
  email_normalized text not null,
  role text not null check (role in ('admin', 'manager', 'editor', 'contributor', 'viewer')),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'revoked', 'expired')),
  invited_at timestamptz not null default timezone('utc', now()),
  expires_at timestamptz not null default timezone('utc', now()) + interval '14 days',
  accepted_at timestamptz,
  revoked_at timestamptz,
  invited_by_id text references public.users(id) on delete set null,
  accepted_by_id text references public.users(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  created_by_id text references public.users(id) on delete set null,
  updated_at timestamptz not null default timezone('utc', now()),
  updated_by_id text references public.users(id) on delete set null
);

create unique index if not exists idx_workspace_invitations_pending_unique
  on public.workspace_invitations(workspace_id, email_normalized)
  where status = 'pending';

create index if not exists idx_workspace_invitations_workspace_status
  on public.workspace_invitations(workspace_id, status, invited_at desc);

create index if not exists idx_workspace_invitations_email_status
  on public.workspace_invitations(email_normalized, status, invited_at desc);

drop trigger if exists trg_workspace_invitations_set_updated_at on public.workspace_invitations;
create trigger trg_workspace_invitations_set_updated_at
before update on public.workspace_invitations
for each row
execute function public.set_row_updated_at();

create or replace function public.is_workspace_admin(target_workspace_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_workspace_role(target_workspace_id) = 'admin', false);
$$;

create or replace function public.current_user_email()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select lower(trim(user_profile.email))
  from public.users as user_profile
  where user_profile.id = auth.uid()::text
  limit 1;
$$;

create or replace function public.create_workspace(requested_name text default null)
returns table(workspace_id text)
language plpgsql
security definer
set search_path = public
as $$
declare
  auth_user_id text := auth.uid()::text;
  next_workspace_id text;
  next_workspace_name text;
  next_workspace_slug text;
  current_profile public.users%rowtype;
begin
  if auth_user_id is null then
    raise exception 'Usuario autenticado nao encontrado.';
  end if;

  select *
  into current_profile
  from public.users
  where id = auth_user_id;

  if current_profile.id is null then
    raise exception 'Perfil publico do usuario ainda nao foi sincronizado.';
  end if;

  next_workspace_id := 'workspace-' || encode(extensions.gen_random_bytes(6), 'hex');
  next_workspace_name := coalesce(nullif(trim(requested_name), ''), trim(current_profile.name), split_part(current_profile.email, '@', 1) || ' Workspace');
  next_workspace_slug := public.build_workspace_slug(next_workspace_name);

  if exists (select 1 from public.workspaces where slug = next_workspace_slug) then
    next_workspace_slug := next_workspace_slug || '-' || right(next_workspace_id, 6);
  end if;

  insert into public.workspaces (
    id,
    name,
    slug,
    created_by_id,
    updated_by_id
  )
  values (
    next_workspace_id,
    next_workspace_name,
    next_workspace_slug,
    auth_user_id,
    auth_user_id
  );

  insert into public.workspace_members (
    id,
    workspace_id,
    user_id,
    role,
    joined_at,
    created_by_id,
    updated_by_id
  )
  values (
    'membership-' || encode(extensions.gen_random_bytes(6), 'hex'),
    next_workspace_id,
    auth_user_id,
    'admin',
    timezone('utc', now()),
    auth_user_id,
    auth_user_id
  );

  insert into public.settings (
    id,
    workspace_id,
    profile_name,
    profile_email,
    role,
    timezone,
    week_starts_on,
    notification_digest,
    updated_by_id
  )
  values (
    'settings-' || next_workspace_id,
    next_workspace_id,
    coalesce(nullif(trim(current_profile.name), ''), split_part(current_profile.email, '@', 1)),
    current_profile.email,
    coalesce(nullif(trim(current_profile.role), ''), 'Coordenacao'),
    'America/Sao_Paulo',
    'monday',
    '09:00',
    auth_user_id
  )
  on conflict on constraint settings_workspace_unique do nothing;

  return query select next_workspace_id;
end;
$$;

create or replace function public.create_workspace_invitation(
  target_workspace_id text,
  invited_email text,
  requested_role text
)
returns table(invitation_id text)
language plpgsql
security definer
set search_path = public
as $$
declare
  auth_user_id text := auth.uid()::text;
  actor_role text;
  normalized_email text := lower(trim(coalesce(invited_email, '')));
  existing_invitation_id text;
begin
  if auth_user_id is null then
    raise exception 'Usuario autenticado nao encontrado.';
  end if;

  actor_role := public.current_workspace_role(target_workspace_id);

  if actor_role is null then
    raise exception 'Workspace inacessivel para este usuario.';
  end if;

  if normalized_email = '' then
    raise exception 'Informe um email valido para o convite.';
  end if;

  if requested_role not in ('admin', 'manager', 'editor', 'contributor', 'viewer') then
    raise exception 'Papel de workspace invalido.';
  end if;

  if not (
    actor_role = 'admin'
    or (actor_role = 'manager' and requested_role in ('editor', 'contributor', 'viewer'))
  ) then
    raise exception 'Voce nao tem permissao para convidar este papel.';
  end if;

  if exists (
    select 1
    from public.workspace_members as membership
    join public.users as member_user
      on member_user.id = membership.user_id
    where membership.workspace_id = target_workspace_id
      and membership.archived_at is null
      and lower(trim(member_user.email)) = normalized_email
  ) then
    raise exception 'Este email ja faz parte do workspace.';
  end if;

  update public.workspace_invitations
  set status = 'expired',
      updated_by_id = auth_user_id
  where workspace_id = target_workspace_id
    and email_normalized = normalized_email
    and status = 'pending'
    and expires_at < timezone('utc', now());

  select invitation.id
  into existing_invitation_id
  from public.workspace_invitations as invitation
  where invitation.workspace_id = target_workspace_id
    and invitation.email_normalized = normalized_email
    and invitation.status = 'pending'
  limit 1;

  if existing_invitation_id is not null then
    update public.workspace_invitations
    set email = trim(invited_email),
        role = requested_role,
        invited_at = timezone('utc', now()),
        expires_at = timezone('utc', now()) + interval '14 days',
        invited_by_id = auth_user_id,
        created_by_id = coalesce(created_by_id, auth_user_id),
        updated_by_id = auth_user_id,
        revoked_at = null,
        accepted_at = null,
        accepted_by_id = null
    where id = existing_invitation_id;

    return query select existing_invitation_id;
    return;
  end if;

  existing_invitation_id := 'invite-' || encode(extensions.gen_random_bytes(6), 'hex');

  insert into public.workspace_invitations (
    id,
    workspace_id,
    email,
    email_normalized,
    role,
    status,
    invited_at,
    expires_at,
    invited_by_id,
    created_by_id,
    updated_by_id
  )
  values (
    existing_invitation_id,
    target_workspace_id,
    trim(invited_email),
    normalized_email,
    requested_role,
    'pending',
    timezone('utc', now()),
    timezone('utc', now()) + interval '14 days',
    auth_user_id,
    auth_user_id,
    auth_user_id
  );

  return query select existing_invitation_id;
end;
$$;

create or replace function public.accept_workspace_invitation(target_invitation_id text)
returns table(workspace_id text)
language plpgsql
security definer
set search_path = public
as $$
declare
  auth_user_id text := auth.uid()::text;
  actor_email text := public.current_user_email();
  target_invitation public.workspace_invitations%rowtype;
  existing_membership public.workspace_members%rowtype;
begin
  if auth_user_id is null then
    raise exception 'Usuario autenticado nao encontrado.';
  end if;

  select *
  into target_invitation
  from public.workspace_invitations
  where id = target_invitation_id;

  if target_invitation.id is null then
    raise exception 'Convite nao encontrado.';
  end if;

  if target_invitation.status <> 'pending' then
    raise exception 'Este convite ja nao esta disponivel.';
  end if;

  if target_invitation.expires_at < timezone('utc', now()) then
    update public.workspace_invitations
    set status = 'expired',
        updated_by_id = auth_user_id
    where id = target_invitation.id;

    raise exception 'Este convite expirou.';
  end if;

  if actor_email is null or target_invitation.email_normalized <> actor_email then
    raise exception 'Este convite nao pertence ao usuario autenticado.';
  end if;

  select *
  into existing_membership
  from public.workspace_members
  where public.workspace_members.workspace_id = target_invitation.workspace_id
    and public.workspace_members.user_id = auth_user_id
  limit 1;

  if existing_membership.id is null then
    insert into public.workspace_members (
      id,
      workspace_id,
      user_id,
      role,
      joined_at,
      created_by_id,
      updated_by_id
    )
    values (
      'membership-' || encode(extensions.gen_random_bytes(6), 'hex'),
      target_invitation.workspace_id,
      auth_user_id,
      target_invitation.role,
      timezone('utc', now()),
      coalesce(target_invitation.invited_by_id, auth_user_id),
      auth_user_id
    );
  elsif existing_membership.archived_at is not null then
    update public.workspace_members
    set role = target_invitation.role,
        joined_at = timezone('utc', now()),
        archived_at = null,
        archived_by_id = null,
        updated_by_id = auth_user_id
    where id = existing_membership.id;
  end if;

  update public.workspace_invitations
  set status = 'accepted',
      accepted_at = timezone('utc', now()),
      accepted_by_id = auth_user_id,
      updated_by_id = auth_user_id
  where id = target_invitation.id;

  return query select target_invitation.workspace_id;
end;
$$;

create or replace function public.revoke_workspace_invitation(target_invitation_id text)
returns table(workspace_id text)
language plpgsql
security definer
set search_path = public
as $$
declare
  auth_user_id text := auth.uid()::text;
  target_invitation public.workspace_invitations%rowtype;
  actor_role text;
begin
  if auth_user_id is null then
    raise exception 'Usuario autenticado nao encontrado.';
  end if;

  select *
  into target_invitation
  from public.workspace_invitations
  where id = target_invitation_id;

  if target_invitation.id is null then
    raise exception 'Convite nao encontrado.';
  end if;

  actor_role := public.current_workspace_role(target_invitation.workspace_id);

  if not (
    actor_role = 'admin'
    or (actor_role = 'manager' and target_invitation.role in ('editor', 'contributor', 'viewer'))
  ) then
    raise exception 'Voce nao tem permissao para revogar este convite.';
  end if;

  if target_invitation.status <> 'pending' then
    raise exception 'Este convite ja nao esta pendente.';
  end if;

  update public.workspace_invitations
  set status = 'revoked',
      revoked_at = timezone('utc', now()),
      updated_by_id = auth_user_id
  where id = target_invitation.id;

  return query select target_invitation.workspace_id;
end;
$$;

create or replace function public.update_workspace_member_role(
  target_membership_id text,
  next_role text
)
returns table(workspace_id text)
language plpgsql
security definer
set search_path = public
as $$
declare
  auth_user_id text := auth.uid()::text;
  actor_role text;
  target_membership public.workspace_members%rowtype;
  active_admin_count integer;
begin
  if auth_user_id is null then
    raise exception 'Usuario autenticado nao encontrado.';
  end if;

  if next_role not in ('admin', 'manager', 'editor', 'contributor', 'viewer') then
    raise exception 'Papel de workspace invalido.';
  end if;

  select *
  into target_membership
  from public.workspace_members
  where id = target_membership_id;

  if target_membership.id is null or target_membership.archived_at is not null then
    raise exception 'Membro nao encontrado.';
  end if;

  actor_role := public.current_workspace_role(target_membership.workspace_id);

  if not (
    actor_role = 'admin'
    or (
      actor_role = 'manager'
      and target_membership.role in ('editor', 'contributor', 'viewer')
      and next_role in ('editor', 'contributor', 'viewer')
    )
  ) then
    raise exception 'Voce nao tem permissao para alterar este papel.';
  end if;

  if target_membership.role = 'admin' and next_role <> 'admin' then
    select count(*)
    into active_admin_count
    from public.workspace_members
      where public.workspace_members.workspace_id = target_membership.workspace_id
        and public.workspace_members.role = 'admin'
        and public.workspace_members.archived_at is null;

    if active_admin_count <= 1 then
      raise exception 'O workspace precisa manter pelo menos um admin ativo.';
    end if;
  end if;

  update public.workspace_members
  set role = next_role,
      updated_by_id = auth_user_id
  where id = target_membership.id;

  return query select target_membership.workspace_id;
end;
$$;

create or replace function public.archive_workspace_member(target_membership_id text)
returns table(workspace_id text)
language plpgsql
security definer
set search_path = public
as $$
declare
  auth_user_id text := auth.uid()::text;
  actor_role text;
  target_membership public.workspace_members%rowtype;
  active_admin_count integer;
begin
  if auth_user_id is null then
    raise exception 'Usuario autenticado nao encontrado.';
  end if;

  select *
  into target_membership
  from public.workspace_members
  where id = target_membership_id;

  if target_membership.id is null or target_membership.archived_at is not null then
    raise exception 'Membro nao encontrado.';
  end if;

  actor_role := public.current_workspace_role(target_membership.workspace_id);

  if not (
    actor_role = 'admin'
    or (
      actor_role = 'manager'
      and target_membership.role in ('editor', 'contributor', 'viewer')
    )
  ) then
    raise exception 'Voce nao tem permissao para remover este membro.';
  end if;

  if target_membership.role = 'admin' then
    select count(*)
    into active_admin_count
    from public.workspace_members
      where public.workspace_members.workspace_id = target_membership.workspace_id
        and public.workspace_members.role = 'admin'
        and public.workspace_members.archived_at is null;

    if active_admin_count <= 1 then
      raise exception 'O workspace precisa manter pelo menos um admin ativo.';
    end if;
  end if;

  update public.workspace_members
  set archived_at = timezone('utc', now()),
      archived_by_id = auth_user_id,
      updated_by_id = auth_user_id
  where id = target_membership.id;

  return query select target_membership.workspace_id;
end;
$$;

grant execute on function public.create_workspace(text) to authenticated;
grant execute on function public.create_workspace_invitation(text, text, text) to authenticated;
grant execute on function public.accept_workspace_invitation(text) to authenticated;
grant execute on function public.revoke_workspace_invitation(text) to authenticated;
grant execute on function public.update_workspace_member_role(text, text) to authenticated;
grant execute on function public.archive_workspace_member(text) to authenticated;

alter table public.workspace_invitations enable row level security;

drop policy if exists workspace_creators_can_insert_workspaces on public.workspaces;
drop policy if exists workspace_managers_can_manage_memberships on public.workspace_members;

drop policy if exists workspace_managers_can_view_workspace_invitations on public.workspace_invitations;
create policy workspace_managers_can_view_workspace_invitations
on public.workspace_invitations
for select
to authenticated
using (public.can_manage_workspace(workspace_id));

drop policy if exists invited_users_can_view_own_workspace_invitations on public.workspace_invitations;
create policy invited_users_can_view_own_workspace_invitations
on public.workspace_invitations
for select
to authenticated
using (status = 'pending' and email_normalized = public.current_user_email());
