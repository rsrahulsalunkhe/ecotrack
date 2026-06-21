/**
 * Step 2: Home Energy — electricity usage and cooking fuel.
 */

import type { UserProfile, CookingFuel } from '@/types';
import type { FieldError } from '@/lib/validation';
import { getFieldError, validateHomeEnergyStep } from '@/lib/validation';
import {
  FormField,
  NumberInput,
  RadioGroup,
  StepNav,
  type RadioOption,
} from './FormPrimitives';

const COOKING_FUEL_OPTIONS: RadioOption[] = [
  { value: 'lpg', label: '🔥 LPG Cylinder', description: '14.2 kg domestic cylinder' },
  { value: 'png', label: '🔵 Piped Gas (PNG)', description: 'Piped natural gas' },
  { value: 'electric', label: '⚡ Electric / Induction', description: 'Induction cooktop' },
  { value: 'biomass', label: '🪵 Biomass', description: 'Wood, cow dung, etc.' },
];

interface StepHomeEnergyProps {
  draft: UserProfile;
  errors: FieldError[];
  hasAttempted: boolean;
  headingRef: (node: HTMLHeadingElement | null) => void;
  onUpdate: (partial: Partial<UserProfile>) => void;
  onNext: (validate: () => FieldError[]) => boolean;
  onBack: () => void;
}

export function StepHomeEnergy({
  draft,
  errors,
  hasAttempted,
  headingRef,
  onUpdate,
  onNext,
  onBack,
}: StepHomeEnergyProps) {
  const validate = () =>
    validateHomeEnergyStep(
      draft.electricityKwhPerMonth,
      draft.lpgCylindersPerMonth,
      draft.cookingFuel,
    );

  const elecError = hasAttempted
    ? getFieldError(errors, 'Electricity usage')
    : undefined;
  const lpgError = hasAttempted
    ? getFieldError(errors, 'LPG cylinders')
    : undefined;

  return (
    <div>
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="mb-1 text-xl font-bold text-white outline-none sm:text-2xl"
      >
        🏠 Home Energy
      </h2>
      <p className="mb-6 text-sm text-slate-400">
        Your household electricity and cooking fuel usage.
      </p>

      <div className="space-y-6">
        <FormField
          id="electricityKwh"
          label="Monthly electricity consumption"
          hint="Check your electricity bill — look for 'units consumed'"
          error={elecError}
        >
          <NumberInput
            id="electricityKwh"
            value={draft.electricityKwhPerMonth}
            onChange={(v) => onUpdate({ electricityKwhPerMonth: v })}
            error={elecError}
            hint="Check your electricity bill — look for 'units consumed'"
            min={0}
            max={10000}
            unit="kWh/month"
          />
        </FormField>

        <div>
          <p className="mb-2 text-sm font-medium text-slate-300">
            Cooking fuel
          </p>
          <RadioGroup
            name="cookingFuel"
            value={draft.cookingFuel}
            onChange={(v) => onUpdate({ cookingFuel: v as CookingFuel })}
            options={COOKING_FUEL_OPTIONS}
            columns={2}
          />
        </div>

        {draft.cookingFuel === 'lpg' && (
          <FormField
            id="lpgCylinders"
            label="LPG cylinders per month"
            hint="Most households use 1 cylinder/month"
            error={lpgError}
          >
            <NumberInput
              id="lpgCylinders"
              value={draft.lpgCylindersPerMonth}
              onChange={(v) => onUpdate({ lpgCylindersPerMonth: v })}
              error={lpgError}
              hint="Most households use 1 cylinder/month"
              min={0}
              max={10}
              step={0.5}
              unit="cylinders"
            />
          </FormField>
        )}
      </div>

      <StepNav onBack={onBack} onNext={() => onNext(validate)} />
    </div>
  );
}
