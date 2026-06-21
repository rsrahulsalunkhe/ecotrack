import { describe, it, expect } from 'vitest';
import {
  calculateFootprint,
  categoryBreakdown,
  toMonthly,
  compareToBenchmarks,
  footprintRating,
} from './calculator';
import { BENCHMARKS } from '@/data/emission-factors';
import type { UserProfile } from '@/types';
import { DEFAULT_PROFILE } from '@/features/state/appStateCore';

describe('Carbon Calculator Engine', () => {
  it('should calculate base footprint for DEFAULT_PROFILE accurately', () => {
    const footprint = calculateFootprint(DEFAULT_PROFILE);

    // Test base structure
    expect(footprint).toBeDefined();
    expect(footprint.totalKgCo2e).toBeGreaterThan(0);

    // Check if the keys exist
    expect(footprint.transportKgCo2e).toBeDefined();
    expect(footprint.homeEnergyKgCo2e).toBeDefined();
    expect(footprint.foodKgCo2e).toBeDefined();
    expect(footprint.flightsKgCo2e).toBeDefined();
    expect(footprint.otherKgCo2e).toBeDefined();
  });

  it('should correctly calculate a high transport footprint profile', () => {
    const highTransportProfile: UserProfile = {
      ...DEFAULT_PROFILE,
      transportMode: 'car-petrol',
      weeklyKm: 500, // Very high
    };

    const footprint = calculateFootprint(highTransportProfile);
    expect(footprint.transportKgCo2e).toBeGreaterThan(1000); // Should be very large over a year
  });

  it('should calculate breakdown and sum correctly', () => {
    const footprint = calculateFootprint(DEFAULT_PROFILE);
    const breakdown = categoryBreakdown(footprint);

    expect(breakdown.length).toBe(5);

    const sum = breakdown.reduce((acc, cat) => acc + cat.kgCo2e, 0);
    // Allowing for tiny floating point variations
    expect(Math.abs(sum - footprint.totalKgCo2e)).toBeLessThan(0.1);

    // Check descending order
    for (let i = 0; i < breakdown.length - 1; i++) {
      const current = breakdown[i];
      const next = breakdown[i + 1];
      expect(current).toBeDefined();
      expect(next).toBeDefined();
      expect(current!.kgCo2e).toBeGreaterThanOrEqual(next!.kgCo2e);
    }
  });

  it('should handle zero emissions scenarios correctly', () => {
    const zeroProfile: UserProfile = {
      ...DEFAULT_PROFILE,
      transportMode: 'bicycle',
      weeklyKm: 0,
      domesticFlightsPerYear: 0,
      internationalFlightsPerYear: 0,
      electricityKwhPerMonth: 0,
      lpgCylindersPerMonth: 0,
    };

    const footprint = calculateFootprint(zeroProfile);

    // Bicycle and walk have zero factors, zero km = zero emissions
    expect(footprint.transportKgCo2e).toBe(0);
    expect(footprint.flightsKgCo2e).toBe(0);
    expect(footprint.homeEnergyKgCo2e).toBe(0);
  });

  it('divides household-level emissions by household size for per-capita figures', () => {
    const soloProfile: UserProfile = { ...DEFAULT_PROFILE, householdSize: 1 };
    const sharedProfile: UserProfile = { ...DEFAULT_PROFILE, householdSize: 4 };

    const solo = calculateFootprint(soloProfile);
    const shared = calculateFootprint(sharedProfile);

    expect(solo.homeEnergyKgCo2e).toBeCloseTo(shared.homeEnergyKgCo2e * 4, 5);
  });

  it('treats a household size of 0 the same as 1 (no division by zero)', () => {
    const zeroHousehold: UserProfile = { ...DEFAULT_PROFILE, householdSize: 0 };
    const oneHousehold: UserProfile = { ...DEFAULT_PROFILE, householdSize: 1 };

    expect(calculateFootprint(zeroHousehold).homeEnergyKgCo2e).toBe(
      calculateFootprint(oneHousehold).homeEnergyKgCo2e,
    );
  });
});

describe('toMonthly', () => {
  it('divides every field of an annual breakdown by 12', () => {
    const annual = calculateFootprint(DEFAULT_PROFILE);
    const monthly = toMonthly(annual);

    expect(monthly.totalKgCo2e).toBeCloseTo(annual.totalKgCo2e / 12, 5);
    expect(monthly.transportKgCo2e).toBeCloseTo(annual.transportKgCo2e / 12, 5);
    expect(monthly.foodKgCo2e).toBeCloseTo(annual.foodKgCo2e / 12, 5);
  });
});

describe('compareToBenchmarks', () => {
  it('uses the canonical BENCHMARKS values so figures never drift apart', () => {
    const comparisons = compareToBenchmarks(2000);
    const benchmarkValues = comparisons.map((c) => c.benchmarkKgCo2e);

    expect(benchmarkValues).toContain(BENCHMARKS.indiaNationalAvg);
    expect(benchmarkValues).toContain(BENCHMARKS.parisTarget2030);
    expect(benchmarkValues).toContain(BENCHMARKS.globalAvg);
  });

  it('flags the user as below benchmarks they are under', () => {
    const [india] = compareToBenchmarks(BENCHMARKS.indiaNationalAvg - 1);
    expect(india?.isBelow).toBe(true);
  });

  it('flags the user as above benchmarks they exceed', () => {
    const [india] = compareToBenchmarks(BENCHMARKS.indiaNationalAvg + 1000);
    expect(india?.isBelow).toBe(false);
  });

  it('clamps negative input to zero', () => {
    const comparisons = compareToBenchmarks(-500);
    expect(comparisons.every((c) => c.userKgCo2e === 0)).toBe(true);
  });
});

describe('footprintRating', () => {
  it('rates a very low footprint as low impact', () => {
    expect(footprintRating(0).rating).toBe('low');
  });

  it('rates a footprint near the India average as moderate', () => {
    expect(footprintRating(BENCHMARKS.indiaNationalAvg).rating).toBe('moderate');
  });

  it('rates a footprint between the Paris target and global average as high', () => {
    expect(footprintRating(BENCHMARKS.parisTarget2030 + 100).rating).toBe('high');
  });

  it('rates a footprint above the global average as very-high', () => {
    expect(footprintRating(BENCHMARKS.globalAvg + 1).rating).toBe('very-high');
  });
});
