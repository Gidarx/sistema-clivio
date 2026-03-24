create or replace function public.sync_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  next_avatar_url text := nullif(new.raw_user_meta_data ->> 'avatar_url', '');
begin
  if next_avatar_url like 'data:%' then
    next_avatar_url := null;
  end if;

  insert into public.users (
    id,
    name,
    avatar_url,
    email,
    role,
    created_at,
    updated_at
  )
  values (
    new.id::text,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    next_avatar_url,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'role', 'manager'),
    coalesce(new.created_at, timezone('utc', now())),
    timezone('utc', now())
  )
  on conflict (id) do update
  set
    name = excluded.name,
    avatar_url = coalesce(excluded.avatar_url, users.avatar_url),
    email = excluded.email,
    role = excluded.role,
    updated_at = timezone('utc', now());

  return new;
end;
$$;
