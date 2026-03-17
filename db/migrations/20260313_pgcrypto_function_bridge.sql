create or replace function public.gen_random_bytes(length integer)
returns bytea
language sql
volatile
set search_path = public, extensions
as $$
  select extensions.gen_random_bytes(length);
$$;
