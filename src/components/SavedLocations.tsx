import { useLocationRefetch } from "../hooks/useLocationRefetch";
import type { SavedLocation } from "../types";
import type { SavedLocationsAction } from "../reducers/savedLocations";

interface SavedLocationsProps {
  locations: SavedLocation[];
  dispatch: React.Dispatch<SavedLocationsAction>;
}

const LocationItem = ({
  location,
  onRefetch,
  onRemove,
}: {
  location: SavedLocation;
  onRefetch: (id: string) => void;
  onRemove: (id: string) => void;
}) => {
  return (
    <li
      style={{
        marginBottom: "1rem",
        padding: "0.5rem",
        border: "1px solid #ccc",
      }}>
      <div>
        <strong>{location.name}</strong> ({location.units})
      </div>
      <div>
        Coordinates: {location.latitude.toFixed(2)},{" "}
        {location.longitude.toFixed(2)}
      </div>
      {location.status === "loading" && <div>Loading…</div>}
      {location.status === "error" && (
        <div style={{ color: "red" }}>Error: {location.error}</div>
      )}
      {location.status === "success" && location.weather && (
        <div>
          Temperature: {location.weather.tempC}°C, Weather code:{" "}
          {location.weather.code}
        </div>
      )}
      <div style={{ marginTop: "0.5rem" }}>
        <button
          onClick={() => onRefetch(location.id)}
          disabled={location.status === "loading"}>
          {location.status === "loading" ? "Loading…" : "Refresh"}
        </button>
        <button
          onClick={() => onRemove(location.id)}
          style={{ marginLeft: "0.5rem" }}>
          Delete
        </button>
      </div>
    </li>
  );
};

export const SavedLocations = ({
  locations,
  dispatch,
}: SavedLocationsProps) => {
  useLocationRefetch(locations, dispatch);

  const handleRefetch = (id: string) => {
    dispatch({ type: "REFETCH_START", id });
  };

  const handleRemove = (id: string) => {
    dispatch({ type: "REMOVE_LOCATION", id });
  };

  if (locations.length === 0) {
    return <p>No saved locations</p>;
  }

  return (
    <ul>
      {locations.map((location) => (
        <LocationItem
          key={location.id}
          location={location}
          onRefetch={handleRefetch}
          onRemove={handleRemove}
        />
      ))}
    </ul>
  );
};
