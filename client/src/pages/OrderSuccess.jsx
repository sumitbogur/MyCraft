import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { Check, Copy, Heart, Package, Truck, Home as HomeIcon } from 'lucide-react';
import api from '../api/api';
import { useAuthLang } from '../context/AuthLangContext';
import {
  formatINR,
  formatOrderDateTime,
  formatOrderId,
  getFirstArtisanName,
} from '../utils/orderStatus';
import StatusPill from '../components/features/orders/StatusPill';
import EmptyState from '../components/features/orders/EmptyState';
import { LumaSpin } from '../components/ui/luma-spin';

/**
 * Dedicated Order Confirmation page (/order-success/:orderId).
 * Displays animated checkmark, key order metadata, next steps, and optional artisan thank-you.
 */
function OrderSuccess() {
  const { orderId } = useParams();
  const location = useLocation();
  const { t, lang } = useAuthLang();
  const reduceMotion = useReducedMotion();

  const stateOrder = location.state?.order || null;
  const [order, setOrder] = useState(stateOrder);
  const [loading, setLoading] = useState(!stateOrder);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (stateOrder && String(stateOrder._id) === String(orderId)) {
      setOrder(stateOrder);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    api
      .get('/orders/mine')
      .then(({ data }) => {
        if (cancelled) return;
        const found = Array.isArray(data)
          ? data.find((o) => String(o._id) === String(orderId))
          : null;
        setOrder(found || null);
      })
      .catch(() => {
        if (!cancelled) setOrder(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [orderId, stateOrder]);

  const orderCode = formatOrderId(order?._id || orderId);
  const artisanName = location.state?.artisanName || getFirstArtisanName(order);

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(orderCode);
    } catch {
      // Clipboard may be blocked
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const nextSteps = [
    { icon: Package, title: t.successNext1Title, desc: t.successNext1Desc },
    { icon: Truck, title: t.successNext2Title, desc: t.successNext2Desc },
    { icon: HomeIcon, title: t.successNext3Title, desc: t.successNext3Desc },
  ];

  return (
    <div className="relative min-h-[100dvh] overflow-x-clip">
      <img
        src="/images/bg-cart-mandala.webp"
        alt=""
        aria-hidden="true"
        decoding="async"
        className="pointer-events-none select-none fixed inset-0 w-full h-full object-cover opacity-[0.10] z-0"
      />

      <div className="relative z-10 max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        {loading ? (
          <div className="rounded-3xl border border-sand bg-white p-12 flex flex-col items-center gap-4 text-sm text-muted shadow-sm">
            <LumaSpin label={t.ordersLoading} />
            <span>{t.ordersLoading}</span>
          </div>
        ) : !order ? (
          <EmptyState
            title={t.successNotFoundTitle}
            description={t.successNotFoundSub}
            actionLabel={t.successTrackBtn}
            actionTo="/account/orders"
          />
        ) : (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-3xl border border-sand bg-white p-6 sm:p-10 shadow-sm space-y-8 text-center"
          >
            {/* Animated Draw Checkmark */}
            <div className="flex flex-col items-center space-y-3">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-forest/10 text-forest">
                <svg viewBox="0 0 24 24" className="h-9 w-9" fill="none" aria-hidden="true">
                  <motion.path
                    d="M5 13l4 4L19 7"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={reduceMotion ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
                  />
                </svg>
              </div>
              <span className="text-xs font-semibold uppercase tracking-widest text-forest">
                {t.successEyebrow}
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink leading-tight">
                {t.successTitle}
              </h1>
              <p className="text-sm text-muted max-w-md leading-relaxed">
                {t.successSub}
              </p>
            </div>

            {/* Key Order Details */}
            <div className="rounded-2xl border border-sand bg-cream/60 p-5 text-left divide-y divide-sand/80">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 text-sm">
                <span className="text-muted">{t.successOrderId}</span>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-ink tracking-wide num-lining">
                    {orderCode}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1 rounded-full border border-sand bg-white px-2.5 py-0.5 text-[11px] font-medium text-ink hover:border-terracotta transition"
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
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <span className="text-muted">{t.successDateTime}</span>
                <span className="font-medium text-ink num-lining">
                  {formatOrderDateTime(order.createdAt || Date.now(), lang)}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <span className="text-muted">{t.successPayment}</span>
                <StatusPill status={order.paymentStatus} type="payment" lang={lang} />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 text-sm">
                <span className="font-semibold text-ink">{t.successTotal}</span>
                <span className="text-xl font-bold text-ink num-lining">
                  {formatINR(order.totalAmount)}
                </span>
              </div>
            </div>

            {/* Artisan Thank-You Note (only when artisan name exists) */}
            {artisanName && (
              <div className="rounded-2xl border border-terracotta/20 bg-terracotta/5 px-5 py-3.5 flex items-center justify-center gap-2 text-xs sm:text-sm text-ink">
                <Heart className="h-4 w-4 text-terracotta shrink-0 fill-terracotta/20" />
                <span>
                  {t.successArtisanNote}{' '}
                  <strong className="font-semibold">{artisanName}</strong>
                </span>
              </div>
            )}

            {/* What Happens Next (3-step preview) */}
            <div className="space-y-4 text-left">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted text-center">
                {t.successNextTitle}
              </h2>
              <div className="grid gap-3 sm:grid-cols-3">
                {nextSteps.map((s) => {
                  const Icon = s.icon;
                  return (
                    <div
                      key={s.title}
                      className="rounded-2xl border border-sand bg-cream/40 p-4 space-y-1.5 text-center"
                    >
                      <span className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-sand text-terracotta">
                        <Icon className="h-4 w-4" />
                      </span>
                      <p className="text-xs font-bold text-ink leading-snug">{s.title}</p>
                      <p className="text-[11px] text-muted leading-relaxed">{s.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                to={`/account/orders?order=${encodeURIComponent(order._id)}`}
                className="w-full sm:w-auto inline-flex items-center justify-center rounded-full bg-terracotta px-7 py-3 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
              >
                {t.successTrackBtn}
              </Link>
              <Link
                to="/shop"
                className="w-full sm:w-auto inline-flex items-center justify-center rounded-full border border-sand bg-white px-7 py-3 text-sm font-semibold text-ink transition hover:bg-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
              >
                {t.successContinueBtn}
              </Link>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default OrderSuccess;
