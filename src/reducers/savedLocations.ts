import type { SavedLocation } from "../types";

export type SavedLocationsAction =
  | { type: "ADD_LOCATION"; location: SavedLocation }
  | { type: "REMOVE_LOCATION"; id: string }
  | { type: "REFETCH_START"; id: string }
  | { type: "REFETCH_SUCCESS"; id: string; weather: SavedLocation["weather"] }
  | { type: "REFETCH_ERROR"; id: string; error: string };

export const initialSavedLocations: SavedLocation[] = [];

const addLocation = (
  state: SavedLocation[],
  location: SavedLocation,
): SavedLocation[] => {
  const isDuplicate = state.some(
    (item) =>
      item.latitude === location.latitude &&
      item.longitude === location.longitude &&
      item.units === location.units,
  );

  if (isDuplicate) {
    return state;
  }

  return [
    ...state,
    {
      ...location,
      status: "idle" as const,
      weather: undefined,
      error: undefined,
    },
  ];
};

const removeLocation = (
  state: SavedLocation[],
  id: string,
): SavedLocation[] => {
  if (!state.some((item) => item.id === id)) {
    return state;
  }
  return state.filter((item) => item.id !== id);
};

const refetchStart = (state: SavedLocation[], id: string): SavedLocation[] => {
  if (!state.some((item) => item.id === id)) {
    return state;
  }
  return state.map((item) =>
    item.id === id
      ? { ...item, status: "loading" as const, error: undefined }
      : item,
  );
};

const refetchSuccess = (
  state: SavedLocation[],
  id: string,
  weather: SavedLocation["weather"],
): SavedLocation[] => {
  if (!state.some((item) => item.id === id)) {
    return state;
  }
  return state.map((item) =>
    item.id === id
      ? { ...item, status: "success" as const, weather, error: undefined }
      : item,
  );
};

const refetchError = (
  state: SavedLocation[],
  id: string,
  error: string,
): SavedLocation[] => {
  if (!state.some((item) => item.id === id)) {
    return state;
  }
  return state.map((item) =>
    item.id === id ? { ...item, status: "error" as const, error } : item,
  );
};

export const savedLocationsReducer = (
  state: SavedLocation[],
  action: SavedLocationsAction,
): SavedLocation[] => {
  switch (action.type) {
    case "ADD_LOCATION":
      return addLocation(state, action.location);
    case "REMOVE_LOCATION":
      return removeLocation(state, action.id);
    case "REFETCH_START":
      return refetchStart(state, action.id);
    case "REFETCH_SUCCESS":
      return refetchSuccess(state, action.id, action.weather);
    case "REFETCH_ERROR":
      return refetchError(state, action.id, action.error);
    default: {
      const exhaustiveCheck: never = action;
      return exhaustiveCheck;
    }
  }
};
