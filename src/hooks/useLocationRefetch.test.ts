import { renderHook, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fetchCurrentWeather } from '../api';
import type { SavedLocation } from '../types';
import { useLocationRefetch } from './useLocationRefetch';

vi.mock('../api', () => ({
  fetchCurrentWeather: vi.fn(),
}));

const makeLocation = (overrides: Record<string, unknown> = {}) =>
  ({
    id: 'loc-1',
    latitude: 59.437,
    longitude: 24.7536,
    units: 'metric',
    status: 'loading',
    ...overrides,
  }) as unknown as SavedLocation;

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('useLocationRefetch', () => {
  it('does nothing when no locations have loading status', () => {
    const dispatch = vi.fn();
    const locations = [
      makeLocation({ id: 'loc-1', status: 'idle' }),
      makeLocation({ id: 'loc-2', status: 'success' }),
    ];

    renderHook(() => useLocationRefetch(locations, dispatch));

    expect(fetchCurrentWeather).not.toHaveBeenCalled();
    expect(dispatch).not.toHaveBeenCalled();
  });

  it('calls fetchCurrentWeather for each loading location', () => {
    vi.mocked(fetchCurrentWeather).mockImplementation(() => new Promise(() => {}));
    const dispatch = vi.fn();
    const locations = [
      makeLocation({
        id: 'loc-1',
        latitude: 59.437,
        longitude: 24.7536,
        units: 'metric',
      }),
      makeLocation({ id: 'loc-2', status: 'success' }),
      makeLocation({
        id: 'loc-3',
        latitude: 58.378,
        longitude: 26.729,
        units: 'imperial',
      }),
    ];

    renderHook(() => useLocationRefetch(locations, dispatch));

    expect(fetchCurrentWeather).toHaveBeenCalledTimes(2);
    expect(fetchCurrentWeather).toHaveBeenCalledWith(
      59.437,
      24.7536,
      'metric',
      expect.any(AbortSignal),
    );
    expect(fetchCurrentWeather).toHaveBeenCalledWith(
      58.378,
      26.729,
      'imperial',
      expect.any(AbortSignal),
    );
  });

  it('dispatches REFETCH_SUCCESS with weather data when fetch succeeds', async () => {
    vi.mocked(fetchCurrentWeather).mockResolvedValue({
      temperature: 14,
      weatherCode: 2,
    });

    const dispatch = vi.fn();
    const locations = [makeLocation({ id: 'loc-1' })];

    renderHook(() => useLocationRefetch(locations, dispatch));

    await waitFor(() => {
      expect(dispatch).toHaveBeenCalledWith({
        type: 'REFETCH_SUCCESS',
        id: 'loc-1',
        weather: {
          tempC: 14,
          code: 2,
          fetchedAt: expect.any(Number),
        },
      });
    });
  });
});
