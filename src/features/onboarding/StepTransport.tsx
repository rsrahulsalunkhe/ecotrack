/**
 * Step 1: Transport — commute mode and weekly distance.
 */

import type { UserProfile, TransportMode } from '@/types';
import type { FieldError } from '@/lib/validation';
import { getFieldError, validateTransportStep } from '@/lib/validation';
import {
  FormField,
  NumberInput,
  RadioGroup,
  StepNav,
  type RadioOption,
} from './FormPrimitives';

const TRANSPORT_OPTIONS: RadioOption[] = [
  { value: 'two-wheeler', label: '🏍️ Two-Wheeler', description: 'Scooter or motorcycle' },
  {
    value: 'car-petrol',
    label: '🚗 Car (Petrol)',
    description: 'Petrol hatchback/sedan',
  },
  { value: 'car-diesel', label: '🚙 Car (Diesel)', description: 'Diesel sedan/SUV' },
  { value: 'car-cng', label: '⛽ Car (CNG)', description: 'CNG-fitted vehicle' },
  { value: 'car-electric', label: '🔌 Car (Electric)', description: 'Battery EV' },
  {
    value: 'auto-rickshaw',
    label: '🛺 Auto-Rickshaw',
    description: 'Shared or personal',
  },
  { value: 'bus', label: '🚌 Bus', description: 'Public bus' },
  { value: 'metro', label: '🚇 Metro', description: 'Metro rail' },
  { value: 'bicycle', label: '🚲 Bicycle', description: 'Zero emissions!' },
  { value: 'walk', label: '🚶 Walk', description: 'Zero emissions!' },
];

interface StepTransportProps {
  draft: UserProfile;
  errors: FieldError[];
  hasAttempted: boolean;
  headingRef: (node: HTMLHeadingElement | null) => void;
  onUpdate: (partial: Partial<UserProfile>) => void;
  onNext: (validate: () => FieldError[]) => boolean;
}

export function StepTransport({
  draft,
  errors,
  hasAttempted,
  headingRef,
  onUpdate,
  onNext,
}: StepTransportProps) {
  const validate = () => validateTransportStep(draft.weeklyKm);

  const weeklyKmError = hasAttempted
    ? getFieldError(errors, 'Weekly distance')
    : undefined;

  return (
    <div>
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="mb-1 text-xl font-bold text-white outline-none sm:text-2xl"
      >
        🚗 How do you get around?
      </h2>
      <p className="mb-6 text-sm text-slate-400">
        Select your primary mode of daily transport.
      </p>

      <div className="space-y-6">
        <div>
          <p className="mb-2 text-sm font-medium text-slate-300">Transport mode</p>
          <RadioGroup
            name="transportMode"
            value={draft.transportMode}
            onChange={(v) => onUpdate({ transportMode: v as TransportMode })}
            options={TRANSPORT_OPTIONS}
            columns={2}
          />
        </div>

        <FormField
          id="weeklyKm"
          label="Weekly distance"
          hint="Approximate total km per week (commute + errands)"
          error={weeklyKmError}
        >
          <NumberInput
            id="weeklyKm"
            value={draft.weeklyKm}
            onChange={(v) => onUpdate({ weeklyKm: v })}
            error={weeklyKmError}
            hint="Approximate total km per week (commute + errands)"
            min={0}
            max={5000}
            unit="km/week"
          />
        </FormField>
      </div>

      <StepNav isFirst onNext={() => onNext(validate)} />
    </div>
  );
}
