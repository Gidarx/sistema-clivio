import React, { useEffect, useRef, useState } from 'react';
import {
  LoaderCircle,
  RefreshCw,
} from 'lucide-react';
import {
  PremiumSun,
  PremiumMoon,
  PremiumCloudSun,
  PremiumCloudMoon,
  PremiumCloud,
  PremiumFog,
  PremiumDrizzle,
  PremiumRain,
  PremiumSnow,
  PremiumLightning
} from '../ui/WeatherIcons';
import {
  isWeatherSnapshotFresh,
  readWeatherSnapshot,
  type WeatherSnapshot,
  WEATHER_CACHE_REFRESH_MS,
  writeWeatherSnapshot,
} from './weatherCardState';
import { WeatherModal } from './WeatherModal';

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

export type ReadyWeatherState = {
  status: 'ready';
  temperature: number;
  feelsLike: number;
  humidity: number;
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
  source: 'geolocation' | 'fallback';
};

const FALLBACK_LOCATION: Coordinates = {
  label: 'Sao Paulo',
  latitude: -23.5505,
  longitude: -46.6333,
  source: 'fallback',
};


function getWeatherPresentation(code: number, isDay: boolean) {
  if (code === 0) {
    return {
      description: isDay ? 'Céu limpo' : 'Noite clara',
      Icon: isDay ? PremiumSun : PremiumMoon,
      gradient: isDay ? 'from-amber-200 via-orange-100 to-yellow-200' : 'from-slate-800 via-indigo-900 to-slate-800',
      border: isDay ? 'border-orange-300/60' : 'border-indigo-500/30',
      text: isDay ? 'text-orange-900' : 'text-indigo-50',
      muted: isDay ? 'text-orange-700/80' : 'text-indigo-200/80',
      iconContainer: isDay ? 'bg-orange-500/20 text-orange-600' : 'bg-indigo-500/30 text-indigo-300',
      iconAnimate: '',
      pill: isDay ? 'bg-orange-900/5' : 'bg-white/10',
    };
  }

  if ([1, 2].includes(code)) {
    return {
      description: 'Parcialmente nublado',
      Icon: isDay ? PremiumCloudSun : PremiumCloudMoon,
      gradient: isDay ? 'from-blue-100 via-slate-100 to-amber-50' : 'from-slate-800 via-slate-700 to-indigo-900',
      border: isDay ? 'border-blue-200' : 'border-slate-600/50',
      text: isDay ? 'text-slate-800' : 'text-slate-100',
      muted: isDay ? 'text-slate-500' : 'text-slate-300',
      iconContainer: isDay ? 'bg-blue-500/10 text-blue-600' : 'bg-slate-500/30 text-slate-300',
      iconAnimate: '',
      pill: isDay ? 'bg-slate-900/5' : 'bg-white/10',
    };
  }

  if (code === 3) {
    return {
      description: 'Nublado',
      Icon: PremiumCloud,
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
      Icon: PremiumFog,
      gradient: isDay ? 'from-slate-100 via-gray-200 to-slate-100' : 'from-slate-700 via-gray-600 to-slate-700',
      border: isDay ? 'border-slate-300' : 'border-slate-500/50',
      text: isDay ? 'text-slate-800' : 'text-slate-100',
      muted: isDay ? 'text-slate-500' : 'text-slate-300',
      iconContainer: isDay ? 'bg-slate-500/10 text-slate-600' : 'bg-slate-500/30 text-slate-200',
      iconAnimate: '',
      pill: isDay ? 'bg-slate-900/5' : 'bg-white/10',
    };
  }

  if ([51, 53, 55, 56, 57].includes(code)) {
    return {
      description: 'Garoa',
      Icon: PremiumDrizzle,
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
      Icon: PremiumRain,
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
      Icon: PremiumSnow,
      gradient: isDay ? 'from-blue-50 via-white to-blue-100/50' : 'from-slate-800 via-blue-900 to-slate-800',
      border: isDay ? 'border-blue-100' : 'border-blue-700/50',
      text: isDay ? 'text-blue-900' : 'text-blue-50',
      muted: isDay ? 'text-blue-600/80' : 'text-blue-200/80',
      iconContainer: isDay ? 'bg-blue-500/10 text-blue-500' : 'bg-blue-500/30 text-blue-300',
      iconAnimate: '',
      pill: isDay ? 'bg-blue-900/5' : 'bg-white/10',
    };
  }

  if ([95, 96, 99].includes(code)) {
    return {
      description: 'Tempestade',
      Icon: PremiumLightning,
      gradient: isDay ? 'from-slate-300 via-slate-400 to-indigo-300/80' : 'from-slate-900 via-indigo-950 to-purple-950',
      border: isDay ? 'border-indigo-400/80' : 'border-indigo-600/50',
      text: isDay ? 'text-indigo-900' : 'text-indigo-50',
      muted: isDay ? 'text-indigo-800/80' : 'text-indigo-200/80',
      iconContainer: isDay ? 'bg-indigo-500/20 text-indigo-700' : 'bg-indigo-500/30 text-indigo-300',
      iconAnimate: '',
      pill: isDay ? 'bg-indigo-900/10' : 'bg-white/10',
    };
  }

  return {
    description: 'Clima estavel',
    Icon: PremiumCloud,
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
    feelsLike: snapshot.feelsLike,
    humidity: snapshot.humidity,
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

function requestCoordinates(options: PositionOptions) {
  return new Promise<Coordinates>((resolve, reject) => {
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
          source: 'geolocation',
        }),
      reject,
      options,
    );
  });
}

async function getCoordinates() {
  try {
    return await requestCoordinates({
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0,
    });
  } catch {
    try {
      return await requestCoordinates({
        enableHighAccuracy: false,
        timeout: 8000,
        maximumAge: 60 * 1000,
      });
    } catch {
      return FALLBACK_LOCATION;
    }
  }
}

