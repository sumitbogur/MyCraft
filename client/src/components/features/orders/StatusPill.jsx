import {
  getOrderStatusLabel,
  getOrderStatusMeta,
  getPaymentStatusLabel,
  getPaymentStatusMeta,
} from '../../../utils/orderStatus';

/**
 * Customer-friendly localized status pill.
 * Supports type="order" (default) or type="payment".
 */
export function StatusPill({ status, type = 'order', lang = 'en', pulse = false, className = '' }) {
  const meta =
    type === 'payment'
      ? getPaymentStatusMeta(status)
      : getOrderStatusMeta(status);
  const label =
    type === 'payment'
      ? getPaymentStatusLabel(status, lang)
      : getOrderStatusLabel(status, lang);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-snug max-w-full ${meta.badgeClass} ${className}`}
    >
      {type === 'order' && (
        <span className="relative flex h-1.5 w-1.5 shrink-0" aria-hidden="true">
          {pulse && (
            <span
              className={`absolute inset-0 animate-ping rounded-full opacity-60 motion-reduce:hidden ${meta.dotClass}`}
            />
          )}
          <span className={`relative h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
        </span>
      )}
      <span className="break-words">{label}</span>
    </span>
  );
}

export default StatusPill;
