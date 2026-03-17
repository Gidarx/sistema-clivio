import { WorkspaceMode, WorkspaceModule, WorkspaceSettings } from '../types';
import { isWorkspaceModuleEnabled } from '../utils/workspaceMode';

export type WorkspaceNavigationItem = {
  moduleId: WorkspaceModule;
  name: string;
  path: string;
};

const NAVIGATION_ITEMS: Record<WorkspaceModule, WorkspaceNavigationItem> = {
  dashboard: { moduleId: 'dashboard', name: 'Dashboard', path: '/' },
  clients: { moduleId: 'clients', name: 'Clientes', path: '/clientes' },
  campaigns: { moduleId: 'campaigns', name: 'Campanhas', path: '/campanhas' },
  contents: { moduleId: 'contents', name: 'Conteúdos', path: '/conteudos' },
  calendar: { moduleId: 'calendar', name: 'Calendário', path: '/calendario' },
  tasks: { moduleId: 'tasks', name: 'Tarefas', path: '/tarefas' },
  files: { moduleId: 'files', name: 'Arquivos', path: '/arquivos' },
  settings: { moduleId: 'settings', name: 'Configurações', path: '/configuracoes' },
  projects: { moduleId: 'projects', name: 'Projetos', path: '/projetos' },
  production: { moduleId: 'production', name: 'Produção', path: '/producao' },
};

const MODE_NAVIGATION_ORDER: Record<WorkspaceMode, WorkspaceModule[]> = {
  social_media: ['dashboard', 'clients', 'contents', 'campaigns', 'calendar', 'tasks', 'files'],
  filmmaker: ['dashboard', 'clients', 'projects', 'production', 'calendar', 'tasks', 'files'],
  hybrid: ['dashboard', 'clients', 'campaigns', 'contents', 'projects', 'production', 'tasks', 'files'],
};

export function getWorkspaceNavigation(settings: Pick<WorkspaceSettings, 'workspaceMode' | 'enabledModules'>) {
  return MODE_NAVIGATION_ORDER[settings.workspaceMode]
    .filter((moduleId) => isWorkspaceModuleEnabled(settings, moduleId))
    .map((moduleId) => NAVIGATION_ITEMS[moduleId]);
}
