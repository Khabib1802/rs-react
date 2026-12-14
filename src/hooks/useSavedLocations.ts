import { useReducer, useEffect } from "react";
import { useLocalStorage } from "./useLocalStorage";
import {
  savedLocationsReducer,
  initialSavedLocations,
} from "../reducers/savedLocations";
import type { SavedLocation } from "../types";

export const useSavedLocations = () => {
  const [storedLocations, setStoredLocations] = useLocalStorage<
    SavedLocation[]
  >("saved-locations", initialSavedLocations);
  const [locations, dispatch] = useReducer(
    savedLocationsReducer,
    storedLocations,
  );

  useEffect(() => {
    setStoredLocations(locations);
  }, [locations, setStoredLocations]);

  return [locations, dispatch] as const;
};
