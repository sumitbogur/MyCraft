import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

/**
 * InteractiveHoverButton adapted for MyCraft's JS + Tailwind theme.
 * Dot is placed in flex flow (`gap-2`) so it never overlaps text at any width.
 */
const InteractiveHoverButton = React.forwardRef(
  (
    {
      text,
      children,
      to,
      size = 'md',
      active = false,
      className = '',
      ...props
    },
    ref
  ) => {
    const label = text ?? children ?? 'Button';
    const sizeClasses =
      size === 'sm'
        ? 'min-w-0 px-3.5 py-1.5 text-xs'
        : 'min-w-0 sm:min-w-[7rem] px-4 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm';

    const stateClasses = active
      ? 'border-terracotta bg-terracotta text-white'
      : 'border-terracotta/40 bg-white text-ink';

    const baseClasses = `group relative inline-flex items-center justify-center cursor-pointer overflow-hidden rounded-full border text-center font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${sizeClasses} ${stateClasses} ${className}`;

    const content = (
      <>
        {!active && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full bg-terracotta scale-0 opacity-0 transition-all duration-300 group-hover:scale-105 group-hover:opacity-100"
          />
        )}

        <span
          className={`relative z-10 inline-flex items-center justify-center gap-2 transition-all duration-300 ${
            active
              ? ''
              : 'group-hover:translate-x-6 group-hover:opacity-0'
          }`}
        >
          {!active && (
            <span
              aria-hidden="true"
              className={`rounded-full bg-terracotta shrink-0 ${
                size === 'sm' ? 'h-1.5 w-1.5' : 'h-2 w-2'
              }`}
            />
          )}
          <span className="whitespace-nowrap">{label}</span>
        </span>

        {!active && (
          <span
            aria-hidden="true"
            className="absolute inset-0 z-10 flex h-full w-full -translate-x-6 items-center justify-center gap-1.5 px-3 text-white opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
          >
            <span className="truncate">{label}</span>
            <ArrowRight className={size === 'sm' ? 'w-3 h-3 shrink-0' : 'w-4 h-4 shrink-0'} />
          </span>
        )}
      </>
    );

    if (to) {
      return (
        <Link ref={ref} to={to} className={baseClasses} {...props}>
          {content}
        </Link>
      );
    }

    return (
      <button ref={ref} className={baseClasses} {...props}>
        {content}
      </button>
    );
  }
);

InteractiveHoverButton.displayName = 'InteractiveHoverButton';

export { InteractiveHoverButton };
export default InteractiveHoverButton;
