import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppStateProvider } from '@/features/state/AppStateContext';
import { Header } from '@/components/Header';
import { OnboardingPage } from '@/pages/OnboardingPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { CoachPage } from '@/pages/CoachPage';
import { SimulatorPage } from '@/pages/SimulatorPage';
import { HabitsPage } from '@/pages/HabitsPage';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ROUTES } from '@/data/navigation';

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AppStateProvider>
          <div className="flex min-h-screen flex-col bg-[var(--color-bg)]">
            <Header />
            <Routes>
              <Route path={ROUTES.ONBOARDING} element={<OnboardingPage />} />
              <Route path={ROUTES.DASHBOARD} element={<DashboardPage />} />
              <Route path={ROUTES.COACH} element={<CoachPage />} />
              <Route path={ROUTES.SIMULATOR} element={<SimulatorPage />} />
              <Route path={ROUTES.HABITS} element={<HabitsPage />} />
            </Routes>
          </div>
        </AppStateProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

