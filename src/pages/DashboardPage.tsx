import { PageShell } from '@/components/PageShell';
import { Card } from '@/components/Card';
import { useAppState } from '@/hooks/useAppState';
import { formatCo2 } from '@/lib/carbon';
import {
  categoryBreakdown,
  compareToBenchmarks,
  footprintRating,
  toMonthly,
} from '@/lib/calculator';

export function DashboardPage() {
  const { state } = useAppState();
  const { footprint } = state;

  const monthly = toMonthly(footprint);
  const categories = categoryBreakdown(footprint);
  const benchmarks = compareToBenchmarks(footprint.totalKgCo2e);
  const rating = footprintRating(footprint.totalKgCo2e);
  const topCategory = categories[0];
  const maxKg = topCategory?.kgCo2e ?? 1;

  const stats = [
    { label: 'Annual Footprint', value: formatCo2(footprint.totalKgCo2e) },
    { label: 'Monthly Average', value: formatCo2(monthly.totalKgCo2e) },
    {
      label: 'Top Category',
      value: topCategory ? topCategory.label : '—',
    },
    { label: 'Overall Rating', value: rating.label },
  ];

  return (
    <PageShell
      title="Dashboard"
      subtitle="Your carbon footprint at a glance"
    >
      {/* Stats grid */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} glow>
            <p className="text-sm font-medium text-slate-400">{stat.label}</p>
            <p className="mt-1 text-2xl font-bold text-white">{stat.value}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Category breakdown */}
        <Card>
          <h2 className="mb-1 text-lg font-semibold text-white">
            Footprint Breakdown
          </h2>
          <p className="mb-4 text-sm text-slate-400">{rating.description}</p>
          <div className="space-y-3" aria-hidden="true">
            {categories.map((cat) => {
              const pct = maxKg > 0 ? (cat.kgCo2e / maxKg) * 100 : 0;
              return (
                <div key={cat.category}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-slate-400">{cat.label}</span>
                    <span className="font-medium text-slate-300">
                      {formatCo2(cat.kgCo2e)}/yr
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
          <ul className="sr-only">
            {categories.map((cat) => (
              <li key={cat.category}>
                {cat.label}: {formatCo2(cat.kgCo2e)} per year
              </li>
            ))}
          </ul>
        </Card>

        {/* Benchmark comparison */}
        <Card>
          <h2 className="mb-4 text-lg font-semibold text-white">
            How You Compare
          </h2>
          <div className="space-y-3">
            {benchmarks.map((b) => (
              <div
                key={b.label}
                className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium text-white">{b.label}</p>
                  <p className="text-xs text-slate-500">
                    {formatCo2(b.benchmarkKgCo2e)}/yr benchmark
                  </p>
                </div>
                <span
                  className={`text-sm font-semibold ${
                    b.isBelow ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {b.isBelow ? '−' : '+'}
                  {Math.abs(b.differencePercent)}%
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </PageShell>
  );
}
