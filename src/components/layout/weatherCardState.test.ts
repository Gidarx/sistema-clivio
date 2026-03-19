import { describe, expect, it } from 'vitest';
import {
  isWeatherSnapshotFresh,
  readWeatherSnapshot,
  WEATHER_CACHE_KEY,
  WEATHER_CACHE_REFRESH_MS,
  writeWeatherSnapshot,
  type StorageLike,
  type WeatherSnapshot,
} from './weatherCardState';

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike {
  const store = new Map(Object.entries(initial));

  return {
    getItem(key) {
      return store.get(key) ?? null;
    },
    setItem(key, value) {
      store.set(key, value);
    },
    removeItem(key) {
      store.delete(key);
    },
  };
}

const snapshot: WeatherSnapshot = {
  temperature: 24,
  feelsLike: 25,
  humidity: 60,
  windSpeed: 11,
  label: 'Clima local',
  locationSource: 'geolocation',
  weatherCode: 1,
  isDay: true,
  updatedAt: '2026-03-16T12:00:00.000Z',
};

describe('weatherCardState', () => {
  it('reads a valid snapshot from storage', () => {
    const storage = createMemoryStorage();

    writeWeatherSnapshot(snapshot, storage);

    expect(readWeatherSnapshot(storage, Date.parse(snapshot.updatedAt) + 1_000)).toEqual(snapshot);
  });

  it('treats snapshots inside the refresh window as fresh', () => {
    const now = Date.parse(snapshot.updatedAt) + WEATHER_CACHE_REFRESH_MS - 1;

    expect(isWeatherSnapshotFresh(snapshot, now)).toBe(true);
    expect(isWeatherSnapshotFresh(snapshot, now + 2)).toBe(false);
  });

  it('drops stale snapshots from storage', () => {
    const storage = createMemoryStorage({
      [WEATHER_CACHE_KEY]: JSON.stringify({
        ...snapshot,
        updatedAt: '2026-03-15T00:00:00.000Z',
      }),
    });

    expect(readWeatherSnapshot(storage, Date.parse('2026-03-16T12:00:00.000Z'))).toBeNull();
    expect(storage.getItem(WEATHER_CACHE_KEY)).toBeNull();
  });
});
