/**
 * Step 4: Travel — flights per year and household size.
 */

import type { UserProfile } from '@/types';
import type { FieldError } from '@/lib/validation';
import { getFieldError, validateTravelStep } from '@/lib/validation';
import { FormField, NumberInput, StepNav } from './FormPrimitives';

interface StepTravelProps {
  draft: UserProfile;
  errors: FieldError[];
  hasAttempted: boolean;
  headingRef: (node: HTMLHeadingElement | null) => void;
  onUpdate: (partial: Partial<UserProfile>) => void;
  onNext: (validate: () => FieldError[]) => boolean;
  onBack: () => void;
}

export function StepTravel({
  draft,
  errors,
  hasAttempted,
  headingRef,
  onUpdate,
  onNext,
  onBack,
}: StepTravelProps) {
  const validate = () =>
    validateTravelStep(
      draft.domesticFlightsPerYear,
      draft.internationalFlightsPerYear,
      draft.householdSize,
    );

  const domError = hasAttempted
    ? getFieldError(errors, 'Domestic flights')
    : undefined;
  const intlError = hasAttempted
    ? getFieldError(errors, 'International flights')
    : undefined;
  const hhError = hasAttempted
    ? getFieldError(errors, 'Household size')
    : undefined;

  return (
    <div>
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="mb-1 text-xl font-bold text-white outline-none sm:text-2xl"
      >
        ✈️ Travel &amp; Household
      </h2>
      <p className="mb-6 text-sm text-slate-400">
        Flights and household size for per-capita calculations.
      </p>

      <div className="space-y-6">
        <FormField
          id="domesticFlights"
          label="Domestic flights per year"
          hint="Count each one-way trip separately"
          error={domError}
        >
          <NumberInput
            id="domesticFlights"
            value={draft.domesticFlightsPerYear}
            onChange={(v) => onUpdate({ domesticFlightsPerYear: v })}
            error={domError}
            hint="Count each one-way trip separately"
            min={0}
            max={200}
            unit="flights/year"
          />
        </FormField>

        <FormField
          id="internationalFlights"
          label="International flights per year"
          hint="One-way trips (round trip = 2)"
          error={intlError}
        >
          <NumberInput
            id="internationalFlights"
            value={draft.internationalFlightsPerYear}
            onChange={(v) => onUpdate({ internationalFlightsPerYear: v })}
            error={intlError}
            hint="One-way trips (round trip = 2)"
            min={0}
            max={100}
            unit="flights/year"
          />
        </FormField>

        <FormField
          id="householdSize"
          label="Household size"
          hint="Number of people living in your home"
          error={hhError}
        >
          <NumberInput
            id="householdSize"
            value={draft.householdSize}
            onChange={(v) => onUpdate({ householdSize: Math.round(v) })}
            error={hhError}
            hint="Number of people living in your home"
            min={1}
            max={20}
            step={1}
            unit="people"
          />
        </FormField>
      </div>

      <StepNav onBack={onBack} onNext={() => onNext(validate)} />
    </div>
  );
}
