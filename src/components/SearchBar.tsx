import { useState, type SubmitEvent } from 'react';
import type { Units } from '../types';

interface SearchBarProps {
  onSearch: (city: string, units: Units) => void;
}

export const SearchBar = ({ onSearch }: SearchBarProps) => {
  const [city, setCity] = useState<string>('');
  const [units, setUnits] = useState<Units>('metric');

  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault();

    if (!city) return;

    onSearch(city.trim(), units);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input value={city} onChange={(event) => setCity(event.target.value)} type="text" />

      <select
        name=""
        id=""
        value={units}
        onChange={(event) => setUnits(event.target.value as Units)}
      >
        <option value="metric">Metric</option>
        <option value="imperial">Imperial</option>
      </select>

      <button type="submit">Search</button>
    </form>
  );
};
