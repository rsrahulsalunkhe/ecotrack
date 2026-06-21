import { describe, it, expect } from 'vitest';
import { formatCo2, impactColor, categoryLabel, uid } from './carbon';

describe('formatCo2', () => {
  it('formats sub-tonne values in kg', () => {
    expect(formatCo2(42.5)).toBe('42.5kg CO₂');
  });

  it('formats tonne-scale values in t', () => {
    expect(formatCo2(2300)).toBe('2.3t CO₂');
  });

  it('formats exactly 1000kg as the tonne boundary', () => {
    expect(formatCo2(1000)).toBe('1.0t CO₂');
  });

  it('formats zero', () => {
    expect(formatCo2(0)).toBe('0.0kg CO₂');
  });
});

describe('impactColor', () => {
  it('maps each known level to a color class', () => {
    expect(impactColor('low')).toBe('text-emerald-400');
    expect(impactColor('medium')).toBe('text-amber-400');
    expect(impactColor('high')).toBe('text-rose-400');
  });
});

describe('categoryLabel', () => {
  it('returns the emoji-prefixed label for known categories', () => {
    expect(categoryLabel('transport')).toBe('🚗 Transport');
    expect(categoryLabel('food')).toBe('🍽️ Food');
  });

  it('falls back to the raw category for unknown values', () => {
    expect(categoryLabel('unknown-category')).toBe('unknown-category');
  });
});

describe('uid', () => {
  it('generates unique, non-empty ids', () => {
    const a = uid();
    const b = uid();
    expect(a).not.toBe(b);
    expect(a.length).toBeGreaterThan(0);
  });
});
