import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { ProgressBar } from './ProgressBar';

describe('ProgressBar', () => {
  const steps = ['Step 1', 'Step 2', 'Step 3'];

  it('renders all steps', () => {
    render(<ProgressBar steps={steps} currentStep={0} />);
    
    steps.forEach((step) => {
      expect(screen.getByText(step)).toBeInTheDocument();
    });
  });

  it('indicates the current step correctly', () => {
    render(<ProgressBar steps={steps} currentStep={1} />);
    
    // The current step should have aria-current="step"
    const currentStepEl = screen.getByText('Step 2').closest('li');
    expect(currentStepEl).toHaveAttribute('aria-current', 'step');
    
    // Other steps should not have it
    const otherStepEl = screen.getByText('Step 3').closest('li');
    expect(otherStepEl).not.toHaveAttribute('aria-current');
  });

  it('shows checkmarks for completed steps', () => {
    render(<ProgressBar steps={steps} currentStep={2} />);
    
    // Since currentStep is 2 (3rd step), steps 0 and 1 should have checkmarks
    // We can query by the visually hidden text if available, or just check the DOM
    const checkmarks = screen.getAllByText('✓');
    expect(checkmarks.length).toBe(2);
  });
});
