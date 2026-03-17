import React, { Suspense } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { Bell, LogOut, Settings } from 'lucide-react';
import { HeaderWeatherCard } from './HeaderWeatherCard';
import { WorkspaceSwitcher } from './WorkspaceSwitcher';
import { useAppContext } from '../../context/AppContext';
import { useAuthContext } from '../../context/AuthContext';
import { ToastViewport } from '../ui/ToastViewport';
import { RouteLoadingState } from '../ui/RouteLoadingState';

const navItems = [
  { name: 'Dashboard', path: '/' },
  { name: 'Clientes', path: '/clientes' },
  { name: 'Conteúdos', path: '/conteudos' },
  { name: 'Campanhas', path: '/campanhas' },
  { name: 'Tarefas', path: '/tarefas' },
  { name: 'Calendário', path: '/calendario' },
  { name: 'Arquivos', path: '/arquivos' },
];

export function Layout() {
  const { toasts, dismissToast, notify } = useAppContext();
  const { isEnabled, signOut } = useAuthContext();
  const headerControlClass =
    'border border-[var(--header-shell-border)] bg-[var(--header-control-bg)] text-[var(--color-ink)] shadow-sm backdrop-blur-sm transition-colors hover:bg-[var(--header-control-hover-bg)]';

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch {
      notify('Não foi possível encerrar a sessão.', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[var(--color-bg-base)] via-[var(--color-bg-warm)] to-[var(--color-bg-glow)] p-6 font-sans text-[var(--color-ink)] selection:bg-[var(--color-accent)] selection:text-black">
      <div className="mx-auto max-w-[1600px] space-y-8">
        <header className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center">
            <NavLink to="/" className="shrink-0 transition-transform hover:scale-105 active:scale-95">
              <img src="/logo.png" alt="Logo" className="h-10 w-auto object-contain xl:h-12" />
            </NavLink>
          </div>

          <nav className="hidden items-center space-x-2 lg:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `flex h-[46px] items-center justify-center rounded-full px-5 text-[13px] font-bold tracking-tight transition-all duration-300 ${
                    isActive
                      ? 'bg-[var(--header-item-active-bg)] text-[var(--header-item-active-text)] shadow-[0_10px_20px_rgba(23,34,48,0.16)]'
                      : `${headerControlClass} active:scale-95`
                  }`
                }
              >
                {item.name}
              </NavLink>
            ))}
          </nav>

          <div className="flex flex-wrap items-center justify-end gap-3 lg:flex-nowrap">
            <HeaderWeatherCard />
            
            <div className="flex items-center gap-2 border-l border-[var(--color-border)] pl-3">
              <WorkspaceSwitcher />
              <NavLink
                to="/configuracoes"
                className={`flex h-[46px] w-[46px] items-center justify-center rounded-full ${headerControlClass}`}
                aria-label="Ajustes"
              >
                <Settings className="h-[18px] w-[18px]" />
              </NavLink>
              <button className={`relative flex h-[46px] w-[46px] items-center justify-center rounded-full ${headerControlClass}`}>
                <Bell className="h-[18px] w-[18px]" />
                <span className="absolute right-3.5 top-3.5 h-2 w-2 rounded-full border-2 border-white bg-[var(--color-accent)] animate-pulse" />
              </button>
              {isEnabled && (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className={`flex h-[46px] w-[46px] items-center justify-center rounded-full border border-[var(--color-danger-border)] bg-white text-[var(--color-danger-ink)] shadow-sm transition-all hover:bg-[var(--color-danger-soft)] active:scale-95`}
                  aria-label="Sair"
                >
                  <LogOut className="h-[18px] w-[18px]" />
                </button>
              )}
            </div>
          </div>
        </header>

        <main className="w-full">
          <Suspense fallback={<RouteLoadingState />}>
            <Outlet />
          </Suspense>
        </main>
      </div>

      <ToastViewport toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

