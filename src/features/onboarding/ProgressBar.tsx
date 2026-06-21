/**
 * ProgressBar — Accessible step progress indicator.
 *
 * Uses an ordered list with aria-current="step" on the active step.
 */

interface ProgressBarProps {
  steps: readonly string[];
  currentStep: number;
}

export function ProgressBar({ steps, currentStep }: ProgressBarProps) {
  return (
    <nav aria-label="Onboarding progress" className="mb-8">
      <ol className="flex items-center gap-1 sm:gap-2">
        {steps.map((label, i) => {
          const isComplete = i < currentStep;
          const isCurrent = i === currentStep;

          return (
            <li
              key={label}
              className="flex flex-1 flex-col items-center gap-1.5"
              aria-current={isCurrent ? 'step' : undefined}
            >
              {/* Step dot + connector */}
              <div className="flex w-full items-center">
                {i > 0 && (
                  <div
                    className={`h-0.5 flex-1 transition-colors duration-300 ${
                      isComplete ? 'bg-emerald-500' : 'bg-white/10'
                    }`}
                  />
                )}
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all duration-300 ${
                    isCurrent
                      ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30 ring-2 ring-emerald-400/30'
                      : isComplete
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-white/5 text-slate-500'
                  }`}
                >
                  {isComplete ? '✓' : i + 1}
                </div>
                {i < steps.length - 1 && (
                  <div
                    className={`h-0.5 flex-1 transition-colors duration-300 ${
                      isComplete ? 'bg-emerald-500' : 'bg-white/10'
                    }`}
                  />
                )}
              </div>

              {/* Label */}
              <span
                className={`text-center text-[10px] font-medium leading-tight sm:text-xs ${
                  isCurrent
                    ? 'text-emerald-400'
                    : isComplete
                      ? 'text-slate-400'
                      : 'text-slate-600'
                }`}
              >
                {label}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
