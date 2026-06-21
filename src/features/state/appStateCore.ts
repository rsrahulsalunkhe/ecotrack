/**
 * EcoTrack — App State Types, Defaults & Reducer
 *
 * Pure logic split out from the React context for Fast Refresh compliance.
 * No React imports here — just types, constants, and the reducer function.
 */

import type { UserProfile, FootprintBreakdown, Habit } from '@/types';
import { calculateFootprint } from '@/lib/calculator';
import { createContext, type Dispatch } from 'react';


// ─────────────────────────────────────────────
// 1. State shape
// ─────────────────────────────────────────────

/** Whether the user has completed onboarding */
export type OnboardingStatus = 'pending' | 'complete';

export interface AppState {
  /** Current onboarding status */
  onboardingStatus: OnboardingStatus;
  /** User's self-reported profile */
  profile: UserProfile;
  /** Computed annual footprint (derived from profile — never persisted) */
  footprint: FootprintBreakdown;
  /** User's tracked habits */
  habits: Habit[];
}

// ─────────────────────────────────────────────
// 2. Defaults
// ─────────────────────────────────────────────

/** Safe default profile — represents an average urban Indian user */
export const DEFAULT_PROFILE: UserProfile = {
  name: '',
  transportMode: 'two-wheeler',
  weeklyKm: 50,
  electricityKwhPerMonth: 150,
  cookingFuel: 'lpg',
  lpgCylindersPerMonth: 1,
  dietType: 'veg',
  domesticFlightsPerYear: 0,
  internationalFlightsPerYear: 0,
  householdSize: 4,
};

export const DEFAULT_HABITS: Habit[] = [];

/** Build a complete AppState from parts, computing the footprint. */
export function buildInitialState(
  profile: UserProfile,
  habits: Habit[],
  onboardingStatus: OnboardingStatus,
): AppState {
  return {
    onboardingStatus,
    profile,
    footprint: calculateFootprint(profile),
    habits,
  };
}

// ─────────────────────────────────────────────
// 3. Actions
// ─────────────────────────────────────────────

export type AppAction =
  | { type: 'SET_PROFILE'; payload: UserProfile }
  | { type: 'UPDATE_PROFILE'; payload: Partial<UserProfile> }
  | { type: 'COMPLETE_ONBOARDING' }
  | { type: 'RESET_ONBOARDING' }
  | { type: 'SET_HABITS'; payload: Habit[] }
  | { type: 'TOGGLE_HABIT'; payload: { habitId: string } }
  | { type: 'ADD_HABIT'; payload: Habit }
  | { type: 'REMOVE_HABIT'; payload: { habitId: string } }
  | { type: 'RESET_ALL' };

// ─────────────────────────────────────────────
// 4. Reducer (pure, no side effects)
// ─────────────────────────────────────────────

/** Pure reducer — recomputes footprint on every profile change. */
export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_PROFILE': {
      const profile = action.payload;
      return {
        ...state,
        profile,
        footprint: calculateFootprint(profile),
      };
    }

    case 'UPDATE_PROFILE': {
      const profile = { ...state.profile, ...action.payload };
      return {
        ...state,
        profile,
        footprint: calculateFootprint(profile),
      };
    }

    case 'COMPLETE_ONBOARDING':
      return { ...state, onboardingStatus: 'complete' };

    case 'RESET_ONBOARDING':
      return { ...state, onboardingStatus: 'pending' };

    case 'SET_HABITS':
      return { ...state, habits: action.payload };

    case 'TOGGLE_HABIT':
      return {
        ...state,
        habits: state.habits.map((h) =>
          h.id === action.payload.habitId
            ? {
                ...h,
                isActive: !h.isActive,
                streak: h.isActive ? 0 : h.streak + 1,
              }
            : h,
        ),
      };

    case 'ADD_HABIT':
      return {
        ...state,
        habits: [...state.habits, action.payload],
      };

    case 'REMOVE_HABIT':
      return {
        ...state,
        habits: state.habits.filter(
          (h) => h.id !== action.payload.habitId,
        ),
      };

    case 'RESET_ALL':
      return buildInitialState(DEFAULT_PROFILE, DEFAULT_HABITS, 'pending');

    default:
      return state;
  }
}

