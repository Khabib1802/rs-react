export type Units = 'metric' | 'imperial';
type Status = 'idle' | 'loading' | 'success' | 'error';

export interface GeocodingResult {
  name: string;
  latitude: number;
  longitude: number;
}

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: { tempC: number; code: number; fetchedAt: number };
  status: Status;
  error?: string;
}

export interface CurrentWeather {
  temperature: number;
  weatherCode: number;
}

export type SearchState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; weather: CurrentWeather }
  | { status: 'error'; message: string };
