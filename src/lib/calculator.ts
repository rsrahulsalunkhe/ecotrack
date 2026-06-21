/**
 * EcoTrack — Carbon Calculation Engine
 *
 * PURE, side-effect-free functions for computing a user's annual carbon
 * footprint from their profile data + India-localized emission factors.
 *
 * Design constraints:
 *   - No React, no DOM, no globals, no console
 *   - No mutation of inputs (all functions return new values)
 *   - Zero / missing values handled safely (clamped to 0)
 *   - Every function is independently unit-testable
 */

import type { UserProfile, FootprintBreakdown } from '@/types';

import {
  TRANSPORT_KG_CO2E_PER_KM,
  GRID_ELECTRICITY_KG_CO2E_PER_KWH,
  COOKING_FUEL_KG_CO2E_PER_MONTH,
  LPG_CYLINDER_WEIGHT_KG,
  LPG_KG_CO2E_PER_KG,
  DIET_KG_CO2E_PER_YEAR,
  DOMESTIC_FLIGHT_KG_CO2E,
  INTERNATIONAL_FLIGHT_KG_CO2E,
  OTHER_LIFESTYLE_KG_CO2E_PER_YEAR,
  WEEKS_PER_YEAR,
  BENCHMARKS,
} from '@/data/emission-factors';

// ─────────────────────────────────────────────
// Internal helpers
// ─────────────────────────────────────────────

/** Clamp a number to be non-negative. Treats NaN / undefined as 0. */
function clamp0(value: number | undefined | null): number {
  if (value === undefined || value === null || Number.isNaN(value)) return 0;
  return Math.max(0, value);
}

/** Ensure household size is at least 1 to prevent division by zero. */
function safeHouseholdSize(size: number | undefined | null): number {
  const n = clamp0(size);
  return n < 1 ? 1 : n;
}

/** Months in a year (constant, but named for readability). */
const MONTHS_PER_YEAR = 12;

// ─────────────────────────────────────────────
// 1. Per-category annual calculations
// ─────────────────────────────────────────────

/**
 * Compute annual transport emissions from commute mode and weekly km.
 *
 * @param mode   - The user's primary transport mode
 * @param weeklyKm - Approximate weekly distance in km
 * @returns Annual transport CO₂e in kg
 */
export function calcTransportAnnual(
  mode: UserProfile['transportMode'],
  weeklyKm: number,
): number {
  const factor = TRANSPORT_KG_CO2E_PER_KM[mode];
  return clamp0(weeklyKm) * factor * WEEKS_PER_YEAR;
}

/**
 * Compute annual home-energy emissions (electricity + cooking fuel).
 *
 * Electricity and cooking fuel are **household-level** emissions.
 * The caller is responsible for dividing by household size if needed
 * (see `calculateFootprint` which handles per-capita logic).
 *
 * For LPG users, we use their reported cylinder count for precision.
 * For all other fuels, we use the average monthly factor.
 *
 * @param electricityKwhPerMonth - Monthly electricity consumption in kWh
 * @param cookingFuel            - Type of cooking fuel
 * @param lpgCylindersPerMonth   - LPG cylinders per month (only used when cookingFuel is 'lpg')
 * @returns Annual household home-energy CO₂e in kg
 */
export function calcHomeEnergyAnnual(
  electricityKwhPerMonth: number,
  cookingFuel: UserProfile['cookingFuel'],
  lpgCylindersPerMonth: number,
): number {
  // Electricity
  const electricityAnnual =
    clamp0(electricityKwhPerMonth) * GRID_ELECTRICITY_KG_CO2E_PER_KWH * MONTHS_PER_YEAR;

  // Cooking fuel
  let cookingAnnual: number;
  if (cookingFuel === 'lpg') {
    // Use precise cylinder-based calculation
    cookingAnnual =
      clamp0(lpgCylindersPerMonth) *
      LPG_CYLINDER_WEIGHT_KG *
      LPG_KG_CO2E_PER_KG *
      MONTHS_PER_YEAR;
  } else {
    cookingAnnual = COOKING_FUEL_KG_CO2E_PER_MONTH[cookingFuel] * MONTHS_PER_YEAR;
  }

  return electricityAnnual + cookingAnnual;
}

/**
 * Compute annual food/diet emissions.
 *
 * This is already a per-capita value (diet is individual, not shared).
 *
 * @param dietType - The user's dietary pattern
 * @returns Annual food CO₂e in kg per person
 */
export function calcFoodAnnual(dietType: UserProfile['dietType']): number {
  return DIET_KG_CO2E_PER_YEAR[dietType];
}

