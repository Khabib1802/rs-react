export const fetchGeocoding = async (city: string, signal?: AbortSignal) => {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Geocoding HTTP ${res.status}`);
  const data = await res.json();
  if (!data.results?.length) throw new Error('City not found');
  const { name, latitude, longitude } = data.results[0];
  return { name, latitude, longitude };
};

export const fetchCurrentWeather = async (
  lat: number,
  lon: number,
  units: 'metric' | 'imperial',
  signal?: AbortSignal,
) => {
  const tempUnit = units === 'metric' ? 'celsius' : 'fahrenheit';
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&temperature_unit=${tempUnit}`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Forecast HTTP ${res.status}`);
  const data = await res.json();
  const { temperature_2m, weather_code } = data.current;
  return { temperature: temperature_2m, weatherCode: weather_code };
};
