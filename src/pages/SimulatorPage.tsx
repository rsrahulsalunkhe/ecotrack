import { useState } from 'react';
import { PageShell } from '@/components/PageShell';
import { Card } from '@/components/Card';
import { formatCo2, categoryLabel } from '@/lib/carbon';
import type { SimulatorScenario } from '@/types';

const SCENARIOS: SimulatorScenario[] = [
  {
    id: '1',
    title: 'Bike to work instead of driving',
    description:
      'Replace your daily 15 km car commute with cycling. Assumes 5 days/week.',
    baselineCo2Kg: 180,
    alternativeCo2Kg: 0,
    category: 'transport',
  },
  {
    id: '2',
    title: 'Go vegetarian for a month',
    description:
      'Switch all meals to plant-based for 30 days. Average omnivore diet comparison.',
    baselineCo2Kg: 120,
    alternativeCo2Kg: 45,
    category: 'food',
  },
  {
    id: '3',
    title: 'Switch to renewable energy',
    description:
      'Move your home electricity to a 100% renewable tariff.',
    baselineCo2Kg: 250,
    alternativeCo2Kg: 25,
    category: 'energy',
  },
  {
    id: '4',
    title: 'Capsule wardrobe challenge',
    description:
      'Buy no new clothing for 3 months. Repair and reuse what you have.',
    baselineCo2Kg: 60,
    alternativeCo2Kg: 5,
    category: 'shopping',
  },
];

export function SimulatorPage() {
  const [activeId, setActiveId] = useState<string | null>(null);

  return (
    <PageShell
      title="What-If Simulator"
      subtitle="Explore how lifestyle changes impact your footprint"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {SCENARIOS.map((scenario) => {
          const saved = scenario.baselineCo2Kg - scenario.alternativeCo2Kg;
          const pct = Math.round((saved / scenario.baselineCo2Kg) * 100);
          const isActive = activeId === scenario.id;

          return (
            <Card key={scenario.id} glow>
              <div className="mb-2 flex items-center gap-2">
                <span className="text-base">
                  {categoryLabel(scenario.category).split(' ')[0]}
                </span>
                <h3 className="text-base font-semibold text-white">
                  {scenario.title}
                </h3>
              </div>
              <p className="mb-4 text-sm text-slate-400">
                {scenario.description}
              </p>

              {/* Comparison bar */}
              <div className="mb-4 space-y-2">
                <div className="flex items-center gap-3">
                  <span className="w-20 shrink-0 text-xs text-slate-500">
                    Current
                  </span>
                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-rose-500 to-rose-400 transition-all duration-700"
                      style={{ width: '100%' }}
                    />
                  </div>
                  <span className="w-20 shrink-0 text-right text-xs font-medium text-slate-300">
                    {formatCo2(scenario.baselineCo2Kg)}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-20 shrink-0 text-xs text-slate-500">
                    Alternative
                  </span>
                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-700"
                      style={{
                        width: `${isActive ? (scenario.alternativeCo2Kg / scenario.baselineCo2Kg) * 100 : 100}%`,
                      }}
                    />
                  </div>
                  <span className="w-20 shrink-0 text-right text-xs font-medium text-emerald-400">
                    {isActive
                      ? formatCo2(scenario.alternativeCo2Kg)
                      : '—'}
                  </span>
                </div>
              </div>

              <button
                onClick={() =>
                  setActiveId(isActive ? null : scenario.id)
                }
                className={`w-full rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-300 ${
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/20'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {isActive
                  ? `🎉 Save ${formatCo2(saved)} (${pct}% reduction)`
                  : 'Simulate this change'}
              </button>
            </Card>
          );
        })}
      </div>
    </PageShell>
  );
}
