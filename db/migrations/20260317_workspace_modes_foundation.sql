create or replace function public.normalize_workspace_mode(input_value text)
returns text
language sql
immutable
set search_path = public
as $$
  select case
    when coalesce(trim(input_value), '') in ('social_media', 'filmmaker', 'hybrid') then trim(input_value)
    else 'social_media'
  end;
$$;

create or replace function public.default_workspace_modules(requested_mode text)
returns jsonb
language sql
immutable
set search_path = public
as $$
  select case public.normalize_workspace_mode(requested_mode)
    when 'filmmaker' then '["dashboard","clients","tasks","files","settings","projects","production"]'::jsonb
    when 'hybrid' then '["dashboard","clients","tasks","files","settings","campaigns","contents","projects","production"]'::jsonb
    else '["dashboard","clients","tasks","files","settings","campaigns","contents","calendar"]'::jsonb
  end;
$$;

alter table public.settings add column if not exists workspace_mode text;
alter table public.settings add column if not exists enabled_modules_json jsonb;

update public.settings
set workspace_mode = public.normalize_workspace_mode(workspace_mode)
where workspace_mode is null
   or workspace_mode not in ('social_media', 'filmmaker', 'hybrid');

update public.settings
set enabled_modules_json = public.default_workspace_modules(workspace_mode)
where enabled_modules_json is null;

alter table public.settings alter column workspace_mode set default 'social_media';
alter table public.settings alter column enabled_modules_json set default public.default_workspace_modules('social_media');
alter table public.settings alter column workspace_mode set not null;
alter table public.settings alter column enabled_modules_json set not null;
alter table public.settings drop constraint if exists settings_workspace_mode_check;
alter table public.settings
  add constraint settings_workspace_mode_check check (workspace_mode in ('social_media', 'filmmaker', 'hybrid'));

create or replace function public.bootstrap_workspace(
  requested_name text default null,
  requested_mode text default null
)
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
  next_workspace_mode text := public.normalize_workspace_mode(requested_mode);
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
    workspace_mode,
    enabled_modules_json,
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
    next_workspace_mode,
    public.default_workspace_modules(next_workspace_mode),
    'America/Sao_Paulo',
    'monday',
    '09:00',
    auth_user_id
  )
  on conflict on constraint settings_workspace_unique do nothing;

  return query select next_workspace_id;
end;
$$;

create or replace function public.create_workspace(
  requested_name text default null,
  requested_mode text default null
)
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
  next_workspace_mode text := public.normalize_workspace_mode(requested_mode);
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
    workspace_mode,
    enabled_modules_json,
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
    next_workspace_mode,
    public.default_workspace_modules(next_workspace_mode),
    'America/Sao_Paulo',
    'monday',
    '09:00',
    auth_user_id
  )
  on conflict on constraint settings_workspace_unique do nothing;

  return query select next_workspace_id;
end;
$$;
