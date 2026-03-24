import React, { Suspense, useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { Bell, LogOut, Settings, Menu, X } from 'lucide-react';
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
    isBooting,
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
  const { isEnabled, isSigningOut, signOut } = useAuthContext();
  const navigate = useNavigate();
  const location = useLocation();
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const headerControlClass =
    'border border-[var(--header-shell-border)] bg-[var(--header-control-bg)] text-[var(--color-ink)] shadow-sm backdrop-blur-sm transition-colors hover:bg-[var(--header-control-hover-bg)] flex-shrink-0';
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
    <div className="min-h-screen bg-gradient-to-br from-[var(--color-bg-base)] via-[var(--color-bg-warm)] to-[var(--color-bg-glow)] p-4 sm:p-6 lg:p-8 font-sans text-[var(--color-ink)] selection:bg-[var(--color-accent)] selection:text-black">
      <div className="mx-auto max-w-[1600px] space-y-6 lg:space-y-8">
        <header className="relative flex flex-col gap-4 lg:gap-6 xl:flex-row xl:items-center xl:justify-between z-40">
          <div className="flex items-center justify-between w-full xl:w-auto">
            <NavLink to="/app" className="shrink-0 transition-transform hover:scale-105 active:scale-95">
              <BrandLogo
                iconClassName="h-8 w-8 sm:h-10 sm:w-10 xl:h-12 xl:w-12"
                labelClassName="text-[16px] sm:text-[18px] xl:text-[20px]"
              />
            </NavLink>
            
            <button
              className={`xl:hidden flex h-10 w-10 items-center justify-center rounded-xl ${headerControlClass}`}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden items-center space-x-2 xl:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/app'}
                className={({ isActive }) =>
                  `flex h-[46px] items-center justify-center rounded-full px-5 text-[13px] font-bold tracking-tight transition-all duration-300 ${
                    isActive
                      ? 'bg-[var(--header-item-active-bg)] text-[var(--header-item-active-text)] shadow-[0_10px_20px_rgba(23,34,48,0.16)]'
                      : `${headerControlClass} active:scale-95 border border-[var(--header-shell-border)]`
                  }`
                }
              >
                {item.name}
              </NavLink>
            ))}
          </nav>

          {/* Mobile Navigation Dropdown */}
          {isMobileMenuOpen && (
            <div className="absolute top-full left-0 right-0 mt-4 rounded-3xl border border-[var(--color-border)] bg-white/95 shadow-[0_20px_60px_rgba(23,34,48,0.15)] backdrop-blur-xl xl:hidden overflow-hidden flex flex-col max-h-[75vh] overflow-y-auto z-50 animate-in fade-in slide-in-from-top-4 duration-300">
              <nav className="flex flex-col p-3 gap-1.5">
                {navItems.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/app'}
                    className={({ isActive }) =>
                      `flex items-center px-4 py-3.5 rounded-2xl text-[15px] font-bold tracking-tight transition-all duration-200 ${
                        isActive
                          ? 'bg-[var(--header-item-active-bg)] text-[var(--header-item-active-text)] shadow-sm translate-x-1'
                          : 'text-[var(--header-item-text)] hover:bg-[var(--color-surface-soft)] hover:text-[var(--color-ink)] hover:translate-x-1'
                      }`
                    }
                  >
                    {item.name}
                  </NavLink>
                ))}
              </nav>
            </div>
          )}

          {/* Header Controls */}
          <div className="flex flex-wrap items-center justify-between xl:justify-end gap-3 xl:flex-nowrap w-full xl:w-auto border-t xl:border-t-0 border-[var(--color-border)] pt-4 xl:pt-0">
            <div className="flex-1 w-full sm:w-auto">
              <HeaderWeatherCard />
            </div>

            <div className="flex items-center gap-2 pl-0 sm:border-l sm:border-[var(--color-border)] sm:pl-3">
              <WorkspaceSwitcher />
              <NavLink
                to="/app/configuracoes"
                className={`flex h-10 w-10 sm:h-[46px] sm:w-[46px] items-center justify-center rounded-full ${headerControlClass}`}
                aria-label="Ajustes"
              >
                <Settings className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
              </NavLink>
              <button
                type="button"
                onClick={() => setIsNotificationsOpen(true)}
                className={`relative flex h-10 w-10 sm:h-[46px] sm:w-[46px] items-center justify-center rounded-full ${headerControlClass}`}
                aria-label="Notificações"
              >
                <Bell className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
                {unreadNotificationCount ? (
                  <span className="absolute -right-1 -top-1 inline-flex min-w-[18px] sm:min-w-[20px] items-center justify-center rounded-full bg-[var(--color-accent)] px-1 sm:px-1.5 py-0.5 text-[9px] sm:text-[10px] font-bold text-black shadow-sm">
                    {unreadNotificationCount > 99 ? '99+' : unreadNotificationCount}
                  </span>
                ) : null}
              </button>
              {isEnabled && (
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={isSigningOut}
                  className="flex h-10 w-10 sm:h-[46px] sm:w-[46px] items-center justify-center rounded-full border border-[var(--color-danger-border)] bg-white text-[var(--color-danger-ink)] shadow-sm transition-all hover:bg-[var(--color-danger-soft)] active:scale-95 flex-shrink-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-white disabled:active:scale-100"
                  aria-label={isSigningOut ? 'Encerrando sessao' : 'Sair'}
                >
                  <LogOut className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
                </button>
              )}
            </div>
          </div>
        </header>

        <main className="w-full">
          {isBooting ? (
            <RouteLoadingState
              title="Carregando workspace"
              description="Sincronizando dados do workspace com o banco. Isso deve levar poucos segundos."
            />
          ) : (
            <Suspense fallback={<RouteLoadingState />}>
              <Outlet />
            </Suspense>
          )}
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
