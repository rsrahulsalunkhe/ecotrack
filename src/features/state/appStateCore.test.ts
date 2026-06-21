import { describe, it, expect, beforeEach } from 'vitest';
import {
  appReducer,
  buildInitialState,
  loadPersistedState,
  saveState,
  DEFAULT_PROFILE,
  DEFAULT_HABITS,
} from './appStateCore';
import { calculateFootprint } from '@/lib/calculator';
import type { Habit } from '@/types';

const STORAGE_KEY = 'ecotrack:v1';

const initialState = buildInitialState(DEFAULT_PROFILE, DEFAULT_HABITS, 'pending');

describe('buildInitialState', () => {
  it('computes the footprint from the given profile', () => {
    expect(initialState.footprint).toEqual(calculateFootprint(DEFAULT_PROFILE));
  });
});

describe('appReducer', () => {
  it('SET_PROFILE replaces the profile and recomputes the footprint', () => {
    const newProfile = { ...DEFAULT_PROFILE, weeklyKm: 999 };
    const next = appReducer(initialState, { type: 'SET_PROFILE', payload: newProfile });

    expect(next.profile.weeklyKm).toBe(999);
    expect(next.footprint).toEqual(calculateFootprint(newProfile));
  });

  it('UPDATE_PROFILE merges the partial payload and recomputes the footprint', () => {
    const next = appReducer(initialState, {
      type: 'UPDATE_PROFILE',
      payload: { weeklyKm: 75 },
    });

    expect(next.profile.weeklyKm).toBe(75);
    expect(next.profile.transportMode).toBe(DEFAULT_PROFILE.transportMode);
    expect(next.footprint).toEqual(
      calculateFootprint({ ...DEFAULT_PROFILE, weeklyKm: 75 }),
    );
  });

  it('COMPLETE_ONBOARDING and RESET_ONBOARDING toggle status without touching the profile', () => {
    const completed = appReducer(initialState, { type: 'COMPLETE_ONBOARDING' });
    expect(completed.onboardingStatus).toBe('complete');
    expect(completed.profile).toBe(initialState.profile);

    const reset = appReducer(completed, { type: 'RESET_ONBOARDING' });
    expect(reset.onboardingStatus).toBe('pending');
  });

  it('TOGGLE_HABIT flips isActive and increments/resets the streak', () => {
    const habit: Habit = {
      id: 'h1',
      title: 'Walk to work',
      description: 'Test habit',
      category: 'transport',
      co2SavedKgPerDay: 1,
      isActive: false,
      streak: 0,
    };
    const stateWithHabit = { ...initialState, habits: [habit] };

    const activated = appReducer(stateWithHabit, {
      type: 'TOGGLE_HABIT',
      payload: { habitId: 'h1' },
    });
    expect(activated.habits[0]).toEqual({ ...habit, isActive: true, streak: 1 });

    const deactivated = appReducer(activated, {
      type: 'TOGGLE_HABIT',
      payload: { habitId: 'h1' },
    });
    expect(deactivated.habits[0]).toEqual({ ...habit, isActive: false, streak: 0 });
  });

  it('ADD_HABIT appends and REMOVE_HABIT removes by id', () => {
    const habit: Habit = {
      id: 'h2',
      title: 'No-buy day',
      description: 'Test habit',
      category: 'shopping',
      co2SavedKgPerDay: 2,
      isActive: false,
      streak: 0,
    };

    const added = appReducer(initialState, { type: 'ADD_HABIT', payload: habit });
    expect(added.habits).toContainEqual(habit);

    const removed = appReducer(added, {
      type: 'REMOVE_HABIT',
      payload: { habitId: 'h2' },
    });
    expect(removed.habits).not.toContainEqual(habit);
  });

  it('RESET_ALL restores defaults regardless of prior state', () => {
    const mutated = appReducer(initialState, {
      type: 'UPDATE_PROFILE',
      payload: { weeklyKm: 12345 },
    });
    const reset = appReducer(mutated, { type: 'RESET_ALL' });

    expect(reset.profile).toEqual(DEFAULT_PROFILE);
    expect(reset.onboardingStatus).toBe('pending');
    expect(reset.habits).toEqual(DEFAULT_HABITS);
  });
});

describe('saveState / loadPersistedState', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('round-trips a saved state and strips name (PII) on write', () => {
    const stateWithName = {
      ...initialState,
      profile: { ...DEFAULT_PROFILE, name: 'Alice', weeklyKm: 42 },
    };

    saveState(stateWithName);

    const raw = localStorage.getItem(STORAGE_KEY);
    expect(raw).not.toBeNull();
    expect(raw).not.toContain('Alice');

    const loaded = loadPersistedState();
    expect(loaded).not.toBeNull();
    expect(loaded?.profile.name).toBe('');
    expect(loaded?.profile.weeklyKm).toBe(42);
  });

  it('returns null when nothing is persisted', () => {
    expect(loadPersistedState()).toBeNull();
  });

  it('returns null for corrupt JSON instead of throwing', () => {
    localStorage.setItem(STORAGE_KEY, '{not valid json');
    expect(loadPersistedState()).toBeNull();
  });

  it('returns null for data missing required fields', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1 }));
    expect(loadPersistedState()).toBeNull();
  });
});
