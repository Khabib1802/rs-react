import { useEffect } from "react";
import { fetchCurrentWeather } from "../api";
import type { SavedLocation } from "../types";
import type { SavedLocationsAction } from "../reducers/savedLocations";

export const useLocationRefetch = (
  locations: SavedLocation[],
  dispatch: React.Dispatch<SavedLocationsAction>,
) => {
  useEffect(() => {
    locations.forEach((location) => {
      if (location.status === "loading") {
        const controller = new AbortController();
        fetchCurrentWeather(
          location.latitude,
          location.longitude,
          location.units,
          controller.signal,
        )
          .then(({ temperature, weatherCode }) => {
            dispatch({
              type: "REFETCH_SUCCESS",
              id: location.id,
              weather: {
                tempC: temperature,
                code: weatherCode,
                fetchedAt: Date.now(),
              },
            });
          })
          .catch((error) => {
            if (error instanceof DOMException && error.name === "AbortError")
              return;
            dispatch({
              type: "REFETCH_ERROR",
              id: location.id,
              error: error instanceof Error ? error.message : "Unknown Error",
            });
          });
        return () => controller.abort();
      }
    });
  }, [locations, dispatch]);
};
