create or replace function public.require_active_auth_session()
returns uuid
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  auth_user_id uuid := auth.uid();
  active_session_id uuid := nullif(auth.jwt() ->> 'session_id', '')::uuid;
begin
  if auth_user_id is null then
    raise exception 'Usuario autenticado nao encontrado.';
  end if;

  if active_session_id is null then
    raise exception 'Sessao autenticada sem session_id valido.';
  end if;

  if not exists (
    select 1
    from auth.sessions
    where id = active_session_id
      and user_id = auth_user_id
  ) then
    raise exception 'Sessao autenticada nao esta mais ativa. Faca login novamente.';
  end if;

  return active_session_id;
end;
$$;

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

  perform public.require_active_auth_session();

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

  perform public.require_active_auth_session();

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

  perform public.require_active_auth_session();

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

  perform public.require_active_auth_session();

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

  perform public.require_active_auth_session();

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

  perform public.require_active_auth_session();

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

  perform public.require_active_auth_session();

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

create or replace function public.delete_workspace(target_workspace_id text)
returns table(workspace_id text)
language plpgsql
security definer
set search_path = public
as $$
declare
  auth_user_id text := auth.uid()::text;
  target_workspace public.workspaces%rowtype;
begin
  if auth_user_id is null then
    raise exception 'Usuario autenticado nao encontrado.';
  end if;

  perform public.require_active_auth_session();

  select *
  into target_workspace
  from public.workspaces
  where id = target_workspace_id;

  if target_workspace.id is null then
    raise exception 'Workspace nao encontrado.';
  end if;

  if target_workspace.created_by_id is distinct from auth_user_id then
    raise exception 'Apenas o criador do workspace pode exclui-lo.';
  end if;

  delete from public.workspaces
  where id = target_workspace.id;

  return query select target_workspace.id;
end;
$$;

grant execute on function public.bootstrap_workspace(text, text) to authenticated;
grant execute on function public.create_workspace(text, text) to authenticated;
grant execute on function public.create_workspace_invitation(text, text, text) to authenticated;
grant execute on function public.accept_workspace_invitation(text) to authenticated;
grant execute on function public.revoke_workspace_invitation(text) to authenticated;
grant execute on function public.update_workspace_member_role(text, text) to authenticated;
grant execute on function public.archive_workspace_member(text) to authenticated;
grant execute on function public.delete_workspace(text) to authenticated;
