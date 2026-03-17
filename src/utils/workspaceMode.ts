import { WorkspaceMode, WorkspaceModule, WorkspaceSettings } from '../types';

export const DEFAULT_WORKSPACE_MODE: WorkspaceMode = 'social_media';

export const WORKSPACE_MODE_LABELS: Record<WorkspaceMode, string> = {
  social_media: 'Social Media',
  filmmaker: 'Filmmaker',
  hybrid: 'Híbrido',
};

export const WORKSPACE_MODE_DESCRIPTIONS: Record<WorkspaceMode, string> = {
  social_media: 'Organiza campanhas, conteúdos, calendário editorial e entregas recorrentes.',
  filmmaker: 'Foca em projetos audiovisuais, produção, captação e pós-produção.',
  hybrid: 'Combina operação de conteúdo e fluxo audiovisual no mesmo workspace.',
};

export const WORKSPACE_MODULE_LABELS: Record<WorkspaceModule, string> = {
  dashboard: 'Dashboard',
  clients: 'Clientes',
  campaigns: 'Campanhas',
  contents: 'Conteúdos',
  calendar: 'Calendário',
  tasks: 'Tarefas',
  files: 'Arquivos',
  settings: 'Configurações',
  projects: 'Projetos',
  production: 'Produção',
};

const BASE_WORKSPACE_MODULES: WorkspaceModule[] = ['dashboard', 'clients', 'tasks', 'files', 'settings'];

const MODE_SPECIFIC_MODULES: Record<WorkspaceMode, WorkspaceModule[]> = {
  social_media: ['campaigns', 'contents', 'calendar'],
  filmmaker: ['projects', 'production', 'calendar'],
  hybrid: ['campaigns', 'contents', 'projects', 'production'],
};

export function normalizeWorkspaceMode(value?: string | null): WorkspaceMode {
  if (value === 'social_media' || value === 'filmmaker' || value === 'hybrid') {
    return value;
  }
  return DEFAULT_WORKSPACE_MODE;
}

export function getAvailableWorkspaceModules(mode: WorkspaceMode): WorkspaceModule[] {
  return [...BASE_WORKSPACE_MODULES, ...MODE_SPECIFIC_MODULES[mode]];
}

export function getDefaultEnabledModules(mode: WorkspaceMode): WorkspaceModule[] {
  return [...getAvailableWorkspaceModules(mode)];
}

export function normalizeEnabledModules(mode: WorkspaceMode, modules?: WorkspaceModule[] | null): WorkspaceModule[] {
  const allowedModules = new Set<WorkspaceModule>(getAvailableWorkspaceModules(mode));
  const requiredModules = new Set<WorkspaceModule>(BASE_WORKSPACE_MODULES);
  if (mode === 'filmmaker') {
    requiredModules.add('calendar');
  }
  const normalizedModules = Array.isArray(modules) ? modules : [];
  const nextModules = new Set<WorkspaceModule>([...requiredModules]);

  for (const moduleId of normalizedModules) {
    if (allowedModules.has(moduleId)) {
      nextModules.add(moduleId);
    }
  }

  return [...nextModules];
}

export function isWorkspaceModuleEnabled(
  settings: Pick<WorkspaceSettings, 'workspaceMode' | 'enabledModules'>,
  moduleId: WorkspaceModule,
) {
  return normalizeEnabledModules(settings.workspaceMode, settings.enabledModules).includes(moduleId);
}
