import React, { Suspense, useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Settings } from 'lucide-react';
import { HeaderWeatherCard } from './HeaderWeatherCard';
import { NotificationsCenter } from './NotificationsCenter';
import { WorkspaceSwitcher } from './WorkspaceSwitcher';
import { getWorkspaceNavigation } from '../../config/workspaceNavigation';
import { useAppContext } from '../../context/AppContext';
import { useAuthContext } from '../../context/AuthContext';
import { BrandLogo } from '../ui/BrandLogo';
import { ToastViewport } from '../ui/ToastViewport';
import { RouteLoadingState } from '../ui/RouteLoadingState';
import { NotificationItem } from '../../types';

export function Layout() {
  const {
    state,
    toasts,
    dismissToast,
    notify,
    notifications,
    unreadNotificationCount,
    markNotificationRead,
    markAllNotificationsRead,
    browserNotificationsEnabled,
    browserNotificationPermission,
    setBrowserNotificationsEnabled,
  } = useAppContext();
  const { isEnabled, signOut } = useAuthContext();
  const navigate = useNavigate();
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const headerControlClass =
    'border border-[var(--header-shell-border)] bg-[var(--header-control-bg)] text-[var(--color-ink)] shadow-sm backdrop-blur-sm transition-colors hover:bg-[var(--header-control-hover-bg)]';
  const navItems = getWorkspaceNavigation(state.settings).map((item) => ({
    ...item,
    path: item.path === '/' ? '/app' : `/app${item.path}`,
  }));

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch {
      notify('Não foi possível encerrar a sessão.', 'error');
    }
  };

  const handleNotificationClick = (item: NotificationItem) => {
    markNotificationRead(item.key);
    setIsNotificationsOpen(false);

    if (item.href) {
      navigate(item.href);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[var(--color-bg-base)] via-[var(--color-bg-warm)] to-[var(--color-bg-glow)] p-6 font-sans text-[var(--color-ink)] selection:bg-[var(--color-accent)] selection:text-black">
      <div className="mx-auto max-w-[1600px] space-y-8">
        <header className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center">
            <NavLink to="/app" className="shrink-0 transition-transform hover:scale-105 active:scale-95">
              <BrandLogo
                iconClassName="h-10 w-10 xl:h-12 xl:w-12"
                labelClassName="text-[18px] xl:text-[20px]"
              />
            </NavLink>
          </div>

          <nav className="hidden items-center space-x-2 lg:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/app'}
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
                to="/app/configuracoes"
                className={`flex h-[46px] w-[46px] items-center justify-center rounded-full ${headerControlClass}`}
                aria-label="Ajustes"
              >
                <Settings className="h-[18px] w-[18px]" />
              </NavLink>
              <button
                type="button"
                onClick={() => setIsNotificationsOpen(true)}
                className={`relative flex h-[46px] w-[46px] items-center justify-center rounded-full ${headerControlClass}`}
                aria-label="Notificações"
              >
                <Bell className="h-[18px] w-[18px]" />
                {unreadNotificationCount ? (
                  <span className="absolute -right-1 -top-1 inline-flex min-w-[20px] items-center justify-center rounded-full bg-[var(--color-accent)] px-1.5 py-0.5 text-[10px] font-bold text-black shadow-sm">
                    {unreadNotificationCount > 99 ? '99+' : unreadNotificationCount}
                  </span>
                ) : null}
              </button>
              {isEnabled && (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex h-[46px] w-[46px] items-center justify-center rounded-full border border-[var(--color-danger-border)] bg-white text-[var(--color-danger-ink)] shadow-sm transition-all hover:bg-[var(--color-danger-soft)] active:scale-95"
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
      <NotificationsCenter
        open={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        notifications={notifications}
        unreadCount={unreadNotificationCount}
        browserNotificationsEnabled={browserNotificationsEnabled}
        browserNotificationPermission={browserNotificationPermission}
        onNotificationClick={handleNotificationClick}
        onMarkRead={markNotificationRead}
        onMarkAllRead={markAllNotificationsRead}
        onToggleBrowserNotifications={(enabled) => void setBrowserNotificationsEnabled(enabled)}
      />
    </div>
  );
}
