create table if not exists public.projects (
  id text primary key,
  workspace_id text not null references public.workspaces(id) on delete cascade,
  client_id text not null,
  name text not null,
  type text not null,
  description text not null default '',
  objective text not null default '',
  status text not null check (status in ('planning', 'pre_production', 'production', 'post_production', 'delivered', 'archived')),
  start_date timestamptz not null,
  end_date timestamptz,
  delivery_date timestamptz,
  assignee_id text references public.users(id) on delete set null,
  notes text not null default '',
  version integer not null default 1,
  created_at timestamptz not null default timezone('utc', now()),
  created_by_id text references public.users(id) on delete set null,
  updated_at timestamptz not null default timezone('utc', now()),
  updated_by_id text references public.users(id) on delete set null,
  archived_at timestamptz,
  archived_by_id text references public.users(id) on delete set null
);

alter table public.projects drop constraint if exists projects_workspace_id_fkey;
alter table public.projects
  add constraint projects_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.projects drop constraint if exists projects_workspace_id_id_unique;
alter table public.projects
  add constraint projects_workspace_id_id_unique unique (workspace_id, id);
alter table public.projects drop constraint if exists projects_client_workspace_fkey;
alter table public.projects
  add constraint projects_client_workspace_fkey
  foreign key (workspace_id, client_id) references public.clients(workspace_id, id) on delete cascade;

create table if not exists public.project_stages (
  id text primary key,
  workspace_id text not null references public.workspaces(id) on delete cascade,
  project_id text not null,
  name text not null,
  stage_type text not null,
  status text not null check (status in ('pending', 'in_progress', 'completed', 'late', 'paused')),
  start_date timestamptz,
  end_date timestamptz,
  assignee_id text references public.users(id) on delete set null,
  notes text,
  version integer not null default 1,
  created_at timestamptz not null default timezone('utc', now()),
  created_by_id text references public.users(id) on delete set null,
  updated_at timestamptz not null default timezone('utc', now()),
  updated_by_id text references public.users(id) on delete set null,
  archived_at timestamptz,
  archived_by_id text references public.users(id) on delete set null
);

alter table public.project_stages drop constraint if exists project_stages_workspace_id_fkey;
alter table public.project_stages
  add constraint project_stages_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.project_stages drop constraint if exists project_stages_workspace_id_id_unique;
alter table public.project_stages
  add constraint project_stages_workspace_id_id_unique unique (workspace_id, id);
alter table public.project_stages drop constraint if exists project_stages_project_workspace_fkey;
alter table public.project_stages
  add constraint project_stages_project_workspace_fkey
  foreign key (workspace_id, project_id) references public.projects(workspace_id, id) on delete cascade;

create table if not exists public.project_deliverables (
  id text primary key,
  workspace_id text not null references public.workspaces(id) on delete cascade,
  project_id text not null,
  name text not null,
  format text not null,
  version integer not null default 1,
  status text not null check (status in ('pending', 'in_review', 'approved', 'delivered', 'rejected')),
  delivery_date timestamptz,
  approved_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  created_by_id text references public.users(id) on delete set null,
  updated_at timestamptz not null default timezone('utc', now()),
  updated_by_id text references public.users(id) on delete set null,
  archived_at timestamptz,
  archived_by_id text references public.users(id) on delete set null
);

alter table public.project_deliverables drop constraint if exists project_deliverables_workspace_id_fkey;
alter table public.project_deliverables
  add constraint project_deliverables_workspace_id_fkey foreign key (workspace_id) references public.workspaces(id) on delete cascade;
alter table public.project_deliverables drop constraint if exists project_deliverables_workspace_id_id_unique;
alter table public.project_deliverables
  add constraint project_deliverables_workspace_id_id_unique unique (workspace_id, id);
alter table public.project_deliverables drop constraint if exists project_deliverables_project_workspace_fkey;
alter table public.project_deliverables
  add constraint project_deliverables_project_workspace_fkey
  foreign key (workspace_id, project_id) references public.projects(workspace_id, id) on delete cascade;

create index if not exists idx_projects_workspace_client_status on public.projects(workspace_id, client_id, status);
create index if not exists idx_projects_workspace_delivery on public.projects(workspace_id, delivery_date);
create index if not exists idx_project_stages_workspace_project_status on public.project_stages(workspace_id, project_id, status);
create index if not exists idx_project_deliverables_workspace_project_status on public.project_deliverables(workspace_id, project_id, status);

drop trigger if exists trg_projects_set_updated_at on public.projects;
create trigger trg_projects_set_updated_at
before update on public.projects
for each row
execute function public.set_row_updated_at();

drop trigger if exists trg_project_stages_set_updated_at on public.project_stages;
create trigger trg_project_stages_set_updated_at
before update on public.project_stages
for each row
execute function public.set_row_updated_at();

drop trigger if exists trg_project_deliverables_set_updated_at on public.project_deliverables;
create trigger trg_project_deliverables_set_updated_at
before update on public.project_deliverables
for each row
execute function public.set_row_updated_at();

alter table public.projects enable row level security;
alter table public.project_stages enable row level security;
alter table public.project_deliverables enable row level security;

drop policy if exists authenticated_workspace_access_projects on public.projects;
drop policy if exists authenticated_workspace_access_project_stages on public.project_stages;
drop policy if exists authenticated_workspace_access_project_deliverables on public.project_deliverables;

drop policy if exists workspace_members_can_access_projects on public.projects;
drop policy if exists workspace_members_can_view_projects on public.projects;
drop policy if exists workspace_collaborators_can_manage_projects on public.projects;
create policy workspace_members_can_view_projects
on public.projects
for select
to authenticated
using (public.is_workspace_member(workspace_id));

create policy workspace_collaborators_can_manage_projects
on public.projects
for all
to authenticated
using (public.can_edit_workspace_data(workspace_id))
with check (public.can_edit_workspace_data(workspace_id));

drop policy if exists workspace_members_can_access_project_stages on public.project_stages;
drop policy if exists workspace_members_can_view_project_stages on public.project_stages;
drop policy if exists workspace_collaborators_can_manage_project_stages on public.project_stages;
create policy workspace_members_can_view_project_stages
on public.project_stages
for select
to authenticated
using (public.is_workspace_member(workspace_id));

create policy workspace_collaborators_can_manage_project_stages
on public.project_stages
for all
to authenticated
using (public.can_edit_workspace_data(workspace_id))
with check (public.can_edit_workspace_data(workspace_id));

drop policy if exists workspace_members_can_access_project_deliverables on public.project_deliverables;
drop policy if exists workspace_members_can_view_project_deliverables on public.project_deliverables;
drop policy if exists workspace_collaborators_can_manage_project_deliverables on public.project_deliverables;
create policy workspace_members_can_view_project_deliverables
on public.project_deliverables
for select
to authenticated
using (public.is_workspace_member(workspace_id));

create policy workspace_collaborators_can_manage_project_deliverables
on public.project_deliverables
for all
to authenticated
using (public.can_edit_workspace_data(workspace_id))
with check (public.can_edit_workspace_data(workspace_id));

grant execute on function public.bootstrap_workspace(text, text) to authenticated;
grant execute on function public.create_workspace(text, text) to authenticated;