/**
 * Compute annual flight emissions.
 *
 * Flights are per-person (each ticket = one person's share).
 *
 * @param domesticFlights       - One-way domestic flights per year
 * @param internationalFlights  - One-way international flights per year
 * @returns Annual flight CO₂e in kg per person
 */
export function calcFlightsAnnual(
  domesticFlights: number,
  internationalFlights: number,
): number {
  return (
    clamp0(domesticFlights) * DOMESTIC_FLIGHT_KG_CO2E +
    clamp0(internationalFlights) * INTERNATIONAL_FLIGHT_KG_CO2E
  );
}

/**
 * Return the flat lifestyle-overhead estimate.
 *
 * This covers goods, services, waste, and infrastructure that aren't
 * captured by the explicit categories. It's a per-capita constant.
 *
 * @returns Annual "other" CO₂e in kg per person
 */
export function calcOtherAnnual(): number {
  return OTHER_LIFESTYLE_KG_CO2E_PER_YEAR;
}

// ─────────────────────────────────────────────
// 2. Main calculator
// ─────────────────────────────────────────────

/**
 * Calculate a full annual footprint breakdown from a user profile.
 *
 * Shared household emissions (electricity, cooking fuel) are divided
 * by `householdSize` to produce a per-capita figure. Individual
 * emissions (transport, food, flights, other) are attributed fully
 * to the user.
 *
 * @param profile - The user's onboarding profile (not mutated)
 * @returns A complete {@link FootprintBreakdown} with all values in kg CO₂e/year
 */
export function calculateFootprint(profile: UserProfile): FootprintBreakdown {
  const household = safeHouseholdSize(profile.householdSize);

  // ── Individual emissions ──────────────────
  const transportKgCo2e = calcTransportAnnual(profile.transportMode, profile.weeklyKm);

  const foodKgCo2e = calcFoodAnnual(profile.dietType);

  const flightsKgCo2e = calcFlightsAnnual(
    profile.domesticFlightsPerYear,
    profile.internationalFlightsPerYear,
  );

  const otherKgCo2e = calcOtherAnnual();

  // ── Household emissions (full household total) ──
  const homeEnergyHousehold = calcHomeEnergyAnnual(
    profile.electricityKwhPerMonth,
    profile.cookingFuel,
    profile.lpgCylindersPerMonth,
  );

  // Per-capita share of household emissions
  const homeEnergyKgCo2e = homeEnergyHousehold / household;

  // ── Totals ────────────────────────────────
  const totalKgCo2e =
    transportKgCo2e + homeEnergyKgCo2e + foodKgCo2e + flightsKgCo2e + otherKgCo2e;

  // perCapitaKgCo2e is the same as totalKgCo2e here because we've
  // already divided shared categories by household size above.
  const perCapitaKgCo2e = totalKgCo2e;

  return {
    transportKgCo2e,
    homeEnergyKgCo2e,
    foodKgCo2e,
    flightsKgCo2e,
    otherKgCo2e,
    totalKgCo2e,
    perCapitaKgCo2e,
  };
}

// ─────────────────────────────────────────────
// 3. Monthly / annual views
// ─────────────────────────────────────────────

/**
 * Convert an annual breakdown to monthly values.
 *
 * Returns a new object — the input is not mutated.
 *
 * @param annual - An annual footprint breakdown
 * @returns The same breakdown with all values divided by 12
 */
export function toMonthly(annual: FootprintBreakdown): FootprintBreakdown {
  return {
    transportKgCo2e: annual.transportKgCo2e / MONTHS_PER_YEAR,
    homeEnergyKgCo2e: annual.homeEnergyKgCo2e / MONTHS_PER_YEAR,
    foodKgCo2e: annual.foodKgCo2e / MONTHS_PER_YEAR,
    flightsKgCo2e: annual.flightsKgCo2e / MONTHS_PER_YEAR,
    otherKgCo2e: annual.otherKgCo2e / MONTHS_PER_YEAR,
    totalKgCo2e: annual.totalKgCo2e / MONTHS_PER_YEAR,
    perCapitaKgCo2e: annual.perCapitaKgCo2e / MONTHS_PER_YEAR,
  };
}

/**
 * Extract per-category values as an array of { category, kgCo2e } tuples.
 *
 * Useful for rendering charts or sorted lists. Returns a new array
 * sorted by emissions descending.
 *
 * @param breakdown - A footprint breakdown (annual or monthly)
 * @returns Sorted array of category–value pairs
 */
