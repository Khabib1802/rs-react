import { SearchBar } from "./components/SearchBar";
import { SavedLocations } from "./components/SavedLocations";
import { useWeatherSearch } from "./hooks/useWeatherSearch";
import { useSavedLocations } from "./hooks/useSavedLocations";
import type { SavedLocation } from "./types";

const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
};

const CurrentSearch = ({
  searchState,
  lastSearchData,
  onSave,
}: {
  searchState: ReturnType<typeof useWeatherSearch>["searchState"];
  lastSearchData: ReturnType<typeof useWeatherSearch>["lastSearchData"];
  onSave: () => void;
}) => {
  if (searchState.status === "loading") return <p>Loading…</p>;
  if (searchState.status === "error")
    return <p style={{ color: "red" }}>{searchState.message}</p>;
  if (searchState.status === "success" && lastSearchData) {
    return (
      <div>
        <p>City: {lastSearchData.geocoding.name || "—"}</p>
        <p>
          Temperature: {searchState.weather.temperature}°
          {lastSearchData.units === "metric" ? "C" : "F"}
        </p>
        <p>Weather code: {searchState.weather.weatherCode}</p>
        <button onClick={onSave}>Save</button>
      </div>
    );
  }
  return <p>Enter a city and click Search</p>;
};

export const App = () => {
  const { searchState, handleSearch, lastSearchData } = useWeatherSearch();
  const [locations, dispatch] = useSavedLocations();

  const handleSave = () => {
    if (searchState.status !== "success" || !lastSearchData) return;

    const { city, units, geocoding } = lastSearchData;
    const newLocation: SavedLocation = {
      id: generateId(),
      name: geocoding.name || city,
      latitude: geocoding.latitude,
      longitude: geocoding.longitude,
      units,
      status: "idle",
    };
    dispatch({ type: "ADD_LOCATION", location: newLocation });
  };

  return (
    <main>
      <header>
        <SearchBar onSearch={handleSearch} />
      </header>

      <h1>Weather Dashboard</h1>

      <section style={{ marginBottom: "2rem" }}>
        <h2>Current search</h2>
        <CurrentSearch
          searchState={searchState}
          lastSearchData={lastSearchData}
          onSave={handleSave}
        />
      </section>

      <section>
        <h2>Saved locations</h2>
        <SavedLocations locations={locations} dispatch={dispatch} />
      </section>
    </main>
  );
};
