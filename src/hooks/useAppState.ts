/**
 * useAppState — Clean consumer hook for application state.
 *
 * Usage:
 *   const { state, dispatch } = useAppState();
 *   const { profile, footprint, habits } = state;
 *
 * Must be used within an <AppStateProvider>.
 */

import { useContext } from 'react';
import { AppStateContext } from '@/features/state/appStateCore';

export function useAppState() {
  const ctx = useContext(AppStateContext);

  if (ctx === null) {
    throw new Error(
      'useAppState() must be used within an <AppStateProvider>. ' +
        'Wrap your component tree with <AppStateProvider> in App.tsx.',
    );
  }

  return ctx;
}
