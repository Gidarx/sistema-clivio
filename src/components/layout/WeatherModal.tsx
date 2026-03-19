import React, { useEffect } from 'react';
import { X, MapPin, Thermometer, Wind, Droplets, RefreshCw, LoaderCircle, CalendarClock } from 'lucide-react';
import type { ReadyWeatherState } from './HeaderWeatherCard';

type WeatherModalProps = {
  open: boolean;
  onClose: () => void;
  weather: ReadyWeatherState | { status: 'loading' | 'error'; label?: string };
  onRefresh: () => void;
  isRefreshing: boolean;
};

export function WeatherModal({ open, onClose, weather, onRefresh, isRefreshing }: WeatherModalProps) {
  useEffect(() => {
    if (!open) return undefined;
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose, open]);

  if (!open || weather.status !== 'ready') return null;

  const {
    temperature,
    feelsLike,
    humidity,
    windSpeed,
    label,
    description,
    updatedAt,
    Icon: WeatherIcon,
    theme: t,
  } = weather;

  return (
    <div 
      className="animate-modal-backdrop fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[var(--color-overlay)]/40 p-4 backdrop-blur-xl sm:p-6"
      onClick={onClose}
    >
      <div
        className="animate-modal-content relative flex w-full max-w-[400px] flex-col overflow-hidden rounded-[32px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] shadow-[0_32px_80px_rgba(23,34,48,0.12)]"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Soft immersive glow based on weather - purely ambient */}
        <div className={`pointer-events-none absolute -left-20 -top-20 h-[300px] w-[300px] rounded-full bg-gradient-to-br ${t.gradient} opacity-[0.15] blur-[80px]`} />
        
        {/* Top Header Controls */}
        <div className="relative z-10 flex items-center justify-between px-6 pt-6 mb-2">
          <div className="flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-bg-base)] px-3.5 py-1.5 shadow-sm">
            <MapPin className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
            <span className="text-[12px] font-semibold tracking-wide text-[var(--color-ink)]">{label}</span>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="group flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[var(--color-border)] bg-transparent text-[var(--color-text-muted)] transition-all hover:border-[var(--color-border-soft)] hover:bg-[var(--color-bg-base)] hover:text-[var(--color-ink)] active:scale-95 disabled:opacity-50"
              aria-label="Atualizar clima"
            >
              {isRefreshing ? (
                <LoaderCircle className="h-[14px] w-[14px] animate-spin" />
              ) : (
                <RefreshCw className="h-[14px] w-[14px] transition-transform group-hover:rotate-180" />
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="group flex h-[34px] w-[34px] items-center justify-center rounded-full border border-[var(--color-border)] bg-transparent text-[var(--color-text-muted)] transition-all hover:border-[var(--color-border-soft)] hover:bg-[var(--color-danger-soft)] hover:text-[var(--color-danger-ink)] active:scale-95"
              aria-label="Fechar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Hero Section */}
        <div className="relative z-10 flex flex-col items-center justify-center py-6">
          <div className="relative flex h-[140px] w-[140px] items-center justify-center">
            <div className={`absolute inset-0 rounded-full bg-gradient-to-tr ${t.gradient} blur-[50px] opacity-15 animate-[pulse_4s_ease-in-out_infinite]`} />
            <WeatherIcon className={`relative z-10 h-28 w-28 ${t.iconAnimate} ${t.text}`} />
          </div>
          
          <div className="mt-4 flex flex-col items-center">
            <div className={`flex text-[80px] font-light tracking-tighter text-[var(--color-ink)] leading-none transition-all`}>
              {temperature}
              <span className="text-[40px] font-light text-[var(--color-text-muted)] mt-2">°</span>
            </div>
            <div className="mt-1 text-[18px] font-medium tracking-wide text-[var(--color-ink)] opacity-95">
              {description}
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--color-text-muted)]">
              <CalendarClock className="h-[14px] w-[14px]" />
              Atualizado às {new Date(updatedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        </div>

        {/* Bottom Stats Grid */}
        <div className="relative z-10 grid grid-cols-3 gap-3 px-6 pb-6 mt-4">
          <div className="flex flex-col items-center justify-center rounded-[24px] border border-[var(--color-border)] bg-[var(--color-bg-base)]/60 py-5 transition-transform hover:-translate-y-0.5">
            <Thermometer className="h-5 w-5 mb-2.5 text-[var(--color-text-muted)]" strokeWidth={1.5} />
            <span className="text-[10px] uppercase tracking-[0.15em] text-[var(--color-text-muted)] font-bold mb-1.5">Sensação</span>
            <span className="text-[18px] font-semibold text-[var(--color-ink)]">{feelsLike}°</span>
          </div>

          <div className="flex flex-col items-center justify-center rounded-[24px] border border-[var(--color-border)] bg-[var(--color-bg-base)]/60 py-5 transition-transform hover:-translate-y-0.5">
            <Wind className="h-5 w-5 mb-2.5 text-[var(--color-text-muted)]" strokeWidth={1.5} />
            <span className="text-[10px] uppercase tracking-[0.15em] text-[var(--color-text-muted)] font-bold mb-1.5">Vento</span>
            <span className="text-[18px] font-semibold text-[var(--color-ink)] flex items-baseline gap-0.5">
              {windSpeed}
              <span className="text-[11px] text-[var(--color-text-muted)] font-medium uppercase tracking-normal">km/h</span>
            </span>
          </div>

          <div className="flex flex-col items-center justify-center rounded-[24px] border border-[var(--color-border)] bg-[var(--color-bg-base)]/60 py-5 transition-transform hover:-translate-y-0.5">
            <Droplets className="h-5 w-5 mb-2.5 text-[var(--color-text-muted)]" strokeWidth={1.5} />
            <span className="text-[10px] uppercase tracking-[0.15em] text-[var(--color-text-muted)] font-bold mb-1.5">Umidade</span>
            <span className="text-[18px] font-semibold text-[var(--color-ink)]">{humidity}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
