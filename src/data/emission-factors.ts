/**
 * EcoTrack — India-Localized Emission Factors
 *
 * All values are **approximate assumptions** intended for awareness and education,
 * NOT for regulatory reporting or carbon credit calculations.
 *
 * Units: kg CO₂e (carbon dioxide equivalent) unless otherwise noted.
 *
 * Key sources (abbreviated in inline comments):
 *   [CEA]   Central Electricity Authority, CO₂ Baseline Database v19 (2023)
 *   [MoEFCC] Ministry of Environment, Forest & Climate Change, India BUR-3
 *   [IPCC]  IPCC AR6 Chapter 6 — Transport; Chapter 7 — Energy
 *   [GHG-P] GHG Protocol Emission Factors, 2023 edition
 *   [IEA]   International Energy Agency, India Energy Outlook 2024
 *   [FAO]   FAO, Livestock's Long Shadow; Poore & Nemecek (2018)
 *   [DGCA]  Directorate General of Civil Aviation, India
 *   [PCRA]  Petroleum Conservation Research Association
 *
 * Last reviewed: 2024-12 (static snapshot — no runtime updates)
 */

import type {
  TransportMode,
  DietType,
  CookingFuel,
} from '@/types';

// ─────────────────────────────────────────────
// 1. ELECTRICITY
// ─────────────────────────────────────────────

/**
 * India weighted-average grid emission factor.
 *
 * The national grid is predominantly coal-heavy. The CEA publishes a
 * "combined margin" factor annually. We use the 2022–23 value.
 *
 * Source: [CEA] CO₂ Baseline Database v19.0 — Combined Margin: 0.708 tCO₂/MWh
 * Rounded to 0.71 for simplicity.
 *
 * @unit kg CO₂e per kWh consumed
 */
export const GRID_ELECTRICITY_KG_CO2E_PER_KWH = 0.71;

// ─────────────────────────────────────────────
// 2. TRANSPORT (per-km factors)
// ─────────────────────────────────────────────

/**
 * Per-kilometer emission factors for common Indian transport modes.
 *
 * Methodology:
 *   factor = (fuel consumption L/km) × (fuel emission factor kg CO₂/L)
 *   Fuel emission factors: Petrol ≈ 2.31, Diesel ≈ 2.68, CNG ≈ 2.09 kg CO₂/m³
 *
 * Assumptions noted per mode below. For shared modes (bus, metro, auto),
 * the factor is the per-passenger value at average occupancy.
 *
 * @unit kg CO₂e per passenger-km
 */
export const TRANSPORT_KG_CO2E_PER_KM: Record<TransportMode, number> = {
  /**
   * Two-wheeler (100–125 cc petrol scooter/motorcycle)
   * Avg fuel economy: ~45 km/L → 0.022 L/km × 2.31 ≈ 0.051
   * Source: [PCRA] average mileage data; [IPCC] petrol EF
   */
  'two-wheeler': 0.051,

  /**
   * Petrol car (mid-size hatchback, single occupant)
   * Avg fuel economy: ~15 km/L → 0.067 L/km × 2.31 ≈ 0.154
   * Source: [PCRA]; [GHG-P] India transport
   */
  'car-petrol': 0.154,

  /**
   * Diesel car (mid-size sedan, single occupant)
   * Avg fuel economy: ~18 km/L → 0.056 L/km × 2.68 ≈ 0.149
   * Source: [PCRA]; [IPCC] diesel EF
   */
  'car-diesel': 0.149,

  /**
   * CNG car (factory-fitted or retrofit)
   * Avg economy: ~22 km/kg CNG; CNG EF ≈ 2.09 kg CO₂/kg
   * 1/22 × 2.09 ≈ 0.095
   * Source: [IEA]; CNG composition approximation
   */
  'car-cng': 0.095,

  /**
   * Electric car — zero tailpipe; grid-charged
   * Avg consumption: ~0.15 kWh/km × grid factor 0.71 ≈ 0.107
   * Source: [CEA] grid factor; BEE star-rated EV data
   */
  'car-electric': 0.107,

  /**
   * Auto-rickshaw (3-wheeler, CNG/petrol, 2-passenger avg occupancy)
   * Vehicle factor ~0.12 kg/km, split across avg 2 passengers ≈ 0.060
   * Source: [MoEFCC] BUR-3 transport annex
   */
  'auto-rickshaw': 0.06,

  /**
   * Public bus (diesel, average occupancy ~40 passengers)
   * Vehicle factor ~0.8 kg/km ÷ 40 ≈ 0.020
   * Source: [GHG-P] public transport; UITP India data
   */
  'bus': 0.02,

  /**
   * Metro rail (electric, average occupancy ~150 per coach, 6 coaches)
   * Very low per-passenger-km due to high occupancy + electric traction.
   * Source: [IEA] urban rail benchmarks; Delhi Metro sustainability report
   */
  'metro': 0.011,

  /**
   * Bicycle — zero direct emissions.
   * Lifecycle manufacturing emissions exist but are excluded from this model.
   */
  'bicycle': 0,

  /**
   * Walking — zero emissions.
   */
  'walk': 0,
};

