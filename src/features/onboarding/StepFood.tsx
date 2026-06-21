/**
 * Step 3: Food — dietary pattern selection.
 */

import type { UserProfile, DietType } from '@/types';
import type { FieldError } from '@/lib/validation';
import { RadioGroup, StepNav, type RadioOption } from './FormPrimitives';

const DIET_OPTIONS: RadioOption[] = [
  {
    value: 'veg',
    label: '🥬 Vegetarian',
    description: 'Lacto-vegetarian — no eggs, no meat',
  },
  {
    value: 'egg',
    label: '🥚 Eggitarian',
    description: 'Vegetarian + eggs',
  },
  {
    value: 'non-veg-low',
    label: '🍗 Non-Veg (Occasional)',
    description: 'Chicken/fish 1–2 times per week',
  },
  {
    value: 'non-veg-high',
    label: '🥩 Non-Veg (Regular)',
    description: 'Meat in most meals daily',
  },
];

interface StepFoodProps {
  draft: UserProfile;
  headingRef: (node: HTMLHeadingElement | null) => void;
  onUpdate: (partial: Partial<UserProfile>) => void;
  onNext: (validate: () => FieldError[]) => boolean;
  onBack: () => void;
}

export function StepFood({
  draft,
  headingRef,
  onUpdate,
  onNext,
  onBack,
}: StepFoodProps) {
  const validate = (): FieldError[] => [];

  return (
    <div>
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="mb-1 text-xl font-bold text-white outline-none sm:text-2xl"
      >
        🍽️ Food &amp; Diet
      </h2>
      <p className="mb-6 text-sm text-slate-400">
        Your dietary pattern significantly affects your carbon footprint.
      </p>

      <RadioGroup
        name="dietType"
        value={draft.dietType}
        onChange={(v) => onUpdate({ dietType: v as DietType })}
        options={DIET_OPTIONS}
        columns={1}
      />

      <StepNav onBack={onBack} onNext={() => onNext(validate)} />
    </div>
  );
}
