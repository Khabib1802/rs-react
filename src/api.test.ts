import { fetchGeocoding, fetchCurrentWeather } from './api';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const mockFetchJson = (body: unknown, status = 200) => {
  const mockResponse = {
    ok: status >= 200 && status < 300,
    status,
    json: vi.fn().mockResolvedValue(body),
  };
  vi.mocked(fetch).mockResolvedValue(mockResponse as unknown as Response);
};

beforeEach(() => vi.stubGlobal('fetch', vi.fn()));
afterEach(() => vi.unstubAllGlobals());

describe('fetchGeocoding', () => {
  it('returns geocoding data and encodes city name with spaces as %20', async () => {
    mockFetchJson({
      results: [{ name: 'New York', latitude: 40.71, longitude: -74.01 }],
    });

    const result = await fetchGeocoding('New York');

    expect(result).toEqual({
      name: 'New York',
      latitude: 40.71,
      longitude: -74.01,
    });
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('name=New%20York'),
      expect.anything(),
    );
  });

  it('rejects with Geocoding HTTP error when response ok is false', async () => {
    mockFetchJson({}, 500);

    await expect(fetchGeocoding('London')).rejects.toThrow('Geocoding HTTP 500');
  });

  it('rejects with City not found when results array is empty', async () => {
    mockFetchJson({ results: [] });

    await expect(fetchGeocoding('UnknownCity')).rejects.toThrow('City not found');
  });
});

describe('fetchCurrentWeather', () => {
  it('uses celsius for metric units and maps response correctly', async () => {
    mockFetchJson({ current: { temperature_2m: 22.5, weather_code: 3 } });

    const result = await fetchCurrentWeather(10, 10, 'metric');

    expect(result).toEqual({ temperature: 22.5, weatherCode: 3 });
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('temperature_unit=celsius'),
      expect.anything(),
    );
  });

  it('uses fahrenheit for imperial units and maps response correctly', async () => {
    mockFetchJson({ current: { temperature_2m: 72.0, weather_code: 2 } });

    const result = await fetchCurrentWeather(10, 10, 'imperial');

    expect(result).toEqual({ temperature: 72.0, weatherCode: 2 });
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('temperature_unit=fahrenheit'),
      expect.anything(),
    );
  });

  it('rejects with Forecast HTTP error when response ok is false', async () => {
    mockFetchJson({}, 404);

    await expect(fetchCurrentWeather(50, 10, 'metric')).rejects.toThrow('Forecast HTTP 404');
  });
});
