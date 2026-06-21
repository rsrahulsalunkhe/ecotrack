import { describe, it, expect } from 'vitest';
import { calculateFootprint, categoryBreakdown } from './calculator';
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
});
