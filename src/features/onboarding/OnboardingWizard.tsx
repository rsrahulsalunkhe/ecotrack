/**
 * OnboardingWizard — Orchestrates the multi-step onboarding flow.
 *
 * Manages the wizard hook, renders the active step, and on finish
 * dispatches the profile to app state and navigates to Dashboard.
 */

import { useNavigate } from 'react-router-dom';
import { useAppState } from '@/hooks/useAppState';
import { ROUTES } from '@/data/navigation';
import { useWizard } from './useWizard';
import { ProgressBar } from './ProgressBar';
import { StepTransport } from './StepTransport';
import { StepHomeEnergy } from './StepHomeEnergy';
import { StepFood } from './StepFood';
import { StepTravel } from './StepTravel';
import { StepSummary } from './StepSummary';

export function OnboardingWizard() {
  const navigate = useNavigate();
  const { dispatch } = useAppState();

  const wizard = useWizard();
  const {
    currentStep,
    draft,
    errors,
    hasAttempted,
    stepLabels,
    setStepHeadingRef,
    goNext,
    goBack,
    updateDraft,
  } = wizard;

  const handleFinish = () => {
    dispatch({ type: 'SET_PROFILE', payload: draft });
    dispatch({ type: 'COMPLETE_ONBOARDING' });
    navigate(ROUTES.DASHBOARD);
  };

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6">
      <ProgressBar steps={stepLabels} currentStep={currentStep} />

      {/* Step container with subtle fade */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-sm sm:p-8">
        {currentStep === 0 && (
          <StepTransport
            draft={draft}
            errors={errors}
            hasAttempted={hasAttempted}
            headingRef={setStepHeadingRef}
            onUpdate={updateDraft}
            onNext={goNext}
          />
        )}

        {currentStep === 1 && (
          <StepHomeEnergy
            draft={draft}
            errors={errors}
            hasAttempted={hasAttempted}
            headingRef={setStepHeadingRef}
            onUpdate={updateDraft}
            onNext={goNext}
            onBack={goBack}
          />
        )}

        {currentStep === 2 && (
          <StepFood
            draft={draft}
            headingRef={setStepHeadingRef}
            onUpdate={updateDraft}
            onNext={goNext}
            onBack={goBack}
          />
        )}

        {currentStep === 3 && (
          <StepTravel
            draft={draft}
            errors={errors}
            hasAttempted={hasAttempted}
            headingRef={setStepHeadingRef}
            onUpdate={updateDraft}
            onNext={goNext}
            onBack={goBack}
          />
        )}

        {currentStep === 4 && (
          <StepSummary
            draft={draft}
            headingRef={setStepHeadingRef}
            onBack={goBack}
            onFinish={handleFinish}
          />
        )}
      </div>
    </div>
  );
}
