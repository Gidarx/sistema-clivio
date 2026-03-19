export type WeatherSnapshot = {
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  label: string;
  locationSource: 'geolocation' | 'fallback';
  weatherCode: number;
  isDay: boolean;
  updatedAt: string;
};

export type StorageLike = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
};

export const WEATHER_CACHE_KEY = 'clivio-weather-card-v1';
export const WEATHER_CACHE_REFRESH_MS = 15 * 60 * 1000;
const WEATHER_CACHE_MAX_AGE_MS = 6 * 60 * 60 * 1000;

function getDefaultStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage;
}

function isWeatherSnapshot(value: unknown): value is WeatherSnapshot {
  if (!value || typeof value !== 'object') return false;

  const snapshot = value as Partial<WeatherSnapshot>;

  return (
    typeof snapshot.temperature === 'number' &&
    Number.isFinite(snapshot.temperature) &&
    typeof snapshot.feelsLike === 'number' &&
    Number.isFinite(snapshot.feelsLike) &&
    typeof snapshot.humidity === 'number' &&
    Number.isFinite(snapshot.humidity) &&
    typeof snapshot.windSpeed === 'number' &&
    Number.isFinite(snapshot.windSpeed) &&
    typeof snapshot.label === 'string' &&
    snapshot.label.length > 0 &&
    (snapshot.locationSource === 'geolocation' || snapshot.locationSource === 'fallback') &&
    typeof snapshot.weatherCode === 'number' &&
    Number.isFinite(snapshot.weatherCode) &&
    typeof snapshot.isDay === 'boolean' &&
    typeof snapshot.updatedAt === 'string'
  );
}

export function isWeatherSnapshotFresh(snapshot: WeatherSnapshot, now = Date.now()) {
  const updatedAt = Date.parse(snapshot.updatedAt);
  if (!Number.isFinite(updatedAt)) return false;
  return now - updatedAt < WEATHER_CACHE_REFRESH_MS;
}

export function readWeatherSnapshot(storage: StorageLike | null = getDefaultStorage(), now = Date.now()) {
  if (!storage) return null;

  try {
    const raw = storage.getItem(WEATHER_CACHE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as unknown;
    if (!isWeatherSnapshot(parsed)) {
      storage.removeItem?.(WEATHER_CACHE_KEY);
      return null;
    }

    const updatedAt = Date.parse(parsed.updatedAt);
    if (!Number.isFinite(updatedAt) || now - updatedAt > WEATHER_CACHE_MAX_AGE_MS) {
      storage.removeItem?.(WEATHER_CACHE_KEY);
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export function writeWeatherSnapshot(snapshot: WeatherSnapshot, storage: StorageLike | null = getDefaultStorage()) {
  if (!storage) return;

  try {
    storage.setItem(WEATHER_CACHE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota and private mode failures.
  }
}