function getLocationLabelFromReverseGeocode(
  payload: unknown,
  fallbackLabel: string,
) {
  if (!payload || typeof payload !== 'object') return fallbackLabel;

  const data = payload as {
    name?: unknown;
    display_name?: unknown;
    address?: Record<string, unknown>;
  };

  const address = data.address ?? {};
  const candidates = [
    address.city,
    address.town,
    address.village,
    address.municipality,
    address.suburb,
    address.county,
    data.name,
  ];

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim().length > 0) {
      return candidate.trim();
    }
  }

  if (typeof data.display_name === 'string' && data.display_name.trim().length > 0) {
    return data.display_name.split(',')[0]?.trim() || fallbackLabel;
  }

  return fallbackLabel;
}

async function fetchLocationLabel(coordinates: Coordinates, signal: AbortSignal) {
  if (coordinates.source === 'fallback') {
    return coordinates.label;
  }

  const language =
    typeof navigator !== 'undefined' && typeof navigator.language === 'string'
      ? navigator.language
      : 'pt-BR';

  const response = await fetch(
    `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${coordinates.latitude}&lon=${coordinates.longitude}&zoom=10&layer=address&addressdetails=1&accept-language=${encodeURIComponent(language)}`,
    {
      signal,
      headers: {
        Accept: 'application/json',
      },
    },
  );

  if (!response.ok) {
    throw new Error('reverse_geocode_failed');
  }

  const data = (await response.json()) as unknown;
  return getLocationLabelFromReverseGeocode(data, coordinates.label);
}

async function fetchWeatherSnapshot(coordinates: Coordinates, signal: AbortSignal): Promise<WeatherSnapshot> {
  const response = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${coordinates.latitude}&longitude=${coordinates.longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,is_day,wind_speed_10m&forecast_days=1&timezone=auto`,
    { signal },
  );

  if (!response.ok) {
    throw new Error('weather_request_failed');
  }

  const data = (await response.json()) as {
    current?: {
      temperature_2m?: number;
      apparent_temperature?: number;
      relative_humidity_2m?: number;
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
    feelsLike: Math.round(data.current.apparent_temperature ?? data.current.temperature_2m),
    humidity: Math.round(data.current.relative_humidity_2m ?? 0),
    windSpeed: Math.round(data.current.wind_speed_10m ?? 0),
    label: coordinates.label,
    locationSource: coordinates.source,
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
  const [isModalOpen, setIsModalOpen] = useState(false);
  const isMountedRef = useRef(true);
  const activeRequestRef = useRef<AbortController | null>(null);

  async function loadWeather(force = false) {
    const cachedSnapshot = readWeatherSnapshot();
    const canReuseFreshSnapshot = Boolean(
      cachedSnapshot &&
      isWeatherSnapshotFresh(cachedSnapshot) &&
      cachedSnapshot.locationSource === 'geolocation',
    );

    if (!force && canReuseFreshSnapshot) {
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

      const [snapshot, locationLabel] = await Promise.all([
        fetchWeatherSnapshot(coordinates, controller.signal),
        fetchLocationLabel(coordinates, controller.signal).catch(() => coordinates.label),
      ]);
      snapshot.label = locationLabel;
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
        className="group relative flex h-[46px] w-[84px] cursor-pointer items-center justify-center overflow-hidden rounded-full border border-[var(--header-shell-border)] bg-[var(--header-shell-bg)] shadow-sm backdrop-blur-md transition-transform duration-300 hover:-translate-y-0.5 hover:shadow-md"
        title="Tentar atualizar o clima novamente"
        aria-label="Clima indisponivel. Clique para tentar novamente."
      >
        <div className="relative flex items-center justify-center gap-2">
          <div className="flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-full bg-[var(--color-danger-soft)] text-[var(--color-danger-ink)] shadow-sm">
            <RefreshCw className="h-4 w-4" />
          </div>
        </div>
      </button>
    );
  }

  const WeatherIcon = weather.Icon;
  const t = weather.theme;
  const title = `Clima em ${weather.label}. Clique para ver mais detalhes.`;

  return (
    <>
      <button
        type="button"
        onClick={() => setIsModalOpen(true)}
        className={`group relative flex h-[46px] w-[84px] cursor-pointer items-center overflow-hidden rounded-full border ${t.border} shadow-[0_4px_12px_rgba(23,34,48,0.06)] transition-all duration-300 ease-in-out hover:-translate-y-0.5 hover:shadow-[0_8px_16px_rgba(23,34,48,0.1)] active:scale-95`}
        title={title}
        aria-label={title}
      >
        <div className={`absolute inset-0 bg-gradient-to-tr ${t.gradient} opacity-90 transition-opacity group-hover:opacity-100`} />
        <div className={`absolute inset-0 bg-gradient-to-r ${t.gradient} animate-[pulse_4s_ease-in-out_infinite] opacity-40 mix-blend-overlay`} />

        <div className="relative flex w-full justify-center items-center">
          <div className={`flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-full backdrop-blur-sm shadow-[inset_0_1px_2px_rgba(255,255,255,0.4)] ${t.iconContainer}`}>
            <WeatherIcon className={`h-4 w-4 ${t.iconAnimate}`} />
          </div>

          <span className={`ml-2 shrink-0 text-[14px] font-bold tracking-tight ${t.text}`}>
            {weather.temperature}
            {'\u00B0'}
          </span>
        </div>
      </button>

      <WeatherModal 
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        weather={weather}
        onRefresh={() => loadWeather(true)}
        isRefreshing={isRefreshing}
      />
    </>
  );
}
