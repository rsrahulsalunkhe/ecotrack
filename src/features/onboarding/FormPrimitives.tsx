/**
 * Shared form primitives for the onboarding wizard.
 * Keeps step components clean and consistent.
 */

import type { ReactNode } from 'react';

// ─── Field wrapper with label + error ──────────

interface FormFieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}

/** Wraps an input with an accessible label, optional hint, and error message. */
export function FormField({ id, label, error, hint, children }: FormFieldProps) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-sm font-medium text-slate-300"
      >
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-slate-500">
          {hint}
        </p>
      )}
      {children}
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-xs font-medium text-rose-400"
        >
          {error}
        </p>
      )}
    </div>
  );
}

// ─── Number input ──────────────────────────────

interface NumberInputProps {
  id: string;
  value: number;
  onChange: (value: number) => void;
  error?: string;
  hint?: string;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
}

export function NumberInput({
  id,
  value,
  onChange,
  error,
  hint,
  min = 0,
  max,
  step = 1,
  unit,
}: NumberInputProps) {
  const describedBy = [
    hint ? `${id}-hint` : null,
    error ? `${id}-error` : null,
  ]
    .filter(Boolean)
    .join(' ') || undefined;

  return (
    <div className="relative">
      <input
        id={id}
        type="number"
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        min={min}
        max={max}
        step={step}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        className={`w-full rounded-xl border bg-white/5 px-4 py-3 text-sm text-white placeholder-slate-600 outline-none transition-all duration-200 focus:ring-2 ${
          error
            ? 'border-rose-500/50 focus:border-rose-500 focus:ring-rose-500/20'
            : 'border-white/10 focus:border-emerald-500 focus:ring-emerald-500/20'
        } ${unit ? 'pr-16' : ''}`}
      />
      {unit && (
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-slate-500">
          {unit}
        </span>
      )}
    </div>
  );
}

// ─── Radio group ───────────────────────────────

export interface RadioOption {
  value: string;
  label: string;
  description?: string;
}

interface RadioGroupProps {
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: RadioOption[];
  columns?: 1 | 2 | 3;
}

export function RadioGroup({
  name,
  value,
  onChange,
  options,
  columns = 2,
}: RadioGroupProps) {
  const gridClass =
    columns === 3
      ? 'grid-cols-1 sm:grid-cols-3'
      : columns === 2
        ? 'grid-cols-1 sm:grid-cols-2'
        : 'grid-cols-1';

  return (
    <div className={`grid gap-2 ${gridClass}`} role="radiogroup" aria-label={name}>
      {options.map((opt) => {
        const isSelected = value === opt.value;
        return (
          <label
            key={opt.value}
            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-all duration-200 ${
              isSelected
                ? 'border-emerald-500/50 bg-emerald-500/10 ring-1 ring-emerald-500/20'
                : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/[0.07]'
            }`}
          >
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={isSelected}
              onChange={() => onChange(opt.value)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-emerald-500"
            />
            <div>
              <span
                className={`text-sm font-medium ${isSelected ? 'text-emerald-400' : 'text-slate-300'}`}
              >
                {opt.label}
              </span>
              {opt.description && (
                <span className="mt-0.5 block text-xs text-slate-500">
                  {opt.description}
                </span>
              )}
            </div>
          </label>
        );
      })}
    </div>
  );
}

// ─── Navigation buttons ────────────────────────

interface StepNavProps {
  onBack?: () => void;
  onNext: () => void;
  nextLabel?: string;
  isFirst?: boolean;
  isLast?: boolean;
}

export function StepNav({
  onBack,
  onNext,
  nextLabel = 'Continue',
  isFirst = false,
  isLast = false,
}: StepNavProps) {
  return (
    <div className="mt-8 flex items-center justify-between gap-4">
      {!isFirst && onBack ? (
        <button
          type="button"
          onClick={onBack}
          className="rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-medium text-slate-300 transition-all duration-200 hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
        >
          ← Back
        </button>
      ) : (
        <div />
      )}
      <button
        type="button"
        onClick={onNext}
        className={`rounded-xl px-6 py-2.5 text-sm font-semibold text-white transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 ${
          isLast
            ? 'bg-gradient-to-r from-emerald-500 to-teal-500 shadow-lg shadow-emerald-500/25 hover:shadow-xl hover:shadow-emerald-500/30'
            : 'bg-emerald-600 hover:bg-emerald-500'
        } hover:scale-[1.02] active:scale-[0.98]`}
      >
        {isLast ? '🎉 See My Footprint' : `${nextLabel} →`}
      </button>
    </div>
  );
}
