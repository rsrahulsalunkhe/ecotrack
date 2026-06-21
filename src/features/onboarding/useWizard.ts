/**
 * useWizard — Multi-step wizard state management hook.
 *
 * Manages step index, draft profile, per-step validation,
 * and focus management on step transitions.
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import type { UserProfile } from '@/types';
import { DEFAULT_PROFILE } from '@/features/state/appStateCore';
import type { FieldError } from '@/lib/validation';

export const STEP_LABELS = [
  'Transport',
  'Home Energy',
  'Food',
  'Travel',
  'Summary',
] as const;

export type StepLabel = (typeof STEP_LABELS)[number];

export interface WizardState {
  /** Current step index (0-based) */
  currentStep: number;
  /** Draft profile being built up across steps */
  draft: UserProfile;
  /** Validation errors for the current step */
  errors: FieldError[];
  /** Total number of steps */
  totalSteps: number;
  /** Step labels */
  stepLabels: readonly string[];
  /** Whether the user has attempted to submit the current step */
  hasAttempted: boolean;
}

export interface WizardActions {
  /** Go to the next step (validates first) */
  goNext: (validate: () => FieldError[]) => boolean;
  /** Go to the previous step */
  goBack: () => void;
  /** Update draft profile fields */
  updateDraft: (partial: Partial<UserProfile>) => void;
  /** Set validation errors manually */
  setErrors: (errors: FieldError[]) => void;
  /** Get the final completed profile */
  getProfile: () => UserProfile;
  /**
   * Callback ref to attach to each step's heading element.
   * Captures the DOM node so we can focus it on step transitions.
   */
  setStepHeadingRef: (node: HTMLHeadingElement | null) => void;
}

export function useWizard(): WizardState & WizardActions {
  const [currentStep, setCurrentStep] = useState(0);
  const [draft, setDraft] = useState<UserProfile>({ ...DEFAULT_PROFILE });
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [hasAttempted, setHasAttempted] = useState(false);

  // Internal mutable ref — not exposed directly to avoid TS ref-prop issues
  const headingNodeRef = useRef<HTMLHeadingElement | null>(null);

  /** Callback ref for step components to attach to their heading */
  const setStepHeadingRef = useCallback(
    (node: HTMLHeadingElement | null) => {
      headingNodeRef.current = node;
    },
    [],
  );

  // Focus the step heading whenever the step changes
  useEffect(() => {
    const timer = setTimeout(() => {
      headingNodeRef.current?.focus();
    }, 50);
    return () => clearTimeout(timer);
  }, [currentStep]);

  const goNext = useCallback(
    (validate: () => FieldError[]): boolean => {
      setHasAttempted(true);
      const validationErrors = validate();
      setErrors(validationErrors);

      if (validationErrors.length > 0) {
        return false;
      }

      setCurrentStep((s) => Math.min(s + 1, STEP_LABELS.length - 1));
      setErrors([]);
      setHasAttempted(false);
      return true;
    },
    [],
  );

  const goBack = useCallback(() => {
    setCurrentStep((s) => Math.max(s - 1, 0));
    setErrors([]);
    setHasAttempted(false);
  }, []);

  const updateDraft = useCallback(
    (partial: Partial<UserProfile>) => {
      setDraft((prev) => ({ ...prev, ...partial }));
    },
    [],
  );

  const getProfile = useCallback(() => draft, [draft]);

  return {
    currentStep,
    draft,
    errors,
    totalSteps: STEP_LABELS.length,
    stepLabels: STEP_LABELS,
    hasAttempted,
    goNext,
    goBack,
    updateDraft,
    setErrors,
    getProfile,
    setStepHeadingRef,
  };
}
