/**
 * Pure utility functions for carbon footprint calculations.
 * No React dependencies — easily testable.
 */

/** Format kg of CO₂ to a human-readable string */
export function formatCo2(kg: number): string {
  if (kg >= 1000) {
    return `${(kg / 1000).toFixed(1)}t CO₂`;
  }
  return `${kg.toFixed(1)}kg CO₂`;
}

/** Get a color class based on impact level */
export function impactColor(
  level: 'low' | 'medium' | 'high',
): string {
  const colors: Record<string, string> = {
    low: 'text-emerald-400',
    medium: 'text-amber-400',
    high: 'text-rose-400',
  };
  return colors[level] ?? 'text-slate-400';
}

/** Category label mapping */
export function categoryLabel(
  category: string,
): string {
  const labels: Record<string, string> = {
    transport: '🚗 Transport',
    food: '🍽️ Food',
    energy: '⚡ Energy',
    shopping: '🛍️ Shopping',
    digital: '💻 Digital',
  };
  return labels[category] ?? category;
}

/** Generate a simple unique ID */
export function uid(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
