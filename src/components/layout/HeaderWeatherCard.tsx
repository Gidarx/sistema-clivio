import React, { useEffect, useRef, useState } from 'react';
import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudSnow,
  CloudSun,
  LoaderCircle,
  Moon,
  RefreshCw,
  Sun,
  Wind,
} from 'lucide-react';
import {
  isWeatherSnapshotFresh,
  readWeatherSnapshot,
  type WeatherSnapshot,
  WEATHER_CACHE_REFRESH_MS,
  writeWeatherSnapshot,
} from './weatherCardState';

type WeatherIcon = React.ComponentType<{ className?: string }>;

type WeatherTheme = {
  gradient: string;
  border: string;
  text: string;
  muted: string;
  iconContainer: string;
  iconAnimate: string;
  pill: string;
};

type ReadyWeatherState = {
  status: 'ready';
  temperature: number;
  windSpeed: number;
  label: string;
  description: string;
  updatedAt: string;
  Icon: WeatherIcon;
  theme: WeatherTheme;
};

type WeatherState = { status: 'loading' } | ReadyWeatherState | { status: 'error'; label: string };

type Coordinates = {
  latitude: number;
  longitude: number;
  label: string;
};

const FALLBACK_LOCATION: Coordinates = {
  label: 'Sao Paulo',
  latitude: -23.5505,
  longitude: -46.6333,
};

function AnimatedRainIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <style>
        {`
          @keyframes rainDrop {
            0% { transform: translateY(-4px); opacity: 0; }
            50% { opacity: 1; }
            100% { transform: translateY(6px); opacity: 0; }
          }
          .drop-1 { animation: rainDrop 1s linear infinite; }
          .drop-2 { animation: rainDrop 1s linear infinite 0.3s; }
          .drop-3 { animation: rainDrop 1s linear infinite 0.6s; }
        `}
      </style>
      <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
      <path className="drop-1" d="M8 14v4" />
      <path className="drop-2" d="M12 14v4" />
      <path className="drop-3" d="M16 14v4" />
    </svg>
  );
}

function AnimatedDrizzleIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <style>
        {`
          @keyframes drizzleDrop {
            0% { transform: translateY(-2px); opacity: 0; }
            50% { opacity: 1; }
            100% { transform: translateY(4px); opacity: 0; }
          }
          .dz-1 { animation: drizzleDrop 1.2s linear infinite; }
          .dz-2 { animation: drizzleDrop 1.2s linear infinite 0.6s; }
        `}
      </style>
      <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
      <path className="dz-1" d="M9 14v3" />
      <path className="dz-2" d="M15 14v3" />
    </svg>
  );
}

