import { PageShell } from '@/components/PageShell';
import { Card } from '@/components/Card';
import { impactColor } from '@/lib/carbon';
import type { CoachTip } from '@/types';

const TIPS: CoachTip[] = [
  {
    id: '1',
    title: 'Switch to public transit once a week',
    body: 'Replacing one car commute with bus or train can save 4–8 kg CO₂ per trip. Start with one day a week and build from there.',
    category: 'transport',
    impactLevel: 'high',
  },
  {
    id: '2',
    title: 'Try Meatless Mondays',
    body: 'A single plant-based meal can save up to 2.5 kg CO₂ compared to a beef-based one. Small diet shifts add up fast.',
    category: 'food',
    impactLevel: 'medium',
  },
  {
    id: '3',
    title: 'Reduce standby power',
    body: 'Unplug chargers and use smart power strips. Standby electronics can account for 5–10% of your home energy use.',
    category: 'energy',
    impactLevel: 'low',
  },
  {
    id: '4',
    title: 'Buy second-hand when possible',
    body: 'Manufacturing new products has a heavy carbon cost. Second-hand clothing alone can save 3–5 kg CO₂ per item.',
    category: 'shopping',
    impactLevel: 'medium',
  },
  {
    id: '5',
    title: 'Optimize video streaming quality',
    body: 'Streaming in SD instead of 4K uses up to 7× less energy. Most content looks great in HD on phone screens.',
    category: 'digital',
    impactLevel: 'low',
  },
];

function ImpactBadge({ level }: { level: CoachTip['impactLevel'] }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider ${impactColor(level)} ${
        level === 'high'
          ? 'border-rose-500/30 bg-rose-500/10'
          : level === 'medium'
            ? 'border-amber-500/30 bg-amber-500/10'
            : 'border-emerald-500/30 bg-emerald-500/10'
      }`}
    >
      {level} impact
    </span>
  );
}

export function CoachPage() {
  return (
    <PageShell
      title="Eco Coach"
      subtitle="Personalized tips to lower your footprint"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TIPS.map((tip) => (
          <Card key={tip.id} glow>
            <div className="mb-3 flex items-start justify-between gap-2">
              <h3 className="text-base font-semibold text-white">
                {tip.title}
              </h3>
              <ImpactBadge level={tip.impactLevel} />
            </div>
            <p className="text-sm leading-relaxed text-slate-400">
              {tip.body}
            </p>
          </Card>
        ))}
      </div>
    </PageShell>
  );
}
