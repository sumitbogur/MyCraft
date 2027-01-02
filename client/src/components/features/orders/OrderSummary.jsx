import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { formatINR } from '../../../utils/orderStatus';

/**
 * Sticky order summary sidebar on desktop; collapsible accordion on mobile.
 */
export function OrderSummary({
  items = [],
  subtotal = 0,
  shipping = 0,
  total = 0,
  labels = {},
  showItemsPreview = false,
  collapsibleOnMobile = false,
  action,
  className = '',
}) {
  const [expanded, setExpanded] = useState(false);

  const summaryBody = (
    <div className="space-y-4">
      {showItemsPreview && items.length > 0 && (
        <ul className="space-y-2.5 max-h-56 overflow-y-auto pr-1" data-lenis-prevent>
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-center gap-3 text-xs"
            >
              <img
                src={item.image || '/images/cobalt-vase.webp'}
                alt={item.title}
                loading="lazy"
                decoding="async"
                className="h-11 w-11 rounded-xl border border-sand bg-cream object-cover shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink truncate leading-snug">{item.title}</p>
                <p className="text-muted num-lining">× {item.qty}</p>
              </div>
              <span className="font-semibold text-ink num-lining shrink-0">
                {formatINR(item.price * item.qty)}
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="space-y-2.5 border-t border-sand pt-3.5 text-sm">
        <div className="flex items-center justify-between gap-2 text-muted">
          <span>{labels.subtotal || 'Subtotal'}</span>
          <span className="font-medium text-ink num-lining">{formatINR(subtotal)}</span>
        </div>
        <div className="flex items-center justify-between gap-2 text-muted">
          <span>{labels.shipping || 'Shipping'}</span>
          <span className={`font-medium ${shipping === 0 ? 'text-forest' : 'text-ink num-lining'}`}>
            {shipping === 0 ? labels.free || 'Free' : formatINR(shipping)}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-sand pt-3.5">
        <span className="text-base font-bold text-ink">{labels.total || 'Total'}</span>
        <span className="text-xl font-bold text-ink num-lining">{formatINR(total)}</span>
      </div>

      {action && <div className="pt-1">{action}</div>}
    </div>
  );

  if (collapsibleOnMobile) {
    return (
      <aside className={`rounded-3xl border border-sand bg-white p-5 sm:p-6 shadow-sm ${className}`}>
        {/* Mobile collapsible header */}
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="flex w-full items-center justify-between gap-3 lg:hidden"
        >
          <span className="flex items-center gap-2 text-sm font-semibold text-ink">
            <ChevronDown
              className={`h-4 w-4 text-terracotta transition-transform ${
                expanded ? 'rotate-180' : ''
              }`}
            />
            {expanded ? labels.toggleHide || 'Hide order summary' : labels.toggleShow || 'Show order summary'}
          </span>
          <span className="text-base font-bold text-ink num-lining">{formatINR(total)}</span>
        </button>

        {/* Mobile expandable content */}
        <div className="lg:hidden">
          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22 }}
                className="overflow-hidden pt-4"
              >
                {summaryBody}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Desktop always-visible summary */}
        <div className="hidden lg:block space-y-4">
          <h2 className="font-serif text-xl font-bold text-ink leading-snug">
            {labels.title || 'Order summary'}
          </h2>
          {summaryBody}
        </div>
      </aside>
    );
  }

  return (
    <aside
      className={`rounded-3xl border border-sand bg-white p-5 sm:p-6 shadow-sm space-y-4 ${className}`}
    >
      <h2 className="font-serif text-xl font-bold text-ink leading-snug">
        {labels.title || 'Order summary'}
      </h2>
      {summaryBody}
    </aside>
  );
}

export default OrderSummary;