function getWeatherPresentation(code: number, isDay: boolean) {
  if (code === 0) {
    return {
      description: isDay ? 'Ceu limpo' : 'Noite clara',
      Icon: isDay ? Sun : Moon,
      gradient: isDay ? 'from-amber-200 via-orange-100 to-yellow-200' : 'from-slate-800 via-indigo-900 to-slate-800',
      border: isDay ? 'border-orange-300/60' : 'border-indigo-500/30',
      text: isDay ? 'text-orange-900' : 'text-indigo-50',
      muted: isDay ? 'text-orange-700/80' : 'text-indigo-200/80',
      iconContainer: isDay ? 'bg-orange-500/20 text-orange-600' : 'bg-indigo-500/30 text-indigo-300',
      iconAnimate: isDay ? 'animate-[spin_12s_linear_infinite]' : 'animate-[pulse_4s_ease-in-out_infinite]',
      pill: isDay ? 'bg-orange-900/5' : 'bg-white/10',
    };
  }

  if ([1, 2].includes(code)) {
    return {
      description: 'Parcialmente nublado',
      Icon: isDay ? CloudSun : CloudMoon,
      gradient: isDay ? 'from-blue-100 via-slate-100 to-amber-50' : 'from-slate-800 via-slate-700 to-indigo-900',
      border: isDay ? 'border-blue-200' : 'border-slate-600/50',
      text: isDay ? 'text-slate-800' : 'text-slate-100',
      muted: isDay ? 'text-slate-500' : 'text-slate-300',
      iconContainer: isDay ? 'bg-blue-500/10 text-blue-600' : 'bg-slate-500/30 text-slate-300',
      iconAnimate: 'animate-[pulse_3s_ease-in-out_infinite]',
      pill: isDay ? 'bg-slate-900/5' : 'bg-white/10',
    };
  }

  if (code === 3) {
    return {
      description: 'Nublado',
      Icon: Cloud,
      gradient: isDay ? 'from-slate-200 via-slate-100 to-slate-200' : 'from-slate-800 via-slate-700 to-slate-800',
      border: isDay ? 'border-slate-300/80' : 'border-slate-600/50',
      text: isDay ? 'text-slate-800' : 'text-slate-200',
      muted: isDay ? 'text-slate-500' : 'text-slate-400',
      iconContainer: isDay ? 'bg-slate-500/10 text-slate-600' : 'bg-slate-600/30 text-slate-300',
      iconAnimate: '',
      pill: isDay ? 'bg-slate-900/5' : 'bg-white/10',
    };
  }

  if ([45, 48].includes(code)) {
    return {
      description: 'Neblina',
      Icon: CloudFog,
      gradient: isDay ? 'from-slate-100 via-gray-200 to-slate-100' : 'from-slate-700 via-gray-600 to-slate-700',
      border: isDay ? 'border-slate-300' : 'border-slate-500/50',
      text: isDay ? 'text-slate-800' : 'text-slate-100',
      muted: isDay ? 'text-slate-500' : 'text-slate-300',
      iconContainer: isDay ? 'bg-slate-500/10 text-slate-600' : 'bg-slate-500/30 text-slate-200',
      iconAnimate: 'animate-[pulse_4s_ease-in-out_infinite]',
      pill: isDay ? 'bg-slate-900/5' : 'bg-white/10',
    };
  }

  if ([51, 53, 55, 56, 57].includes(code)) {
    return {
      description: 'Garoa',
      Icon: AnimatedDrizzleIcon,
      gradient: isDay ? 'from-blue-50 via-slate-100 to-blue-100' : 'from-blue-900 via-slate-800 to-slate-900',
      border: isDay ? 'border-blue-200' : 'border-blue-700/50',
      text: isDay ? 'text-slate-800' : 'text-blue-50',
      muted: isDay ? 'text-slate-500' : 'text-blue-200/80',
      iconContainer: isDay ? 'bg-blue-500/10 text-blue-500' : 'bg-blue-500/30 text-blue-300',
      iconAnimate: '',
      pill: isDay ? 'bg-blue-900/5' : 'bg-white/10',
    };
  }

  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
    return {
      description: 'Chuva',
      Icon: AnimatedRainIcon,
      gradient: isDay ? 'from-blue-100 via-blue-200/70 to-blue-300/80' : 'from-blue-900 via-indigo-900 to-blue-950',
      border: isDay ? 'border-blue-300' : 'border-blue-700/50',
      text: isDay ? 'text-blue-900' : 'text-blue-50',
      muted: isDay ? 'text-blue-700' : 'text-blue-200/80',
      iconContainer: isDay ? 'bg-blue-500/20 text-blue-600' : 'bg-blue-500/30 text-blue-300',
      iconAnimate: '',
      pill: isDay ? 'bg-blue-900/10' : 'bg-white/10',
    };
  }

  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return {
      description: 'Neve',
      Icon: CloudSnow,
      gradient: isDay ? 'from-blue-50 via-white to-blue-100/50' : 'from-slate-800 via-blue-900 to-slate-800',
      border: isDay ? 'border-blue-100' : 'border-blue-700/50',
      text: isDay ? 'text-blue-900' : 'text-blue-50',
      muted: isDay ? 'text-blue-600/80' : 'text-blue-200/80',
      iconContainer: isDay ? 'bg-blue-500/10 text-blue-500' : 'bg-blue-500/30 text-blue-300',
      iconAnimate: 'animate-pulse',
      pill: isDay ? 'bg-blue-900/5' : 'bg-white/10',
    };
  }

  if ([95, 96, 99].includes(code)) {
    return {
      description: 'Tempestade',
      Icon: CloudLightning,
      gradient: isDay ? 'from-slate-300 via-slate-400 to-indigo-300/80' : 'from-slate-900 via-indigo-950 to-purple-950',
      border: isDay ? 'border-indigo-400/80' : 'border-indigo-600/50',
      text: isDay ? 'text-indigo-900' : 'text-indigo-50',
      muted: isDay ? 'text-indigo-800/80' : 'text-indigo-200/80',
      iconContainer: isDay ? 'bg-indigo-500/20 text-indigo-700' : 'bg-indigo-500/30 text-indigo-300',
      iconAnimate: 'animate-[pulse_1s_ease-in-out_infinite]',
      pill: isDay ? 'bg-indigo-900/10' : 'bg-white/10',
    };
  }

  return {
    description: 'Clima estavel',
    Icon: Cloud,
    gradient: 'from-slate-100 via-slate-50 to-slate-100',
    border: 'border-slate-200',
    text: 'text-slate-800',
    muted: 'text-slate-500',
    iconContainer: 'bg-slate-500/10 text-slate-500',
    iconAnimate: '',
    pill: 'bg-slate-900/5',
  };
}

