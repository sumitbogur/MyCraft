import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';

/**
 * Reusable warm empty state card for Cart, Orders, and Confirmation fallbacks.
 */
export function EmptyState({
  icon: Icon = ShoppingBag,
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
  className = '',
}) {
  const btnClasses =
    'inline-flex items-center justify-center rounded-full bg-terracotta px-6 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2';

  return (
    <div
      className={`rounded-3xl border border-sand bg-white px-6 py-12 text-center shadow-sm ${className}`}
    >
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-cream border border-sand text-terracotta">
        <Icon className="h-8 w-8" strokeWidth={1.6} aria-hidden="true" />
      </div>
      <h2 className="font-serif text-2xl font-bold text-ink leading-snug">{title}</h2>
      {description && (
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted leading-relaxed">
          {description}
        </p>
      )}
      {actionLabel && (
        <div className="mt-6">
          {actionTo ? (
            <Link to={actionTo} className={btnClasses}>
              {actionLabel}
            </Link>
          ) : (
            <button type="button" onClick={onAction} className={btnClasses}>
              {actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default EmptyState;
