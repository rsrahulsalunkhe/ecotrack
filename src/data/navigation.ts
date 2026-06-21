/** Route path constants used across the app */
export const ROUTES = {
  ONBOARDING: '/',
  DASHBOARD: '/dashboard',
  COACH: '/coach',
  SIMULATOR: '/simulator',
  HABITS: '/habits',
} as const;

/** Navigation items rendered in the header */
export interface NavItem {
  label: string;
  path: string;
  icon: string;
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', path: ROUTES.DASHBOARD, icon: '📊' },
  { label: 'Coach', path: ROUTES.COACH, icon: '🌿' },
  { label: 'Simulator', path: ROUTES.SIMULATOR, icon: '🔬' },
  { label: 'Habits', path: ROUTES.HABITS, icon: '✅' },
];
