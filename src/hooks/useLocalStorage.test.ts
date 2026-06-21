import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useLocalStorage } from './useLocalStorage';

describe('useLocalStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('initializes with the given default when nothing is stored', () => {
    const { result } = renderHook(() => useLocalStorage('count', 0));
    expect(result.current[0]).toBe(0);
  });

  it('persists updates under a prefixed key', () => {
    const { result } = renderHook(() => useLocalStorage('count', 0));

    act(() => {
      result.current[1](5);
    });

    expect(result.current[0]).toBe(5);
    expect(localStorage.getItem('ecotrack:count')).toBe('5');
  });

  it('supports functional updates', () => {
    const { result } = renderHook(() => useLocalStorage('count', 0));

    act(() => {
      result.current[1](2);
    });
    act(() => {
      result.current[1]((prev) => prev + 1);
    });

    expect(result.current[0]).toBe(3);
  });

  it('reads a pre-existing stored value on mount', () => {
    localStorage.setItem('ecotrack:count', JSON.stringify(99));
    const { result } = renderHook(() => useLocalStorage('count', 0));
    expect(result.current[0]).toBe(99);
  });

  it('falls back to the default when stored JSON is corrupt', () => {
    localStorage.setItem('ecotrack:count', '{not valid json');
    const { result } = renderHook(() => useLocalStorage('count', 7));
    expect(result.current[0]).toBe(7);
  });
});
