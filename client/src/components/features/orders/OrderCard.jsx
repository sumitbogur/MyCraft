import { formatINR, formatOrderDate, formatOrderId } from '../../../utils/orderStatus';
import { translateTerm } from '../../../i18n/catalogTranslations';
import StatusPill from './StatusPill';

/**
 * Selectable master-list order card used on /account/orders.
 * Uses clean sans-serif lining/tabular numerals for order IDs and prices.
 */
export function OrderCard({ order, selected = false, onClick, lang = 'en', moreLabel = 'more' }) {
  const items = Array.isArray(order?.items) ? order.items : [];
  const firstItem = items[0];
  const extraCount = Math.max(0, items.length - 1);
  const firstTitle = firstItem?.productId?.title
    ? translateTerm(firstItem.productId.title, lang)
    : translateTerm('Craft', lang);
  const firstImage =
    firstItem?.productId?.images?.ai ||
    firstItem?.productId?.images?.raw ||
    '/images/cobalt-vase.webp';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`w-full text-left rounded-2xl border p-4 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta ${
        selected
          ? 'border-terracotta bg-white shadow-sm ring-1 ring-terracotta/25'
          : 'border-sand bg-white/90 hover:border-terracotta/45 hover:shadow-sm'
      }`}
    >
      <div className="flex items-start gap-3.5">
        <img
          src={firstImage}
          alt={firstTitle}
          loading="lazy"
          decoding="async"
          className="h-14 w-14 rounded-xl border border-sand bg-cream object-cover shrink-0"
        />

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-bold text-ink tracking-wide num-lining">
              {formatOrderId(order?._id)}
            </span>
            <StatusPill
              status={order?.status}
              lang={lang}
              pulse={order?.status !== 'delivered' && order?.status !== 'cancelled'}
            />
          </div>

          <p className="text-xs text-ink truncate leading-relaxed">
            {firstTitle}
            {extraCount > 0 && (
              <span className="text-muted font-medium"> +{extraCount} {moreLabel}</span>
            )}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-xs">
            <span className="text-muted num-lining">
              {formatOrderDate(order?.createdAt, lang)}
            </span>
            <span className="text-sm font-bold text-ink num-lining">
              {formatINR(order?.totalAmount)}
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}

export default OrderCard;
