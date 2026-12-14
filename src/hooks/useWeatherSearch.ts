import { useEffect, useState } from "react";
import { fetchCurrentWeather, fetchGeocoding } from "../api";
import type { SearchState, Units, GeocodingResult } from "../types";

interface Request {
  city: string;
  units: Units;
  count: number;
}

interface LastSearchData {
  city: string;
  units: Units;
  geocoding: GeocodingResult;
}

const executeSearch = async (
  city: string,
  units: Units,
  signal: AbortSignal,
  setSearchState: React.Dispatch<React.SetStateAction<SearchState>>,
  setLastSearchData: React.Dispatch<
    React.SetStateAction<LastSearchData | null>
  >,
) => {
  const geocoding = await fetchGeocoding(city, signal);
  const { temperature, weatherCode } = await fetchCurrentWeather(
    geocoding.latitude,
    geocoding.longitude,
    units,
    signal,
  );
  setSearchState({
    status: "success",
    weather: { temperature, weatherCode },
  });
  setLastSearchData({ city, units, geocoding });
};

export const useWeatherSearch = () => {
  const [request, setRequest] = useState<Request | null>(null);
  const [searchState, setSearchState] = useState<SearchState>({
    status: "idle",
  });
  const [lastSearchData, setLastSearchData] = useState<LastSearchData | null>(
    null,
  );

  const handleSearch = (city: string, units: Units) => {
    setSearchState({ status: "loading" });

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
        await executeSearch(
          city,
          units,
          controller.signal,
          setSearchState,
          setLastSearchData,
        );
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError")
          return;
        setSearchState({
          status: "error",
          message: error instanceof Error ? error.message : "Unknown Error",
        });
      }
    };

    runFetch();

    return () => {
      controller.abort();
    };
  }, [request]);

  return { searchState, handleSearch, lastSearchData };
};
