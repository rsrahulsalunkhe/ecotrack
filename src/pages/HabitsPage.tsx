import { useState } from 'react';
import { PageShell } from '@/components/PageShell';
import { Card } from '@/components/Card';
import { categoryLabel, formatCo2 } from '@/lib/carbon';
import type { Habit } from '@/types';

const INITIAL_HABITS: Habit[] = [
  {
    id: '1',
    title: 'Walk or bike for short trips',
    description: 'Choose active transport for trips under 3 km.',
    category: 'transport',
    co2SavedKgPerDay: 2.5,
    isActive: false,
    streak: 0,
  },
  {
    id: '2',
    title: 'Eat one plant-based meal',
    description: 'Replace at least one meal with fully plant-based food.',
    category: 'food',
    co2SavedKgPerDay: 1.8,
    isActive: false,
    streak: 0,
  },
  {
    id: '3',
    title: 'Turn off lights when leaving',
    description: 'Switch off all unnecessary lights and appliances.',
    category: 'energy',
    co2SavedKgPerDay: 0.5,
    isActive: false,
    streak: 0,
  },
  {
    id: '4',
    title: 'No-buy day',
    description: 'Avoid purchasing any non-essential items today.',
    category: 'shopping',
    co2SavedKgPerDay: 3.0,
    isActive: false,
    streak: 0,
  },
  {
    id: '5',
    title: 'Limit streaming to 2 hours',
    description: 'Cap video streaming to reduce digital energy use.',
    category: 'digital',
    co2SavedKgPerDay: 0.2,
    isActive: false,
    streak: 0,
  },
];

export function HabitsPage() {
  const [habits, setHabits] = useState<Habit[]>(INITIAL_HABITS);

  const toggleHabit = (id: string) => {
    setHabits((prev) =>
      prev.map((h) =>
        h.id === id
          ? {
              ...h,
              isActive: !h.isActive,
              streak: h.isActive ? 0 : h.streak + 1,
            }
          : h,
      ),
    );
  };

  const activeCount = habits.filter((h) => h.isActive).length;
  const totalSaved = habits
    .filter((h) => h.isActive)
    .reduce((sum, h) => sum + h.co2SavedKgPerDay, 0);

  return (
    <PageShell
      title="Habit Tracker"
      subtitle="Build sustainable daily habits"
    >
      {/* Summary bar */}
      <div className="mb-6 flex flex-wrap items-center gap-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 px-6 py-4">
        <div className="flex items-center gap-2">
          <span className="text-2xl">✅</span>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Active Habits
            </p>
            <p className="text-xl font-bold text-emerald-400">
              {activeCount} / {habits.length}
            </p>
          </div>
        </div>
        <div className="h-10 w-px bg-white/10" />
        <div className="flex items-center gap-2">
          <span className="text-2xl">🌱</span>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Est. Daily Savings
            </p>
            <p className="text-xl font-bold text-emerald-400">
              {formatCo2(totalSaved)}
            </p>
          </div>
        </div>
      </div>

      {/* Habit cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {habits.map((habit) => (
          <Card key={habit.id} glow={habit.isActive}>
            <div className="mb-2 flex items-start justify-between">
              <div className="flex items-center gap-2">
                <span className="text-base">
                  {categoryLabel(habit.category).split(' ')[0]}
                </span>
                <h3 className="text-base font-semibold text-white">
                  {habit.title}
                </h3>
              </div>
              {habit.isActive && habit.streak > 0 && (
                <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-semibold text-amber-400">
                  🔥 {habit.streak}
                </span>
              )}
            </div>
            <p className="mb-3 text-sm text-slate-400">{habit.description}</p>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-emerald-400/80">
                Saves {formatCo2(habit.co2SavedKgPerDay)}/day
              </span>
              <button
                onClick={() => toggleHabit(habit.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-300 ${
                  habit.isActive
                    ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'
                    : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
                }`}
              >
                {habit.isActive ? '✓ Active' : 'Start'}
              </button>
            </div>
          </Card>
        ))}
      </div>
    </PageShell>
  );
}
