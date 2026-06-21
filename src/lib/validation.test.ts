import { describe, it, expect } from 'vitest';
import { 
  validateTransportStep, 
  validateHomeEnergyStep, 
  validateTravelStep, 
  getFieldError 
} from './validation';

describe('Validation Helpers', () => {
  it('should validate transport step correctly', () => {
    expect(validateTransportStep(50)).toEqual([]); // Valid
    
    const errors = validateTransportStep(-10);
    expect(errors.length).toBe(1);
    expect(errors[0]?.field).toBe('Weekly distance');
  });

  it('should validate home energy step correctly', () => {
    expect(validateHomeEnergyStep(150, 1, 'lpg')).toEqual([]);
    
    const errors = validateHomeEnergyStep(-50, -1, 'lpg');
    expect(errors.length).toBe(2);
    
    // When non-lpg, lpg value shouldn't matter as much, but function still returns error if negative.
    // However, the component hides the input. Still good to validate bounds.
  });

  it('should validate travel step correctly', () => {
    expect(validateTravelStep(2, 0, 4)).toEqual([]);
    
    const errors = validateTravelStep(-1, -2, 0);
    expect(errors.length).toBe(3);
  });

  it('should retrieve field errors correctly', () => {
    const errors = validateTransportStep(-10);
    const msg = getFieldError(errors, 'Weekly distance');
    expect(msg).toBeDefined();
    expect(typeof msg).toBe('string');
    
    const msgMissing = getFieldError(errors, 'Non-existent field');
    expect(msgMissing).toBeUndefined();
  });
});
