import { Check, Copy, MessageCircle, Phone, MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import {
  canCancelOrder,
  formatINR,
  formatOrderDateTime,
  formatOrderId,
  getCancelHoursRemaining,
  getOrderContact,
  getOrderStatusMeta,
  TIMELINE_KEYS,
} from '../../../utils/orderStatus';
import { translateTerm } from '../../../i18n/catalogTranslations';
import StatusPill from './StatusPill';

/**
 * Detailed order tracking panel with vertical animated timeline.
 * - Never displays empty "—" placeholders.
 * - Hides the contact row completely unless real contact data exists.
 * - Respects prefers-reduced-motion.
 */
export function TrackingTimeline({ order, lang = 'en', t, onCancelOrder }) {
  const [copied, setCopied] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');

  if (!order) return null;

  const statusMeta = getOrderStatusMeta(order.status);
  const currentStep = statusMeta.stepIndex;
  const isCancelled = order.status === 'cancelled';
  const isDelivered = order.status === 'delivered';
  const eligibleToCancel = canCancelOrder(order);
  const hoursLeft = getCancelHoursRemaining(order);
  const contact = getOrderContact(order);
  const orderCode = formatOrderId(order._id);

  const handleConfirmCancel = async () => {
    if (!onCancelOrder) return;
    setCancelError('');
    setCancelling(true);
    try {
      await onCancelOrder(order._id, cancelReason.trim());
      setConfirmOpen(false);
      setCancelReason('');
    } catch (err) {
      setCancelError(err.response?.data?.message || t.ordersCancelError);
    } finally {
      setCancelling(false);
    }
  };

  const stepLabels = [
    { key: 'placed', title: t.ordersStepOrdered, sub: t.ordersStepOrderedSub, time: order.createdAt ? formatOrderDateTime(order.createdAt, lang) : '' },
    { key: 'packed', title: t.ordersStepPacked, sub: t.ordersStepPackedSub, time: order.packedAt ? formatOrderDateTime(order.packedAt, lang) : '' },
    { key: 'shipped', title: t.ordersStepShipped, sub: t.ordersStepShippedSub, time: order.shippedAt ? formatOrderDateTime(order.shippedAt, lang) : '' },
    { key: 'out_for_delivery', title: t.ordersStepOut, sub: t.ordersStepOutSub, time: order.outForDeliveryAt ? formatOrderDateTime(order.outForDeliveryAt, lang) : '' },
    { key: 'delivered', title: t.ordersStepDelivered, sub: t.ordersStepDeliveredSub, time: order.deliveredAt ? formatOrderDateTime(order.deliveredAt, lang) : '' },
  ];

  const progressPct =
    currentStep <= 0 ? 0 : Math.min(100, (currentStep / (TIMELINE_KEYS.length - 1)) * 100);

  const estDeliveryText = order.estimatedDelivery
    ? formatOrderDateTime(order.estimatedDelivery, lang)
    : t.ordersEstPending;

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(orderCode);
    } catch {
      // Clipboard may be unavailable
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const addrLine = [
    order.address?.fullName,
    order.address?.line1,
    order.address?.city,
    order.address?.state,
    order.address?.pincode,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="rounded-3xl border border-sand bg-white p-5 sm:p-6 shadow-sm space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-sand pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-ink tracking-wide num-lining">
              {orderCode}
            </h2>
            <button
              type="button"
              onClick={handleCopy}
              aria-label={copied ? t.successCopied : t.successCopy}
              className="inline-flex items-center gap-1 rounded-full border border-sand bg-cream px-2 py-0.5 text-[11px] font-medium text-muted hover:text-ink transition"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-forest" /> {t.successCopied}
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" /> {t.successCopy}
                </>
              )}
            </button>
          </div>
          {order.createdAt && (
            <p className="text-xs text-muted num-lining">
              {formatOrderDateTime(order.createdAt, lang)}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusPill status={order.status} lang={lang} pulse={!isDelivered && !isCancelled} />
          <StatusPill status={order.paymentStatus} type="payment" lang={lang} />
        </div>
      </div>

      {/* Cancelled Banner */}
      {isCancelled && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 space-y-1">
          <p className="font-semibold">
            {t.ordersCancelledOn}{' '}
            <span className="num-lining">
              {formatOrderDateTime(order.cancelledAt || order.updatedAt || order.createdAt, lang)}
            </span>
          </p>
          {order.cancelReason && (
            <p className="text-red-700">
              <span className="font-medium">{t.ordersCancelReasonLabel}</span> {order.cancelReason}
            </p>
          )}
        </div>
      )}

      {/* Estimated delivery */}
      {!isCancelled && !isDelivered && (
        <div className="rounded-2xl border border-sand bg-cream/70 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-medium text-muted">{t.ordersEstDelivery}</span>
          <span className="font-semibold text-ink">{estDeliveryText}</span>
        </div>
      )}

      {/* Vertical Timeline */}
      {!isCancelled && (
        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
            {t.ordersTimelineTitle}
          </h3>

          <ol className="relative space-y-5 pl-8">
            {/* Base track */}
            <div
              aria-hidden="true"
              className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-sand"
            >
              <motion.div
                initial={false}
                animate={{ height: `${progressPct}%` }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="w-full origin-top bg-forest"
              />
            </div>

            {stepLabels.map((step, idx) => {
              const isDone = idx < currentStep || isDelivered;
              const isCurrent = idx === currentStep && !isDelivered;

              return (
                <li
                  key={step.key}
                  aria-current={isCurrent ? 'step' : undefined}
                  className="relative flex flex-wrap items-start justify-between gap-2"
                >
                  <span
                    className={`absolute -left-8 top-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 transition ${
                      isDone
                        ? 'border-forest bg-forest text-white'
                        : isCurrent
                        ? 'border-terracotta bg-white text-terracotta'
                        : 'border-sand bg-white text-muted'
                    }`}
                  >
                    {isCurrent && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 animate-ping rounded-full bg-terracotta/30 motion-reduce:hidden"
                      />
                    )}
                    {isDone ? (
                      <Check className="h-3 w-3" strokeWidth={3} />
                    ) : (
                      <span
                        className={`h-2 w-2 rounded-full ${
                          isCurrent ? 'bg-terracotta' : 'bg-sand'
                        }`}
                      />
                    )}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-semibold leading-snug ${
                        isDone || isCurrent ? 'text-ink' : 'text-muted'
                      }`}
                    >
                      {step.title}
                    </p>
                    <p className="text-xs text-muted leading-relaxed">{step.sub}</p>
                  </div>

                  {step.time && (
                    <span className="text-[11px] text-muted num-lining shrink-0">
                      {step.time}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      )}

      {/* Items list */}
      <div className="border-t border-sand pt-4 space-y-2.5">
        {(order.items || []).map((item, idx) => {
          const title = item.productId?.title
            ? translateTerm(item.productId.title, lang)
            : translateTerm('Craft', lang);
          const img =
            item.productId?.images?.ai ||
            item.productId?.images?.raw ||
            '/images/cobalt-vase.webp';
          return (
            <div key={item._id || idx} className="flex items-center gap-3 text-xs">
              <img
                src={img}
                alt={title}
                loading="lazy"
                decoding="async"
                className="h-11 w-11 rounded-xl border border-sand bg-cream object-cover shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink truncate">{title}</p>
                <p className="text-muted num-lining">× {item.qty}</p>
              </div>
              <span className="font-bold text-ink num-lining shrink-0">
                {formatINR((item.price || 0) * (item.qty || 1))}
              </span>
            </div>
          );
        })}

        <div className="flex items-center justify-between border-t border-sand pt-3 text-sm">
          <span className="font-semibold text-muted">{t.ordersTotal}</span>
          <span className="text-base font-bold text-ink num-lining">
            {formatINR(order.totalAmount)}
          </span>
        </div>
      </div>

      {/* Delivery address */}
      {addrLine && (
        <div className="rounded-2xl bg-cream/70 border border-sand px-4 py-3 flex items-start gap-2.5 text-xs">
          <MapPin className="h-4 w-4 text-terracotta shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="font-semibold text-ink">{t.ordersDeliveringTo}</p>
            <p className="text-muted leading-relaxed break-words">{addrLine}</p>
          </div>
        </div>
      )}

      {/* Order Cancellation Section (2-day window rule) */}
      {onCancelOrder && !isCancelled && !isDelivered && (
        <div className="border-t border-sand pt-4 space-y-3">
          {eligibleToCancel ? (
            !confirmOpen ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-muted leading-relaxed">
                  {t.ordersCancelWindowHint}
                  {hoursLeft > 0 && (
                    <span className="ml-1 font-semibold text-ink num-lining">
                      ({hoursLeft} {t.ordersCancelHoursLeft})
                    </span>
                  )}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmOpen(true);
                    setCancelError('');
                  }}
                  className="rounded-full border border-red-200 bg-white px-4 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 transition shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
                >
                  {t.ordersCancelBtn}
                </button>
              </div>
            ) : (
              <div className="rounded-2xl border border-red-200 bg-red-50/70 p-4 space-y-3">
                <p className="text-sm font-semibold text-red-800">
                  {t.ordersCancelConfirmTitle}
                </p>
                <input
                  type="text"
                  maxLength={300}
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder={t.ordersCancelReasonPh}
                  className="w-full rounded-xl border border-red-200 bg-white px-3.5 py-2 text-xs text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-red-200"
                />
                {cancelError && (
                  <p className="text-xs font-medium text-red-700">{cancelError}</p>
                )}
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={cancelling}
                    onClick={() => {
                      setConfirmOpen(false);
                      setCancelError('');
                    }}
                    className="rounded-full border border-sand bg-white px-4 py-1.5 text-xs font-semibold text-ink hover:bg-cream transition"
                  >
                    {t.ordersCancelKeepBtn}
                  </button>
                  <button
                    type="button"
                    disabled={cancelling}
                    onClick={handleConfirmCancel}
                    className="rounded-full bg-red-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50 transition"
                  >
                    {cancelling ? t.ordersCancelling : t.ordersCancelConfirmBtn}
                  </button>
                </div>
              </div>
            )
          ) : (
            <p className="text-xs text-muted leading-relaxed">
              {t.ordersCancelExpired}
            </p>
          )}
        </div>
      )}

      {/* Artisan/courier contact row — shown ONLY when real contact data exists */}
      {contact && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sand pt-4">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ink truncate">{contact.name}</p>
            {contact.role && <p className="text-xs text-muted truncate">{contact.role}</p>}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {contact.phone && (
              <>
                <a
                  href={`sms:${contact.phone}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-sand bg-cream px-3 py-1.5 text-xs font-semibold text-ink hover:border-terracotta transition"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  {t.ordersChatBtn}
                </a>
                <a
                  href={`tel:${contact.phone}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-terracotta px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 transition"
                >
                  <Phone className="h-3.5 w-3.5" />
                  {t.ordersCallBtn}
                </a>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default TrackingTimeline;
