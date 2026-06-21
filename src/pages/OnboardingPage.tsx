/**
 * OnboardingPage — Landing + Wizard flow.
 *
 * Shows the hero landing if the user hasn't started onboarding.
 * Once they click "Get Started", switches to the multi-step wizard.
 * If already onboarded, redirects to Dashboard.
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '@/data/navigation';
import { useAppState } from '@/hooks/useAppState';
import { Card } from '@/components/Card';
import { OnboardingWizard } from '@/features/onboarding/OnboardingWizard';

const FEATURES = [
  {
    icon: '📊',
    title: 'Track Your Footprint',
    description:
      'Log daily activities and see your carbon impact in real-time with beautiful visualizations.',
  },
  {
    icon: '🌿',
    title: 'Eco Coach',
    description:
      'Get personalized recommendations to reduce your environmental impact based on your habits.',
  },
  {
    icon: '🔬',
    title: 'What-If Simulator',
    description:
      'Explore how lifestyle changes could reduce your carbon output with interactive scenarios.',
  },
  {
    icon: '✅',
    title: 'Habit Tracking',
    description:
      'Build sustainable habits with streak tracking, reminders, and milestone celebrations.',
  },
];

export function OnboardingPage() {
  const navigate = useNavigate();
  const { state } = useAppState();
  const [showWizard, setShowWizard] = useState(false);

  // If already onboarded, redirect to dashboard
  useEffect(() => {
    if (state.onboardingStatus === 'complete') {
      navigate(ROUTES.DASHBOARD, { replace: true });
    }
  }, [state.onboardingStatus, navigate]);

  // Show wizard flow
  if (showWizard) {
    return (
      <main className="relative min-h-[calc(100vh-64px)]">
        {/* Ambient background */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/4 top-1/4 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500/10 blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 h-80 w-80 translate-x-1/2 translate-y-1/2 rounded-full bg-teal-500/10 blur-3xl" />
        </div>

        <div className="relative z-10">
          <OnboardingWizard />
        </div>
      </main>
    );
  }

  // Show landing hero
  return (
    <main className="relative flex min-h-[calc(100vh-64px)] flex-col items-center justify-center overflow-hidden px-4">
      {/* Ambient background effects */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/4 top-1/4 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 h-80 w-80 translate-x-1/2 translate-y-1/2 rounded-full bg-teal-500/10 blur-3xl" />
        <div className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500/5 blur-3xl" />
      </div>

      {/* Hero */}
      <div className="relative z-10 mb-16 text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-1.5 text-sm font-medium text-emerald-400">
          <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
          100% Client-Side · No Data Leaves Your Browser
        </div>

        <h1 className="mb-4 text-5xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl">
          <span className="bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent">
            EcoTrack
          </span>
        </h1>

        <p className="mx-auto max-w-2xl text-lg leading-relaxed text-slate-400 sm:text-xl">
          Understand your carbon footprint. Get actionable insights.
          <br className="hidden sm:block" />
          Build sustainable habits — all without leaving your browser.
        </p>

        <button
          onClick={() => setShowWizard(true)}
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-8 py-3.5 text-base font-semibold text-white shadow-lg shadow-emerald-500/25 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-emerald-500/30 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
        >
          Get Started
          <span className="text-lg">→</span>
        </button>
      </div>

      {/* Feature cards */}
      <div className="relative z-10 mx-auto grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((feature) => (
          <Card key={feature.title} glow>
            <span className="mb-3 block text-3xl">{feature.icon}</span>
            <h3 className="mb-1.5 text-base font-semibold text-white">
              {feature.title}
            </h3>
            <p className="text-sm leading-relaxed text-slate-400">
              {feature.description}
            </p>
          </Card>
        ))}
      </div>
    </main>
  );
}