export function categoryBreakdown(
  breakdown: FootprintBreakdown,
): ReadonlyArray<{ category: string; label: string; kgCo2e: number }> {
  const entries = [
    { category: 'transport', label: '🚗 Transport', kgCo2e: breakdown.transportKgCo2e },
    {
      category: 'home-energy',
      label: '🏠 Home Energy',
      kgCo2e: breakdown.homeEnergyKgCo2e,
    },
    { category: 'food', label: '🍽️ Food', kgCo2e: breakdown.foodKgCo2e },
    { category: 'flights', label: '✈️ Flights', kgCo2e: breakdown.flightsKgCo2e },
    { category: 'other', label: '📦 Other', kgCo2e: breakdown.otherKgCo2e },
  ];

  return [...entries].sort((a, b) => b.kgCo2e - a.kgCo2e);
}

// ─────────────────────────────────────────────
// 4. Benchmark comparison
// ─────────────────────────────────────────────

/** A single benchmark comparison result. */
export interface BenchmarkComparison {
  /** Human-readable label for this benchmark */
  label: string;
  /** Benchmark value in kg CO₂e/year */
  benchmarkKgCo2e: number;
  /** User's value in kg CO₂e/year */
  userKgCo2e: number;
  /** Difference: user − benchmark (positive = user is higher) */
  differenceKg: number;
  /** Percentage the user is above (+) or below (−) the benchmark */
  differencePercent: number;
  /** Whether the user is at or below this benchmark */
  isBelow: boolean;
}

/**
 * Comparison benchmarks, sourced from the canonical {@link BENCHMARKS}
 * constants in `emission-factors.ts` so dashboard figures never drift
 * out of sync with the rest of the app.
 */
const COMPARISON_BENCHMARKS: ReadonlyArray<{ label: string; kgCo2e: number }> = [
  { label: 'India Average', kgCo2e: BENCHMARKS.indiaNationalAvg },
  { label: 'Paris-Aligned 2030 Target', kgCo2e: BENCHMARKS.parisTarget2030 },
  { label: 'Global Average', kgCo2e: BENCHMARKS.globalAvg },
];

/**
 * Compare a user's annual footprint against key benchmarks.
 *
 * Returns an array of comparisons (one per benchmark), each showing
 * the absolute and percentage difference.
 *
 * @param userAnnualKgCo2e - The user's total annual CO₂e in kg
 * @returns Array of benchmark comparisons, ordered from lowest to highest benchmark
 */
export function compareToBenchmarks(
  userAnnualKgCo2e: number,
): ReadonlyArray<BenchmarkComparison> {
  const userKg = clamp0(userAnnualKgCo2e);

  return COMPARISON_BENCHMARKS.map((benchmark) => {
    const differenceKg = userKg - benchmark.kgCo2e;
    const differencePercent =
      benchmark.kgCo2e === 0 ? 0 : (differenceKg / benchmark.kgCo2e) * 100;

    return {
      label: benchmark.label,
      benchmarkKgCo2e: benchmark.kgCo2e,
      userKgCo2e: userKg,
      differenceKg,
      differencePercent: Math.round(differencePercent * 10) / 10,
      isBelow: userKg <= benchmark.kgCo2e,
    };
  });
}

/**
 * Get a qualitative rating of the user's footprint.
 *
 * Uses the canonical {@link BENCHMARKS} (India average, Paris-aligned
 * 2030 target, global average) as thresholds for a human-readable verdict.
 *
 * @param userAnnualKgCo2e - The user's total annual CO₂e in kg
 * @returns A rating object with label, color hint, and description
 */
export function footprintRating(userAnnualKgCo2e: number): {
  readonly rating: 'low' | 'moderate' | 'high' | 'very-high';
  readonly label: string;
  readonly description: string;
} {
  const kg = clamp0(userAnnualKgCo2e);

  if (kg <= BENCHMARKS.indiaNationalAvg * 0.75) {
    return {
      rating: 'low',
      label: 'Low Impact 🌿',
      description: 'Your footprint is well below the India average. Keep it up!',
    };
  }

  if (kg <= BENCHMARKS.parisTarget2030) {
    return {
      rating: 'moderate',
      label: 'Moderate Impact 🌤️',
      description:
        "You're near the India average and within the Paris-aligned 2030 per-capita budget. Small changes can make a big difference.",
    };
  }

  if (kg <= BENCHMARKS.globalAvg) {
    return {
      rating: 'high',
      label: 'Above Average ⚠️',
      description:
        'Your footprint exceeds the sustainable target. Check the Coach tab for tips to reduce it.',
    };
  }

  return {
    rating: 'very-high',
    label: 'High Impact 🔴',
    description:
      'Your footprint exceeds the global average. Significant changes in transport or diet could help.',
  };
}
