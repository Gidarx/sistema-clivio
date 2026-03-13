import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { Bell, Settings, User } from 'lucide-react';
import { HeaderWeatherCard } from './HeaderWeatherCard';
import { useAppContext } from '../../context/AppContext';
import { getInitials } from '../../utils/format';
import { ToastViewport } from '../ui/ToastViewport';

const navItems = [
  { name: 'Dashboard', path: '/' },
  { name: 'Clientes', path: '/clientes' },
  { name: 'Conteudos', path: '/conteudos' },
  { name: 'Campanhas', path: '/campanhas' },
  { name: 'Tarefas', path: '/tarefas' },
  { name: 'Calendario', path: '/calendario' },
  { name: 'Arquivos', path: '/arquivos' },
  { name: 'Configuracoes', path: '/configuracoes' },
];

export function Layout() {
  const navigate = useNavigate();
  const { state, toasts, dismissToast } = useAppContext();

  const currentUser = state.users[0];
  const headerControlClass =
    'border border-[var(--header-shell-border)] bg-[var(--header-control-bg)] text-[var(--color-ink)] shadow-sm backdrop-blur-sm transition-colors hover:bg-[var(--header-control-hover-bg)]';

  return (
    <div className="min-h-screen bg-gradient-to-br from-[var(--color-bg-base)] via-[var(--color-bg-warm)] to-[var(--color-bg-glow)] p-6 font-sans text-[var(--color-ink)] selection:bg-[var(--color-accent)] selection:text-black">
      <div className="mx-auto max-w-[1600px] space-y-8">
        <header className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center space-x-6">
            <div className="shrink-0">
              <img src="/logo.png" alt="Logo" className="h-12 w-auto object-contain" />
            </div>
          </div>

          <nav className="hidden items-center space-x-1 overflow-x-auto rounded-full border border-[var(--header-shell-border)] bg-[var(--header-shell-bg)] p-1.5 shadow-sm backdrop-blur-md lg:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[var(--header-item-active-bg)] text-[var(--header-item-active-text)] shadow-[0_10px_24px_rgba(23,34,48,0.16)]'
                      : 'text-[var(--header-item-text)] hover:bg-[var(--header-item-hover-bg)] hover:text-[var(--color-ink)]'
                  }`
                }
              >
                {item.name}
              </NavLink>
            ))}
          </nav>

          <div className="flex flex-wrap items-center justify-end gap-3">
            <HeaderWeatherCard />
            <NavLink
              to="/configuracoes"
              className={`flex h-10 w-10 items-center justify-center rounded-full ${headerControlClass}`}
              aria-label="Ajustes"
            >
              <Settings className="h-4 w-4" />
            </NavLink>
            <button className={`relative rounded-full p-2.5 ${headerControlClass}`}>
              <Bell className="h-4 w-4" />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full border border-white bg-[var(--color-accent)]" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/configuracoes')}
              className={`flex h-10 w-10 items-center justify-center overflow-hidden rounded-full ${headerControlClass}`}
            >
              {currentUser?.avatarUrl ? (
                <img src={currentUser.avatarUrl} alt={currentUser.name} className="h-full w-full object-cover" />
              ) : (
                <>
                  <User className="h-4 w-4" />
                  <span className="sr-only">{getInitials(currentUser?.name ?? 'SM')}</span>
                </>
              )}
            </button>
          </div>
        </header>

        <main className="w-full">
          <Outlet />
        </main>
      </div>

      <ToastViewport toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