function buildReadyWeather(snapshot: WeatherSnapshot): ReadyWeatherState {
  const presentation = getWeatherPresentation(snapshot.weatherCode, snapshot.isDay);

  return {
    status: 'ready',
    temperature: snapshot.temperature,
    windSpeed: snapshot.windSpeed,
    label: snapshot.label,
    description: presentation.description,
    updatedAt: snapshot.updatedAt,
    Icon: presentation.Icon,
    theme: presentation,
  };
}

function isAbortError(error: unknown) {
  return error instanceof DOMException && error.name === 'AbortError';
}

function formatUpdatedAt(value: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

function getCoordinates() {
  return new Promise<Coordinates>((resolve) => {
    if (typeof window === 'undefined' || !('geolocation' in navigator)) {
      resolve(FALLBACK_LOCATION);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) =>
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          label: 'Clima local',
        }),
      () => resolve(FALLBACK_LOCATION),
      {
        enableHighAccuracy: false,
        timeout: 5000,
        maximumAge: WEATHER_CACHE_REFRESH_MS,
      },
    );
  });
}

async function fetchWeatherSnapshot(coordinates: Coordinates, signal: AbortSignal): Promise<WeatherSnapshot> {
  const response = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${coordinates.latitude}&longitude=${coordinates.longitude}&current=temperature_2m,weather_code,is_day,wind_speed_10m&forecast_days=1&timezone=auto`,
    { signal },
  );

  if (!response.ok) {
    throw new Error('weather_request_failed');
  }

  const data = (await response.json()) as {
    current?: {
      temperature_2m?: number;
      weather_code?: number;
      is_day?: number;
      wind_speed_10m?: number;
    };
  };

  if (!data.current || data.current.temperature_2m === undefined || data.current.weather_code === undefined) {
    throw new Error('weather_payload_invalid');
  }

  return {
    temperature: Math.round(data.current.temperature_2m),
    windSpeed: Math.round(data.current.wind_speed_10m ?? 0),
    label: coordinates.label,
    weatherCode: data.current.weather_code,
    isDay: Boolean(data.current.is_day),
    updatedAt: new Date().toISOString(),
  };
}

export function HeaderWeatherCard() {
  const [weather, setWeather] = useState<WeatherState>(() => {
    const cachedSnapshot = readWeatherSnapshot();
    return cachedSnapshot ? buildReadyWeather(cachedSnapshot) : { status: 'loading' };
  });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const isMountedRef = useRef(true);
  const activeRequestRef = useRef<AbortController | null>(null);

  async function loadWeather(force = false) {
    const cachedSnapshot = readWeatherSnapshot();

    if (!force && cachedSnapshot && isWeatherSnapshotFresh(cachedSnapshot)) {
      setWeather(buildReadyWeather(cachedSnapshot));
      setIsRefreshing(false);
      return;
    }

    activeRequestRef.current?.abort();
    const controller = new AbortController();
    activeRequestRef.current = controller;

    if (cachedSnapshot) {
      setWeather(buildReadyWeather(cachedSnapshot));
    } else {
      setWeather({ status: 'loading' });
    }
    setIsRefreshing(true);

    try {
      const coordinates = await getCoordinates();
      if (controller.signal.aborted) return;

      const snapshot = await fetchWeatherSnapshot(coordinates, controller.signal);
      writeWeatherSnapshot(snapshot);

      if (!isMountedRef.current || controller.signal.aborted) return;
      setWeather(buildReadyWeather(snapshot));
    } catch (error) {
      if (!isMountedRef.current || isAbortError(error)) return;

      if (cachedSnapshot) {
        setWeather(buildReadyWeather(cachedSnapshot));
      } else {
        setWeather({
          status: 'error',
          label: 'Clima indisponivel',
        });
      }
    } finally {
      const isLatestRequest = activeRequestRef.current === controller;

      if (isLatestRequest) {
        activeRequestRef.current = null;
      }

      if (isMountedRef.current && isLatestRequest && !controller.signal.aborted) {
        setIsRefreshing(false);
      }
    }
  }

  useEffect(() => {
    isMountedRef.current = true;
    void loadWeather();

    const intervalId = window.setInterval(() => {
      void loadWeather(true);
    }, WEATHER_CACHE_REFRESH_MS);

    const handleOnline = () => {
      void loadWeather(true);
    };

    window.addEventListener('online', handleOnline);

    return () => {
      isMountedRef.current = false;
      activeRequestRef.current?.abort();
      window.clearInterval(intervalId);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  if (weather.status === 'loading') {
    return (
      <div className="flex h-[46px] w-[46px] items-center justify-center rounded-full border border-[var(--header-shell-border)] bg-[var(--header-shell-bg)] shadow-sm backdrop-blur-md transition-all">
        <LoaderCircle className="h-4 w-4 animate-spin text-[var(--color-text-muted)]" />
      </div>
    );
  }

  if (weather.status === 'error') {
    return (
      <button
        type="button"
        onClick={() => void loadWeather(true)}
        className="group relative flex h-[46px] w-[84px] cursor-pointer items-center overflow-hidden rounded-full border border-[var(--header-shell-border)] bg-[var(--header-shell-bg)] shadow-sm backdrop-blur-md transition-all duration-500 ease-in-out hover:w-[220px] focus:w-[220px] focus-visible:w-[220px]"
        title="Tentar atualizar o clima novamente"
        aria-label="Clima indisponivel. Clique para tentar novamente."
      >
        <div className="relative flex w-full items-center gap-2.5 px-2.5">
          <div className="flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-full bg-white/80 text-[var(--color-text-muted)]">
            <Cloud className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1 overflow-hidden opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus:opacity-100 group-focus-visible:opacity-100">
            <span className="truncate whitespace-nowrap text-xs font-semibold text-[var(--color-text-muted)]">{weather.label}</span>
          </div>
          <RefreshCw className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)] opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus:opacity-100 group-focus-visible:opacity-100" />
        </div>
      </button>
    );
  }

  const WeatherIcon = weather.Icon;
  const t = weather.theme;
  const weatherSummary = `${weather.label} | ${weather.description} | ${weather.windSpeed} km/h`;
  const title = `${weatherSummary}. Atualizado as ${formatUpdatedAt(weather.updatedAt)}. Clique para atualizar.`;

  return (
    <button
      type="button"
      onClick={() => {
        if (isRefreshing) return;
        void loadWeather(true);
      }}
      className={`group relative flex h-[46px] w-[84px] items-center overflow-hidden rounded-full border ${t.border} shadow-sm transition-all duration-500 ease-in-out ${isRefreshing ? 'cursor-wait' : 'cursor-pointer'} hover:w-[240px] focus:w-[240px] focus-visible:w-[240px]`}
      title={title}
      aria-label={title}
      aria-busy={isRefreshing}
    >
      <div className={`absolute inset-0 bg-gradient-to-tr ${t.gradient} opacity-90 transition-opacity group-hover:opacity-100`} />
      <div className={`absolute inset-0 bg-gradient-to-r ${t.gradient} animate-[pulse_4s_ease-in-out_infinite] opacity-40 mix-blend-overlay`} />

      <div className="relative flex w-full items-center px-2.5">
        <div className={`flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-full backdrop-blur-sm ${t.iconContainer}`}>
          <WeatherIcon className={`h-4 w-4 ${t.iconAnimate}`} />
        </div>

        <span className={`ml-2.5 shrink-0 text-[14px] font-bold tracking-tight ${t.text}`}>
          {weather.temperature}
          {'\u00B0'}
        </span>

        <div className="pointer-events-none absolute left-[62px] right-10 overflow-hidden opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus:opacity-100 group-focus-visible:opacity-100">
          <span className={`flex items-center gap-2 whitespace-nowrap text-xs font-semibold ${t.muted}`}>
            <span className="truncate">{weather.label}</span>
            <span className="h-1 w-1 shrink-0 rounded-full bg-current/40" />
            <span className="shrink-0">{weather.description}</span>
            <span className="h-1 w-1 shrink-0 rounded-full bg-current/40" />
            <span className="inline-flex shrink-0 items-center gap-1">
              <Wind className="h-3 w-3" />
              {weather.windSpeed}
              {' '}
              km/h
            </span>
          </span>
        </div>

        <div className={`pointer-events-none absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full ${t.pill} opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus:opacity-100 group-focus-visible:opacity-100`}>
          {isRefreshing ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
        </div>
      </div>
    </button>
  );
}
