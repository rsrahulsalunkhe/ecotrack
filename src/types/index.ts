/**
 * EcoTrack — Shared Type Definitions
 *
 * All domain types live here. Import with:
 *   import type { UserProfile, FootprintBreakdown } from '@/types';
 */

// ─────────────────────────────────────────────
// User Profile (onboarding inputs)
// ─────────────────────────────────────────────

/** Primary mode of daily commute / transport */
export type TransportMode =
  | 'two-wheeler'
  | 'car-petrol'
  | 'car-diesel'
  | 'car-cng'
  | 'car-electric'
  | 'auto-rickshaw'
  | 'bus'
  | 'metro'
  | 'bicycle'
  | 'walk';

/** Dietary pattern — affects food-related emissions */
export type DietType =
  | 'veg'           // lacto-vegetarian (Indian context)
  | 'egg'           // ovo-lacto-vegetarian
  | 'non-veg-low'   // non-veg 1–2 times/week
  | 'non-veg-high'; // non-veg daily / most meals

/** Cooking fuel type used at home */
export type CookingFuel =
  | 'lpg'
  | 'png'        // piped natural gas
  | 'electric'
  | 'biomass';   // wood / cow dung — rural India

/**
 * User profile collected during onboarding.
 * All values are self-reported estimates; we never request exact billing data.
 */
export interface UserProfile {
  /** Display name (optional, purely cosmetic) */
  name: string;

  // ── Transport ──────────────────────────────
  /** Primary daily commute mode */
  transportMode: TransportMode;
  /** Approximate weekly distance in km (commute + errands) */
  weeklyKm: number;

  // ── Home Energy ────────────────────────────
  /** Monthly household electricity consumption in kWh */
  electricityKwhPerMonth: number;
  /** Cooking fuel type */
  cookingFuel: CookingFuel;
  /** Number of LPG cylinders used per month (14.2 kg each). 0 if not using LPG. */
  lpgCylindersPerMonth: number;

  // ── Food / Diet ────────────────────────────
  /** Self-reported dietary pattern */
  dietType: DietType;

  // ── Air Travel ─────────────────────────────
  /** Estimated number of one-way domestic flights per year */
  domesticFlightsPerYear: number;
  /** Estimated number of one-way international flights per year */
  internationalFlightsPerYear: number;

  // ── Household ──────────────────────────────
  /** Number of people in the household (used to compute per-capita share) */
  householdSize: number;
}

// ─────────────────────────────────────────────
// Footprint Breakdown (calculator output)
// ─────────────────────────────────────────────

/**
 * Annual carbon footprint broken down by category.
 * All values are in **kg CO₂e / year**.
 */
export interface FootprintBreakdown {
  /** Transport emissions (commute + local travel) */
  transportKgCo2e: number;
  /** Home energy emissions (electricity + cooking fuel) */
  homeEnergyKgCo2e: number;
  /** Food / diet emissions */
  foodKgCo2e: number;
  /** Air travel emissions */
  flightsKgCo2e: number;
  /** Miscellaneous / other (estimated lifestyle overhead) */
  otherKgCo2e: number;
  /** Sum of all categories */
  totalKgCo2e: number;
  /** Per-capita share (total ÷ householdSize for shared categories) */
  perCapitaKgCo2e: number;
}

// ─────────────────────────────────────────────
// Recommendations
// ─────────────────────────────────────────────

/** Which footprint category a recommendation targets */
export type RecommendationCategory =
  | 'transport'
  | 'home-energy'
  | 'food'
  | 'flights'
  | 'other';

/** How much effort / lifestyle change is required */
export type EffortLevel = 'easy' | 'moderate' | 'significant';

/**
 * A single actionable recommendation shown on the Coach page.
 * Generated client-side based on the user's profile & footprint.
 */
export interface Recommendation {
  id: string;
  /** Short headline, e.g. "Switch to metro for your commute" */
  title: string;
  /** Longer explanation with reasoning and tips */
  body: string;
  /** Category this recommendation addresses */
  category: RecommendationCategory;
  /** Estimated annual CO₂e savings in kg if adopted */
  estimatedSavingsKgCo2e: number;
  /** Subjective effort indicator */
  effort: EffortLevel;
  /** Whether this is relevant given the user's current profile */
  isApplicable: boolean;
}

// ─────────────────────────────────────────────
// Existing types (used by pages already built)
// ─────────────────────────────────────────────

/** A single carbon-emitting activity entry */
export interface ActivityEntry {
  id: string;
  category: ActivityCategory;
  label: string;
  co2Kg: number;
  date: string; // ISO date string
}

/** Supported activity categories */
export type ActivityCategory =
  | 'transport'
  | 'food'
  | 'energy'
  | 'shopping'
  | 'digital';

/** Summary stats for the dashboard */
export interface FootprintSummary {
  totalCo2Kg: number;
  weeklyAvgKg: number;
  topCategory: ActivityCategory | null;
  trend: 'improving' | 'worsening' | 'stable';
}

/** A habit the user can track */
export interface Habit {
  id: string;
  title: string;
  description: string;
  category: ActivityCategory;
  co2SavedKgPerDay: number;
  isActive: boolean;
  streak: number;
}

/** Coach tip / recommendation */
export interface CoachTip {
  id: string;
  title: string;
  body: string;
  category: ActivityCategory;
  impactLevel: 'low' | 'medium' | 'high';
}

/** Simulator scenario */
export interface SimulatorScenario {
  id: string;
  title: string;
  description: string;
  baselineCo2Kg: number;
  alternativeCo2Kg: number;
  category: ActivityCategory;
}
