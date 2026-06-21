/**
 * EcoTrack — Validation Helpers
 *
 * Pure validation functions for onboarding form fields.
 * No React, no DOM — easily testable.
 */

export interface FieldError {
  field: string;
  message: string;
}

/** Check that a number is finite, non-negative, and within a max. */
export function validateNonNegativeNumber(
  value: number,
  fieldName: string,
  max: number = 100_000,
): FieldError | null {
  if (!Number.isFinite(value) || value < 0) {
    return { field: fieldName, message: `${fieldName} must be 0 or greater.` };
  }
  if (value > max) {
    return {
      field: fieldName,
      message: `${fieldName} seems too high (max ${max.toLocaleString()}).`,
    };
  }
  return null;
}

/** Check that a number is a positive integer ≥ 1. */
export function validatePositiveInt(
  value: number,
  fieldName: string,
  max: number = 20,
): FieldError | null {
  if (!Number.isFinite(value) || value < 1 || !Number.isInteger(value)) {
    return { field: fieldName, message: `${fieldName} must be at least 1.` };
  }
  if (value > max) {
    return { field: fieldName, message: `${fieldName} seems too high (max ${max}).` };
  }
  return null;
}

/** Validate the transport step fields. */
export function validateTransportStep(weeklyKm: number): FieldError[] {
  const errors: FieldError[] = [];
  const e = validateNonNegativeNumber(weeklyKm, 'Weekly distance', 5000);
  if (e) errors.push(e);
  return errors;
}

/** Validate the home energy step fields. */
export function validateHomeEnergyStep(
  electricityKwh: number,
  lpgCylinders: number,
  cookingFuel: string,
): FieldError[] {
  const errors: FieldError[] = [];

  const e1 = validateNonNegativeNumber(electricityKwh, 'Electricity usage', 10_000);
  if (e1) errors.push(e1);

  if (cookingFuel === 'lpg') {
    const e2 = validateNonNegativeNumber(lpgCylinders, 'LPG cylinders', 10);
    if (e2) errors.push(e2);
  }

  return errors;
}

/** Validate the travel step fields. */
export function validateTravelStep(
  domesticFlights: number,
  internationalFlights: number,
  householdSize: number,
): FieldError[] {
  const errors: FieldError[] = [];

  const e1 = validateNonNegativeNumber(domesticFlights, 'Domestic flights', 200);
  if (e1) errors.push(e1);

  const e2 = validateNonNegativeNumber(
    internationalFlights,
    'International flights',
    100,
  );
  if (e2) errors.push(e2);

  const e3 = validatePositiveInt(householdSize, 'Household size', 20);
  if (e3) errors.push(e3);

  return errors;
}

/** Get error message for a specific field, or undefined. */
export function getFieldError(errors: FieldError[], field: string): string | undefined {
  return errors.find((e) => e.field === field)?.message;
}
