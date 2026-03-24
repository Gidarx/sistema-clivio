create or replace function public.update_workspace(
  target_workspace_id text,
  requested_name text
)
returns table(workspace_id text)
language plpgsql
security definer
set search_path = public
as $$
declare
  auth_user_id text := auth.uid()::text;
  actor_role text;
  target_workspace public.workspaces%rowtype;
  next_workspace_name text := trim(coalesce(requested_name, ''));
  next_workspace_slug text;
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

  actor_role := public.current_workspace_role(target_workspace_id);

  if actor_role not in ('admin', 'manager') then
    raise exception 'Voce nao tem permissao para editar este workspace.';
  end if;

  if next_workspace_name = '' then
    raise exception 'Informe um nome valido para o workspace.';
  end if;

  next_workspace_slug := public.build_workspace_slug(next_workspace_name);

  if exists (
    select 1
    from public.workspaces
    where slug = next_workspace_slug
      and id <> target_workspace.id
  ) then
    next_workspace_slug := next_workspace_slug || '-' || right(target_workspace.id, 6);
  end if;

  update public.workspaces
  set name = next_workspace_name,
      slug = next_workspace_slug,
      updated_by_id = auth_user_id
  where id = target_workspace.id;

  return query select target_workspace.id;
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
  existing_invitation public.workspace_invitations%rowtype;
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

  select *
  into existing_invitation
  from public.workspace_invitations as invitation
  where invitation.workspace_id = target_workspace_id
    and invitation.email_normalized = normalized_email
    and invitation.status in ('pending', 'expired', 'revoked')
  order by case when invitation.status = 'pending' then 0 else 1 end,
           invitation.invited_at desc
  limit 1;

  if existing_invitation.id is not null then
    update public.workspace_invitations
    set status = 'pending',
        email = trim(invited_email),
        role = requested_role,
        invited_at = timezone('utc', now()),
        expires_at = timezone('utc', now()) + interval '14 days',
        invited_by_id = auth_user_id,
        created_by_id = coalesce(created_by_id, auth_user_id),
        updated_by_id = auth_user_id,
        revoked_at = null,
        accepted_at = null,
        accepted_by_id = null
    where id = existing_invitation.id;

    return query select existing_invitation.id;
    return;
  end if;

  existing_invitation.id := 'invite-' || encode(extensions.gen_random_bytes(6), 'hex');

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
    existing_invitation.id,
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

  return query select existing_invitation.id;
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

  if not public.is_workspace_member(target_workspace_id) then
    raise exception 'Workspace inacessivel para este usuario.';
  end if;

  if target_workspace.created_by_id is distinct from auth_user_id then
    raise exception 'Apenas o criador do workspace pode exclui-lo.';
  end if;

  delete from public.workspaces
  where id = target_workspace.id;

  return query select target_workspace.id;
end;
$$;

grant execute on function public.update_workspace(text, text) to authenticated;
