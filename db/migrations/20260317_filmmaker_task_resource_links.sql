alter table public.tasks add column if not exists project_id text;
alter table public.tasks add column if not exists project_stage_id text;
alter table public.tasks add column if not exists project_deliverable_id text;

alter table public.tasks drop constraint if exists tasks_project_workspace_fkey;
alter table public.tasks drop constraint if exists tasks_project_stage_workspace_fkey;
alter table public.tasks drop constraint if exists tasks_project_deliverable_workspace_fkey;

alter table public.tasks
  add constraint tasks_project_workspace_fkey
  foreign key (workspace_id, project_id) references public.projects(workspace_id, id) on delete set null;

alter table public.tasks
  add constraint tasks_project_stage_workspace_fkey
  foreign key (workspace_id, project_stage_id) references public.project_stages(workspace_id, id) on delete set null;

alter table public.tasks
  add constraint tasks_project_deliverable_workspace_fkey
  foreign key (workspace_id, project_deliverable_id) references public.project_deliverables(workspace_id, id) on delete set null;

create index if not exists idx_tasks_workspace_project on public.tasks(workspace_id, project_id);
create index if not exists idx_tasks_workspace_project_stage on public.tasks(workspace_id, project_stage_id);
create index if not exists idx_tasks_workspace_project_deliverable on public.tasks(workspace_id, project_deliverable_id);

alter table public.resources drop constraint if exists resources_entity_type_check;
alter table public.resources
  add constraint resources_entity_type_check
  check (entity_type in ('client', 'content', 'campaign', 'project', 'project_stage', 'project_deliverable'));

alter table public.activities drop constraint if exists activities_entity_type_check;
alter table public.activities
  add constraint activities_entity_type_check
  check (entity_type in ('client', 'content', 'campaign', 'task', 'resource', 'project', 'project_stage', 'project_deliverable'));
