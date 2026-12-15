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

const renderRefetch = (locations: SavedLocation[]) => {
  const dispatch = vi.fn();
  renderHook(() => useLocationRefetch(locations, dispatch));
  return dispatch;
};

const testNoLoadingLocations = () => {
  const dispatch = renderRefetch([
    makeLocation({ id: 'loc-1', status: 'idle' }),
    makeLocation({ id: 'loc-2', status: 'success' }),
  ]);

  expect(fetchCurrentWeather).not.toHaveBeenCalled();
  expect(dispatch).not.toHaveBeenCalled();
};

const testFetchForLoadingLocations = () => {
  vi.mocked(fetchCurrentWeather).mockImplementation(() => new Promise(() => {}));

  renderRefetch([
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
  ]);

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
};

const testDispatchSuccess = async () => {
  vi.mocked(fetchCurrentWeather).mockResolvedValue({
    temperature: 14,
    weatherCode: 2,
  });

  const dispatch = renderRefetch([makeLocation({ id: 'loc-1' })]);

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
};

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('useLocationRefetch', () => {
  it('does nothing when no locations have loading status', testNoLoadingLocations);
  it('calls fetchCurrentWeather for each loading location', testFetchForLoadingLocations);
  it('dispatches REFETCH_SUCCESS with weather data when fetch succeeds', testDispatchSuccess);
});