// ─────────────────────────────────────────────
// 5. Persistence helpers
// ─────────────────────────────────────────────

const STORAGE_KEY = 'ecotrack:v1';

/**
 * Shape of the data we persist to localStorage.
 * FootprintBreakdown is intentionally excluded — it's always recomputed.
 * The `name` field is stripped before writing (no PII in storage).
 */
interface PersistedState {
  version: 1;
  onboardingStatus: OnboardingStatus;
  profile: Omit<UserProfile, 'name'>;
  habits: Habit[];
}

/** Type guard: check that a parsed object has the expected v1 shape. */
function isValidPersistedState(data: unknown): data is PersistedState {
  if (typeof data !== 'object' || data === null) return false;

  const obj = data as Record<string, unknown>;

  if (obj['version'] !== 1) return false;
  if (
    obj['onboardingStatus'] !== 'pending' &&
    obj['onboardingStatus'] !== 'complete'
  )
    return false;
  if (typeof obj['profile'] !== 'object' || obj['profile'] === null)
    return false;
  if (!Array.isArray(obj['habits'])) return false;

  // Shallow check on profile shape (catch gross corruption)
  const profile = obj['profile'] as Record<string, unknown>;
  if (typeof profile['transportMode'] !== 'string') return false;
  if (typeof profile['weeklyKm'] !== 'number') return false;
  if (typeof profile['electricityKwhPerMonth'] !== 'number') return false;
  if (typeof profile['cookingFuel'] !== 'string') return false;
  if (typeof profile['dietType'] !== 'string') return false;
  if (typeof profile['householdSize'] !== 'number') return false;

  return true;
}

/** Try to load persisted state from localStorage. Returns null on failure. */
export function loadPersistedState(): {
  profile: UserProfile;
  habits: Habit[];
  onboardingStatus: OnboardingStatus;
} | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return null;

    const parsed: unknown = JSON.parse(raw);

    if (!isValidPersistedState(parsed)) return null;

    // Reconstruct full profile (restore name as empty — not persisted)
    const profile: UserProfile = {
      name: '',
      transportMode: parsed.profile.transportMode,
      weeklyKm: parsed.profile.weeklyKm,
      electricityKwhPerMonth: parsed.profile.electricityKwhPerMonth,
      cookingFuel: parsed.profile.cookingFuel,
      lpgCylindersPerMonth: parsed.profile.lpgCylindersPerMonth ?? 0,
      dietType: parsed.profile.dietType,
      domesticFlightsPerYear: parsed.profile.domesticFlightsPerYear ?? 0,
      internationalFlightsPerYear:
        parsed.profile.internationalFlightsPerYear ?? 0,
      householdSize: parsed.profile.householdSize,
    };

    return {
      profile,
      habits: parsed.habits,
      onboardingStatus: parsed.onboardingStatus,
    };
  } catch {
    // Corrupt JSON, storage unavailable, etc.
    return null;
  }
}

/** Persist the serialisable portion of state to localStorage. */
export function saveState(state: AppState): void {
  try {
    // Strip `name` (PII) before writing
    const { name: _name, ...profileWithoutName } = state.profile;

    const persisted: PersistedState = {
      version: 1,
      onboardingStatus: state.onboardingStatus,
      profile: profileWithoutName,
      habits: state.habits,
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
  } catch {
    // Storage full or unavailable — fail silently
  }
}

// ─────────────────────────────────────────────
// 6. Context
// ─────────────────────────────────────────────

export interface AppStateContextValue {
  state: AppState;
  dispatch: Dispatch<AppAction>;
}

export const AppStateContext = createContext<AppStateContextValue | null>(null);

