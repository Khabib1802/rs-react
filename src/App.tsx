import { SearchBar } from './components/SearchBar';
import { useWeatherSearch } from './hooks/useWeatherSearch';

export function App() {
  const { searchState, handleSearch } = useWeatherSearch();

  return (
    <main>
      <header>
        <SearchBar onSearch={handleSearch} />
      </header>

      <h1>Weather Dashboard — start here</h1>
      <div>
        {searchState.status === 'loading' && <p>Loading…</p>}

        {searchState.status === 'error' && <p>{searchState.message}</p>}

        {searchState.status === 'success' && (
          <div>
            <p>Температура: {searchState.weather.temperature}</p>
            <p>Код: {searchState.weather.weatherCode}</p>
          </div>
        )}
      </div>
    </main>
  );
}
