-- Temporary development policies for browser access before auth/roles are wired.
-- Replace these with workspace- and user-scoped policies before production.

grant usage on schema public to anon, authenticated;

grant select, insert, update, delete on all tables in schema public to anon, authenticated;
alter default privileges in schema public grant select, insert, update, delete on tables to anon, authenticated;

drop policy if exists dev_public_access_users on public.users;
create policy dev_public_access_users
on public.users
for all
to anon, authenticated
using (true)
with check (true);

drop policy if exists dev_public_access_clients on public.clients;
create policy dev_public_access_clients
on public.clients
for all
to anon, authenticated
using (true)
with check (true);

drop policy if exists dev_public_access_campaigns on public.campaigns;
create policy dev_public_access_campaigns
on public.campaigns
for all
to anon, authenticated
using (true)
with check (true);

drop policy if exists dev_public_access_contents on public.contents;
create policy dev_public_access_contents
on public.contents
for all
to anon, authenticated
using (true)
with check (true);

drop policy if exists dev_public_access_tasks on public.tasks;
create policy dev_public_access_tasks
on public.tasks
for all
to anon, authenticated
using (true)
with check (true);

drop policy if exists dev_public_access_resources on public.resources;
create policy dev_public_access_resources
on public.resources
for all
to anon, authenticated
using (true)
with check (true);

drop policy if exists dev_public_access_activities on public.activities;
create policy dev_public_access_activities
on public.activities
for all
to anon, authenticated
using (true)
with check (true);

drop policy if exists dev_public_access_settings on public.settings;
create policy dev_public_access_settings
on public.settings
for all
to anon, authenticated
using (true)
with check (true);
