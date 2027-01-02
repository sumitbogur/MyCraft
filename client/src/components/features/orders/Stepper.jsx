import { Check } from 'lucide-react';
import { motion } from 'motion/react';

/**
 * Horizontal checkout progress stepper with wrapping labels for en / kn / hi.
 */
export function Stepper({ steps = [], currentStep = 0, onStepClick }) {
  return (
    <nav aria-label="Checkout progress" className="w-full">
      <ol className="flex items-start justify-between gap-2 sm:gap-4">
        {steps.map((label, idx) => {
          const isCompleted = idx < currentStep;
          const isActive = idx === currentStep;
          const clickable = typeof onStepClick === 'function' && idx < currentStep;

          return (
            <li
              key={label}
              aria-current={isActive ? 'step' : undefined}
              className="relative flex flex-1 flex-col items-center text-center min-w-0"
            >
              {/* Connecting line to next step */}
              {idx < steps.length - 1 && (
                <div
                  aria-hidden="true"
                  className="absolute left-[calc(50%+1.1rem)] right-[calc(-50%+1.1rem)] top-4 h-0.5 bg-sand"
                >
                  <motion.div
                    initial={false}
                    animate={{ scaleX: isCompleted ? 1 : 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full w-full origin-left bg-terracotta"
                  />
                </div>
              )}

              <button
                type="button"
                disabled={!clickable}
                onClick={() => clickable && onStepClick(idx)}
                className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold transition num-lining focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2 ${
                  isCompleted
                    ? 'border-terracotta bg-terracotta text-white cursor-pointer'
                    : isActive
                    ? 'border-terracotta bg-white text-terracotta shadow-sm cursor-default'
                    : 'border-sand bg-cream text-muted cursor-default'
                }`}
              >
                {isCompleted ? (
                  <Check className="h-4 w-4" strokeWidth={2.75} />
                ) : (
                  idx + 1
                )}
              </button>

              <span
                className={`mt-2 text-xs sm:text-sm font-semibold leading-snug break-words px-1 ${
                  isActive || isCompleted ? 'text-ink' : 'text-muted'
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

export default Stepper;
