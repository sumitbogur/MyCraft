import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

/**
 * InteractiveHoverButton adapted for MyCraft's JS + Tailwind theme.
 * Supports <button> and <Link to="...">, `size="sm" | "md"`, and `active` state.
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
        : 'min-w-[8rem] px-6 py-2.5 text-sm';

    const stateClasses = active
      ? 'border-terracotta bg-terracotta text-white'
      : 'border-terracotta/40 bg-white text-ink';

    const baseClasses = `group relative inline-flex items-center justify-center cursor-pointer overflow-hidden rounded-full border text-center font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed ${sizeClasses} ${stateClasses} ${className}`;

    const content = (
      <>
        <span
          className={`relative z-10 inline-block transition-all duration-300 ${
            active
              ? ''
              : 'translate-x-1 group-hover:translate-x-12 group-hover:opacity-0'
          }`}
        >
          {label}
        </span>
        {!active && (
          <>
            <div className="absolute inset-0 z-10 flex h-full w-full translate-x-12 items-center justify-center gap-1.5 text-white opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100">
              <span>{label}</span>
              <ArrowRight className={size === 'sm' ? 'w-3 h-3 shrink-0' : 'w-4 h-4 shrink-0'} />
            </div>
            <div
              className={`absolute rounded-full bg-terracotta transition-all duration-300 group-hover:left-0 group-hover:top-0 group-hover:h-full group-hover:w-full group-hover:scale-[1.8] ${
                size === 'sm'
                  ? 'left-2 top-1/2 -translate-y-1/2 h-1.5 w-1.5 opacity-60 group-hover:opacity-100 group-hover:translate-y-0'
                  : 'left-[14%] top-[42%] h-2 w-2 scale-[1]'
              }`}
            />
          </>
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
