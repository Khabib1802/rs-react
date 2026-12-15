import { savedLocationsReducer, type SavedLocationsAction } from './savedLocations';
import { type SavedLocation } from '../types';

import { describe, it, expect } from 'vitest';

const makeLocation = (overrides: Partial<SavedLocation> = {}): SavedLocation => ({
  id: 'loc-1',
  name: 'Saint Petersburg',
  latitude: 59.93,
  longitude: 30.36,
  units: 'metric',
  status: 'idle',
  ...overrides,
});

describe('savedLocationsReducer - ADD_LOCATION', () => {
  it('appends a new location without mutating the previous state', () => {
    const initialLocation = makeLocation();
    const state: SavedLocation[] = [initialLocation];
    const clone = structuredClone(state);
    const newLocation = makeLocation({
      id: 'loc-2',
      name: 'Moscow',
      latitude: 55.75,
      longitude: 37.61,
    });

    const action: SavedLocationsAction = {
      type: 'ADD_LOCATION',
      location: newLocation,
    };

    const result = savedLocationsReducer(state, action);

    expect(result).toEqual([initialLocation, newLocation]);
    expect(state).toEqual(clone);
  });

  it('returns the same state when adding a duplicate location with the same coordinates and units', () => {
    const state: SavedLocation[] = [makeLocation()];
    const action: SavedLocationsAction = {
      type: 'ADD_LOCATION',
      location: makeLocation({ id: 'loc-3' }),
    };

    const result = savedLocationsReducer(state, action);

    expect(result).toBe(state);
  });
});

describe('savedLocationsReducer - REMOVE_LOCATION', () => {
  it('removes a location by id without mutating the previous state', () => {
    const state: SavedLocation[] = [makeLocation({ id: 'loc-1' })];
    const clone = structuredClone(state);
    const action: SavedLocationsAction = {
      type: 'REMOVE_LOCATION',
      id: 'loc-1',
    };

    const result = savedLocationsReducer(state, action);

    expect(state).toEqual(clone);
    expect(result).toHaveLength(0);
  });

  it('returns the same state when removing a non-existent id', () => {
    const state: SavedLocation[] = [makeLocation({ id: 'loc-1' })];
    const action: SavedLocationsAction = {
      type: 'REMOVE_LOCATION',
      id: 'loc-2',
    };

    const result = savedLocationsReducer(state, action);

    expect(result).toBe(state);
  });
});

describe('savedLocationsReducer - REFETCH_START', () => {
  it('sets status to loading and clears error when starting a refetch', () => {
    const state: SavedLocation[] = [makeLocation({ id: 'loc-1', status: 'error', error: 'error' })];
    const action: SavedLocationsAction = {
      type: 'REFETCH_START',
      id: 'loc-1',
    };

    const result = savedLocationsReducer(state, action);

    expect(result.at(0)?.error).toBe(undefined);
    expect(result.at(0)?.status).toBe('loading');
  });

  it('returns the same state when starting a refetch for a non-existent id', () => {
    const state: SavedLocation[] = [makeLocation({ id: 'loc-1', status: 'error', error: 'error' })];
    const action: SavedLocationsAction = {
      type: 'REFETCH_START',
      id: 'loc-1000',
    };

    const result = savedLocationsReducer(state, action);

    expect(result).toBe(state);
  });
});

describe('savedLocationsReducer - REFETCH_SUCCESS and REFETCH_ERROR', () => {
  it('sets status to success, stores weather data, and clears error on refetch success', () => {
    const state: SavedLocation[] = [makeLocation({ id: 'loc-1', status: 'loading' })];

    const action: SavedLocationsAction = {
      type: 'REFETCH_SUCCESS',
      id: 'loc-1',
      weather: {
        tempC: 12,
        code: 3,
        fetchedAt: 1700000000000,
      },
    };

    const result = savedLocationsReducer(state, action);

    expect(result.at(0)?.weather).toBe(action.weather);
    expect(result.at(0)?.status).toBe('success');
    expect(result.at(0)?.error).toBe(undefined);
  });

  it('sets status to error with the message and preserves previous weather on refetch error', () => {
    const state: SavedLocation[] = [
      makeLocation({
        id: 'loc-1',
        status: 'loading',
        weather: {
          tempC: 12,
          code: 3,
          fetchedAt: 1700000000000,
        },
      }),
    ];

    const action: SavedLocationsAction = {
      type: 'REFETCH_ERROR',
      id: 'loc-1',
      error: 'error',
    };

    const result = savedLocationsReducer(state, action);

    expect(result.at(0)?.weather).toBe(state.at(0)?.weather);
    expect(result.at(0)?.status).toBe('error');
    expect(result.at(0)?.error).toBe('error');
  });
});
