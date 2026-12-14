import { useEffect, useState } from 'react';
import { fetchCurrentWeather, fetchGeocoding } from '../api';
import type { SearchState, Units } from '../types';

interface Request {
  city: string;
  units: Units;
  count: number;
}

async function executeSearch(
  city: string,
  units: Units,
  signal: AbortSignal,
  setSearchState: React.Dispatch<React.SetStateAction<SearchState>>,
) {
  const { latitude, longitude } = await fetchGeocoding(city, signal);
  const { temperature, weatherCode } = await fetchCurrentWeather(
    latitude,
    longitude,
    units,
    signal,
  );
  setSearchState({
    status: 'success',
    weather: { temperature, weatherCode },
  });
}

export function useWeatherSearch() {
  const [request, setRequest] = useState<Request | null>(null);
  const [searchState, setSearchState] = useState<SearchState>({
    status: 'idle',
  });

  const handleSearch = (city: string, units: Units) => {
    setSearchState({ status: 'loading' });

    setRequest((prev) => {
      const count = prev === null ? 1 : prev.count + 1;
      return { city, units, count };
    });
  };

  useEffect(() => {
    if (request === null) return;

    const { city, units } = request;
    const controller = new AbortController();

    const runFetch = async () => {
      try {
        await executeSearch(city, units, controller.signal, setSearchState);
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setSearchState({
          status: 'error',
          message: error instanceof Error ? error.message : 'Unknown Error',
        });
      }
    };

    runFetch();

    return () => {
      controller.abort();
    };
  }, [request]);

  return { searchState, handleSearch };
}