// ─────────────────────────────────────────────
// 3. COOKING FUEL
// ─────────────────────────────────────────────

/**
 * Standard domestic LPG cylinder in India.
 *
 * @unit kg (net weight of LPG in a "14.2 kg" cylinder)
 */
export const LPG_CYLINDER_WEIGHT_KG = 14.2;

/**
 * Emission factors for cooking fuels.
 *
 * LPG: 1 kg LPG ≈ 2.98 kg CO₂e (combustion only, no upstream)
 *   → One 14.2 kg cylinder ≈ 42.3 kg CO₂e
 *   Source: [IPCC] Table 2.3; [MoEFCC] India inventory
 *
 * PNG: Piped natural gas, mostly methane.
 *   Avg household consumption: ~30 SCM/month
 *   1 SCM ≈ 0.72 kg → 1.93 kg CO₂e per kg ≈ ~1.4 kg CO₂e/SCM
 *   Monthly ≈ 42 kg CO₂e (close to LPG, slightly lower per-meal)
 *   We store a per-month factor for an average household.
 *   Source: [IPCC]; Mahanagar Gas Ltd usage data
 *
 * Electric: Grid-dependent.
 *   Avg electric cooking ≈ 50 kWh/month × 0.71 = 35.5 kg CO₂e/month
 *   Source: BEE induction cooktop benchmarks
 *
 * Biomass: Highly variable. Traditional chulha burns ~3 kg wood/meal.
 *   CO₂ from biomass is biogenic (often considered carbon-neutral in
 *   national inventories) but has significant black carbon / PM2.5.
 *   We assign a small CO₂e factor for incomplete combustion.
 *   Source: [MoEFCC] BUR-3; WHO clean cooking data
 *
 * @unit kg CO₂e per month (for an average Indian household)
 */
export const COOKING_FUEL_KG_CO2E_PER_MONTH: Record<CookingFuel, number> = {
  /**
   * LPG — most urban Indian households use ~1 cylinder/month
   * 14.2 kg × 2.98 = 42.3 kg CO₂e
   * We use the user's actual cylinder count in calculations;
   * this constant serves as a reference / default.
   */
  lpg: 42.3,

  /**
   * PNG — ~30 SCM/month × 1.4 kg CO₂e/SCM ≈ 42 kg CO₂e
   */
  png: 42.0,

  /**
   * Electric induction — ~50 kWh/month × 0.71 ≈ 35.5
   */
  electric: 35.5,

  /**
   * Biomass (wood / dung) — assigned a nominal 25 kg CO₂e/month
   * for incomplete combustion products (CO, CH₄, N₂O, black carbon).
   * True climate-forcing impact is higher when including short-lived
   * climate pollutants, but we keep this conservative.
   */
  biomass: 25.0,
};

/**
 * CO₂e per kg of LPG burned (used when user specifies exact cylinder count).
 *
 * Source: [IPCC] AR6 Table 2.3 — LPG emission factor (combustion)
 * @unit kg CO₂e per kg LPG
 */
export const LPG_KG_CO2E_PER_KG = 2.98;

// ─────────────────────────────────────────────
// 4. DIET / FOOD
// ─────────────────────────────────────────────

/**
 * Annual food-related emissions by dietary pattern.
 *
 * These are *per-capita* estimates for an Indian dietary context.
 * Indian diets are generally lower-emission than Western diets due to
 * lower meat consumption, higher legume intake, and smaller portions.
 *
 * Methodology:
 *   - Baseline: lacto-vegetarian Indian diet ≈ 800 kg CO₂e/year
 *     (rice, wheat, dal, dairy, vegetables, cooking oil, spices)
 *   - Additional dairy from egg-vegetarian ≈ +100 (egg production)
 *   - Non-veg low (chicken/fish 1–2×/week) ≈ +300
 *   - Non-veg high (daily meat including mutton) ≈ +700
 *
 * Sources:
 *   [FAO] Poore & Nemecek, Science 360(6392), 2018
 *   Pathak et al., "Carbon footprint of Indian food basket", 2010
 *   Ritchie & Roser, OurWorldInData — Food GHG emissions
 *
 * @unit kg CO₂e per person per year
 */
