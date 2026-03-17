alter table public.settings add column if not exists notification_preferences_json jsonb;

update public.settings
set notification_preferences_json = coalesce(
  notification_preferences_json,
  '{"digestEnabled":true,"deadlineAlertsEnabled":true,"activityAlertsEnabled":true,"invitationAlertsEnabled":true}'::jsonb
)
where notification_preferences_json is null;

alter table public.settings alter column notification_preferences_json set default '{"digestEnabled":true,"deadlineAlertsEnabled":true,"activityAlertsEnabled":true,"invitationAlertsEnabled":true}'::jsonb;
alter table public.settings alter column notification_preferences_json set not null;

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

create index if not exists idx_notification_reads_workspace_user on public.notification_reads(workspace_id, user_id, updated_at desc);

drop trigger if exists trg_notification_reads_set_updated_at on public.notification_reads;
create trigger trg_notification_reads_set_updated_at
before update on public.notification_reads
for each row
execute function public.set_row_updated_at();

alter table public.notification_reads enable row level security;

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
