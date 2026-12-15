import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { useLocalStorage } from './useLocalStorage';

const TEST_KEY = 'test-key';
const INITIAL_VALUE = { count: 0 };

const renderCounterHook = () => renderHook(() => useLocalStorage(TEST_KEY, INITIAL_VALUE));

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useLocalStorage initialization', () => {
  it('lazy initializes from localStorage on first render', () => {
    localStorage.setItem(TEST_KEY, JSON.stringify({ count: 42 }));

    const { result } = renderCounterHook();

    expect(result.current[0]).toEqual({ count: 42 });
  });

  it('returns initialValue when localStorage is empty', () => {
    const { result } = renderCounterHook();

    expect(result.current[0]).toEqual(INITIAL_VALUE);
  });

  it('returns initialValue and does not crash when JSON.parse fails', () => {
    localStorage.setItem(TEST_KEY, 'invalid json');

    const { result } = renderCounterHook();

    expect(result.current[0]).toEqual(INITIAL_VALUE);
  });
});

describe('useLocalStorage updates', () => {
  it('supports functional updates via setValue(prev => next)', () => {
    localStorage.setItem(TEST_KEY, JSON.stringify({ count: 1 }));
    const { result } = renderCounterHook();

    act(() => {
      result.current[1]((prev) => ({ count: prev.count + 1 }));
    });

    expect(result.current[0]).toEqual({ count: 2 });
    expect(localStorage.getItem(TEST_KEY)).toBe(JSON.stringify({ count: 2 }));
  });

  it('calls localStorage.setItem with the new value on direct setValue', () => {
    const { result } = renderCounterHook();

    act(() => {
      result.current[1]({ count: 5 });
    });

    expect(result.current[0]).toEqual({ count: 5 });
    expect(localStorage.getItem(TEST_KEY)).toBe(JSON.stringify({ count: 5 }));
  });

  it('does not crash and logs error when localStorage.setItem throws', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    const { result } = renderCounterHook();

    act(() => {
      result.current[1]({ count: 2 });
    });

    expect(result.current[0]).toEqual({ count: 2 });
    expect(errorSpy).toHaveBeenCalled();
  });
});
