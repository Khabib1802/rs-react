import { renderHook, act, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fetchGeocoding, fetchCurrentWeather } from '../api';
import { useWeatherSearch } from './useWeatherSearch';

vi.mock('../api', () => ({
  fetchGeocoding: vi.fn(),
  fetchCurrentWeather: vi.fn(),
}));

const mockGeocoding = {
  latitude: 59.437,
  longitude: 24.7536,
};

const mockWeather = {
  temperature: 12,
  weatherCode: 3,
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useWeatherSearch', () => {
  it('starts in idle state with null lastSearchData', () => {
    const { result } = renderHook(() => useWeatherSearch());

    expect(result.current.searchState).toEqual({ status: 'idle' });
    expect(result.current.lastSearchData).toBeNull();
  });

  it('switches to loading immediately when handleSearch is called', () => {
    vi.mocked(fetchGeocoding).mockImplementation(() => new Promise(() => {}));

    const { result } = renderHook(() => useWeatherSearch());

    act(() => {
      result.current.handleSearch('Tallinn', 'metric');
    });

    expect(result.current.searchState).toEqual({ status: 'loading' });
  });

  it('transitions from loading to success and saves lastSearchData', async () => {
    vi.mocked(fetchGeocoding).mockResolvedValue(mockGeocoding as never);
    vi.mocked(fetchCurrentWeather).mockResolvedValue(mockWeather as never);

    const { result } = renderHook(() => useWeatherSearch());

    act(() => {
      result.current.handleSearch('Tallinn', 'metric');
    });

    expect(result.current.searchState).toEqual({ status: 'loading' });

    await waitFor(() => {
      expect(result.current.searchState).toEqual({
        status: 'success',
        weather: mockWeather,
      });
    });

    expect(result.current.lastSearchData).toEqual({
      city: 'Tallinn',
      units: 'metric',
      geocoding: mockGeocoding,
    });
  });
});
