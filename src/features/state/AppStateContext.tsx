/**
 * EcoTrack — AppStateProvider Component
 *
 * Only the Provider component lives here (Fast Refresh requires
 * .tsx files to export components exclusively).
 *
 * All types, reducer, defaults, persistence, and the context object
 * itself live in appStateCore.ts.
 */

import {
  useReducer,
  useMemo,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';

import type { AppAction, AppStateContextValue } from './appStateCore';

import {
  appReducer,
  buildInitialState,
  loadPersistedState,
  saveState,
  DEFAULT_PROFILE,
  DEFAULT_HABITS,
  AppStateContext,
} from './appStateCore';

// ─────────────────────────────────────────────
// Provider
// ─────────────────────────────────────────────

interface AppStateProviderProps {
  children: ReactNode;
}

/** Provides app state to the entire component tree. */
export function AppStateProvider({ children }: AppStateProviderProps) {
  // Lazy initialise: try localStorage first, fall back to defaults
  const [state, rawDispatch] = useReducer(appReducer, null, () => {
    const loaded = loadPersistedState();
    if (loaded) {
      return buildInitialState(
        loaded.profile,
        loaded.habits,
        loaded.onboardingStatus,
      );
    }
    return buildInitialState(DEFAULT_PROFILE, DEFAULT_HABITS, 'pending');
  });

  // Persist on every state change
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Stable dispatch reference
  const dispatch = useCallback(
    (action: AppAction) => rawDispatch(action),
    [],
  );

  const value = useMemo<AppStateContextValue>(
    () => ({ state, dispatch }),
    [state, dispatch],
  );

  return (
    <AppStateContext.Provider value={value}>
      {children}
    </AppStateContext.Provider>
  );
}
