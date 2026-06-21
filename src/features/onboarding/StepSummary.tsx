/**
 * Step 5: Summary — review all inputs and see the computed footprint.
 */

import type { UserProfile } from '@/types';
import { calculateFootprint, categoryBreakdown } from '@/lib/calculator';
import { formatCo2, categoryLabel } from '@/lib/carbon';
import { StepNav } from './FormPrimitives';

/** Friendly display labels for transport modes */
const TRANSPORT_LABELS: Record<string, string> = {
  'two-wheeler': '🏍️ Two-Wheeler',
  'car-petrol': '🚗 Petrol Car',
  'car-diesel': '🚙 Diesel Car',
  'car-cng': '⛽ CNG Car',
  'car-electric': '🔌 Electric Car',
  'auto-rickshaw': '🛺 Auto-Rickshaw',
  'bus': '🚌 Bus',
  'metro': '🚇 Metro',
  'bicycle': '🚲 Bicycle',
  'walk': '🚶 Walking',
};

const DIET_LABELS: Record<string, string> = {
  'veg': '🥬 Vegetarian',
  'egg': '🥚 Eggitarian',
  'non-veg-low': '🍗 Non-Veg (Occasional)',
  'non-veg-high': '🥩 Non-Veg (Regular)',
};

const FUEL_LABELS: Record<string, string> = {
  'lpg': '🔥 LPG',
  'png': '🔵 Piped Gas',
  'electric': '⚡ Electric',
  'biomass': '🪵 Biomass',
};

interface SummaryRowProps {
  label: string;
  value: string;
}

function SummaryRow({ label, value }: SummaryRowProps) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm text-slate-400">{label}</span>
      <span className="text-sm font-medium text-white">{value}</span>
    </div>
  );
}

interface StepSummaryProps {
  draft: UserProfile;
  headingRef: (node: HTMLHeadingElement | null) => void;
  onBack: () => void;
  onFinish: () => void;
}

export function StepSummary({
  draft,
  headingRef,
  onBack,
  onFinish,
}: StepSummaryProps) {
  const footprint = calculateFootprint(draft);
  const categories = categoryBreakdown(footprint);
  const maxKg = categories[0]?.kgCo2e ?? 1;

  return (
    <div>
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="mb-1 text-xl font-bold text-white outline-none sm:text-2xl"
      >
        📋 Review &amp; Confirm
      </h2>
      <p className="mb-6 text-sm text-slate-400">
        Here&#39;s what you told us — and your estimated annual footprint.
      </p>

      {/* Profile summary */}
      <div className="mb-6 rounded-2xl border border-white/10 bg-white/5 p-4">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Your Inputs
        </h3>
        <div className="divide-y divide-white/5">
          <SummaryRow
            label="Transport"
            value={`${TRANSPORT_LABELS[draft.transportMode] ?? draft.transportMode} · ${draft.weeklyKm} km/week`}
          />
          <SummaryRow
            label="Electricity"
            value={`${draft.electricityKwhPerMonth} kWh/month`}
          />
          <SummaryRow
            label="Cooking fuel"
            value={
              draft.cookingFuel === 'lpg'
                ? `${FUEL_LABELS['lpg']} · ${draft.lpgCylindersPerMonth} cyl/month`
                : FUEL_LABELS[draft.cookingFuel] ?? draft.cookingFuel
            }
          />
          <SummaryRow
            label="Diet"
            value={DIET_LABELS[draft.dietType] ?? draft.dietType}
          />
          <SummaryRow
            label="Flights"
            value={`${draft.domesticFlightsPerYear} domestic · ${draft.internationalFlightsPerYear} international`}
          />
          <SummaryRow
            label="Household"
            value={`${draft.householdSize} ${draft.householdSize === 1 ? 'person' : 'people'}`}
          />
        </div>
      </div>

      {/* Footprint preview */}
      <div className="mb-2 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4">
        <h3 className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Estimated Annual Footprint
        </h3>
        <p className="mb-4 text-3xl font-extrabold text-emerald-400">
          {formatCo2(footprint.totalKgCo2e)}
          <span className="ml-1 text-base font-medium text-slate-400">
            / year
          </span>
        </p>

        {/* Category bars */}
        <div className="space-y-2.5">
          {categories.map((cat) => {
            const pct = maxKg > 0 ? (cat.kgCo2e / maxKg) * 100 : 0;
            return (
              <div key={cat.category}>
                <div className="mb-0.5 flex items-center justify-between text-xs">
                  <span className="text-slate-400">
                    {categoryLabel(cat.category) !== cat.category
                      ? categoryLabel(cat.category)
                      : cat.label}
                  </span>
                  <span className="font-medium text-slate-300">
                    {formatCo2(cat.kgCo2e)}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-700"
                    style={{ width: `${Math.max(pct, 2)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <StepNav isLast onBack={onBack} onNext={onFinish} />
    </div>
  );
}