export const DIET_KG_CO2E_PER_YEAR: Record<DietType, number> = {
  /** Lacto-vegetarian (most common Indian vegetarian) */
  'veg': 800,

  /** Ovo-lacto-vegetarian (eggs added) */
  'egg': 900,

  /** Non-veg 1–2 times/week (chicken, fish) */
  'non-veg-low': 1100,

  /** Non-veg daily or most meals (chicken, mutton, fish) */
  'non-veg-high': 1500,
};

// ─────────────────────────────────────────────
// 5. AIR TRAVEL
// ─────────────────────────────────────────────

/**
 * Average CO₂e per one-way domestic flight within India.
 *
 * Assumptions:
 *   - Average domestic route length: ~1,200 km (e.g. DEL–BOM)
 *   - Fuel burn: ~3.5 L jet fuel per passenger per 100 km (narrow-body)
 *   - Jet fuel EF: 3.16 kg CO₂/L (kerosene)
 *   - Radiative forcing multiplier: ×1.9 (contrails + NOx at altitude)
 *
 * Calculation:
 *   1200 km × 0.035 L/km × 3.16 × 1.9 ≈ 252 kg CO₂e
 *   Rounded to 250 kg.
 *
 * Source: [DGCA] On-Time Performance reports (avg route length);
 *         [IPCC] aviation EF; ICAO Carbon Emissions Calculator methodology
 *
 * @unit kg CO₂e per one-way domestic flight
 */
export const DOMESTIC_FLIGHT_KG_CO2E = 250;

/**
 * Average CO₂e per one-way international flight from India.
 *
 * Assumptions:
 *   - Average international route: ~5,000 km (e.g. DEL–DXB, BOM–SIN)
 *   - Wide-body aircraft, ~3.0 L/pax/100 km
 *   - Radiative forcing multiplier: ×1.9
 *
 * Calculation:
 *   5000 × 0.030 × 3.16 × 1.9 ≈ 902 → rounded to 900
 *
 * Source: [ICAO]; [IPCC] AR6
 *
 * @unit kg CO₂e per one-way international flight
 */
export const INTERNATIONAL_FLIGHT_KG_CO2E = 900;

// ─────────────────────────────────────────────
// 6. OTHER / LIFESTYLE OVERHEAD
// ─────────────────────────────────────────────

/**
 * Baseline "other" emissions per capita per year.
 *
 * This catch-all covers:
 *   - Consumer goods & services (clothing, electronics, maintenance)
 *   - Waste disposal & water treatment
 *   - Government & infrastructure share
 *
 * India's total per-capita emissions are ~2.0 t CO₂e/year (2022).
 * After accounting for the explicit categories above, we assign a
 * flat 400 kg CO₂e/year as the residual lifestyle overhead.
 *
 * Source: [IEA] India 2024; World Bank per-capita data
 *
 * @unit kg CO₂e per person per year
 */
export const OTHER_LIFESTYLE_KG_CO2E_PER_YEAR = 400;

// ─────────────────────────────────────────────
// 7. REFERENCE BENCHMARKS
// ─────────────────────────────────────────────

/**
 * Per-capita national and global benchmarks for context.
 *
 * Used on the dashboard to show the user how they compare.
 *
 * @unit kg CO₂e per person per year
 */
export const BENCHMARKS = {
  /** India national average (2022) — Source: [IEA] */
  indiaNationalAvg: 2000,

  /** Global average (2022) — Source: [IEA] World Energy Outlook */
  globalAvg: 4700,

  /** Paris-aligned 2030 target — Source: IPCC SR1.5 */
  parisTarget2030: 2500,

  /** EU average (2022) — Source: [IEA] */
  euAvg: 6200,

  /** US average (2022) — Source: [IEA] */
  usAvg: 14500,
} as const;

// ─────────────────────────────────────────────
// 8. DERIVED HELPERS
// ─────────────────────────────────────────────

/** Number of weeks in a year (used for weekly→annual conversions) */
export const WEEKS_PER_YEAR = 52;

/**
 * Compute annual LPG emissions from cylinder count.
 *
 * @param cylindersPerMonth - Number of 14.2 kg cylinders used per month
 * @returns Annual CO₂e in kg
 */
export function annualLpgEmissions(cylindersPerMonth: number): number {
  return cylindersPerMonth * LPG_CYLINDER_WEIGHT_KG * LPG_KG_CO2E_PER_KG * 12;
}
