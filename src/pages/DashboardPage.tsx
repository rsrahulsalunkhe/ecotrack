import { PageShell } from '@/components/PageShell';
import { Card } from '@/components/Card';
import { formatCo2, categoryLabel } from '@/lib/carbon';

const MOCK_STATS = [
  { label: 'This Week', value: formatCo2(42.5), change: '-12%', positive: true },
  { label: 'Monthly Avg', value: formatCo2(185), change: '+3%', positive: false },
  { label: 'Top Category', value: '🚗 Transport', change: '48%', positive: false },
  { label: 'Streak', value: '7 days', change: 'Best!', positive: true },
];

const RECENT_ACTIVITIES = [
  { category: 'transport', label: 'Drove to work', co2: 4.2 },
  { category: 'food', label: 'Vegetarian lunch', co2: 0.8 },
  { category: 'energy', label: 'Home heating (8h)', co2: 6.1 },
  { category: 'digital', label: 'Video streaming (3h)', co2: 0.3 },
  { category: 'shopping', label: 'New jacket', co2: 12.0 },
];

export function DashboardPage() {
  return (
    <PageShell
      title="Dashboard"
      subtitle="Your carbon footprint at a glance"
    >
      {/* Stats grid */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {MOCK_STATS.map((stat) => (
          <Card key={stat.label} glow>
            <p className="text-sm font-medium text-slate-400">{stat.label}</p>
            <p className="mt-1 text-2xl font-bold text-white">{stat.value}</p>
            <p
              className={`mt-1 text-sm font-medium ${
                stat.positive ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {stat.change}
            </p>
          </Card>
        ))}
      </div>

      {/* Recent activity */}
      <Card>
        <h2 className="mb-4 text-lg font-semibold text-white">
          Recent Activity
        </h2>
        <div className="space-y-3">
          {RECENT_ACTIVITIES.map((activity, i) => (
            <div
              key={i}
              className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3 transition-colors hover:bg-white/[0.08]"
            >
              <div className="flex items-center gap-3">
                <span className="text-base">
                  {categoryLabel(activity.category).split(' ')[0]}
                </span>
                <div>
                  <p className="text-sm font-medium text-white">
                    {activity.label}
                  </p>
                  <p className="text-xs text-slate-500">
                    {categoryLabel(activity.category)}
                  </p>
                </div>
              </div>
              <span className="text-sm font-semibold text-slate-300">
                {formatCo2(activity.co2)}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </PageShell>
  );
}
