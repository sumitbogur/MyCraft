import { Check, Copy, MessageCircle, Phone, MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import {
  formatINR,
  formatOrderDateTime,
  formatOrderId,
  getOrderContact,
  getOrderStatusMeta,
  TIMELINE_KEYS,
} from '../../utils/orderStatus';
import { translateTerm } from '../../i18n/catalogTranslations';
import StatusPill from './StatusPill';

/**
 * Detailed order tracking panel with vertical animated timeline.
 * - Never displays empty "—" placeholders.
 * - Hides the contact row completely unless real contact data exists.
 * - Respects prefers-reduced-motion.
 */
export function TrackingTimeline({ order, lang = 'en', t }) {
  const [copied, setCopied] = useState(false);

  if (!order) return null;

  const statusMeta = getOrderStatusMeta(order.status);
  const currentStep = statusMeta.stepIndex;
  const isCancelled = order.status === 'cancelled';
  const isDelivered = order.status === 'delivered';
  const contact = getOrderContact(order);
  const orderCode = formatOrderId(order._id);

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
