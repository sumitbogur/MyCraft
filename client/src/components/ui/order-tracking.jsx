import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Copy,
  MessageCircle,
  Package,
  Phone,
  Sparkles,
  User,
} from 'lucide-react';

function cn(...inputs) {
  return inputs.filter(Boolean).join(' ');
}

const DEFAULT_PRODUCTS = [];

const DEFAULT_STEPS = [
  { label: 'Ordered', location: '', time: '', expected: '', status: 'Placed' },
  { label: 'Packed', location: '', time: '', expected: '', status: 'Packed' },
  { label: 'Shipped', location: '', time: '', expected: '', status: 'Shipped' },
  { label: 'Out for delivery', location: '', time: '', expected: '', status: 'Out for delivery' },
  { label: 'Delivered', location: '', time: '', expected: '', status: 'Delivered' },
];

const EMPTY_COURIER = {
  name: '',
  role: '',
  avatar: '',
  rating: null,
};

const ROW = 40;

/**
 * Helper to convert a MyCraft Order document into OrderTracking props.
 * Keeps only real order data and leaves unconfirmed shipping/courier details empty.
 */
export function orderToTrackingProps(order, lang = 'en') {
  if (!order) return {};
  const idShort = (order._id || '').slice(-6).toUpperCase();
  const created = order.createdAt ? new Date(order.createdAt) : null;
  const dateStr = created
    ? created.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
    : '';

  const statusMap = {
    placed: 0,
    packed: 1,
    shipped: 2,
    delivered: 4,
  };
  const initialStep = statusMap[order.status] ?? 0;

  const titles = (order.items || []).map((i, idx) => ({
    name: `${i.productId?.title || 'Handmade Craft'} × ${i.qty || 1}`,
    icon: idx % 2 === 0 ? Package : Sparkles,
    tile:
      idx % 2 === 0
        ? 'from-amber-100 to-amber-50 text-terracotta'
        : 'from-emerald-100 to-emerald-50 text-forest',
  }));

  const stepCopy =
    lang === 'kn'
      ? [
          { label: 'ಆರ್ಡರ್ ಮಾಡಲಾಗಿದೆ', location: '', time: dateStr, expected: '', status: 'ಆರ್ಡರ್ ಆಗಿದೆ' },
          { label: 'ಪ್ಯಾಕ್ ಮಾಡಲಾಗಿದೆ', location: '', time: '', expected: '', status: 'ಪ್ಯಾಕ್ ಆಗಿದೆ' },
          { label: 'ಕಳುಹಿಸಲಾಗಿದೆ', location: '', time: '', expected: '', status: 'ಕಳುಹಿಸಲಾಗಿದೆ' },
          { label: 'ವಿತರಣೆಗೆ ಹೊರಟಿದೆ', location: '', time: '', expected: '', status: 'ವಿತರಣೆಗೆ ಹೊರಟಿದೆ' },
          { label: 'ತಲುಪಿಸಲಾಗಿದೆ', location: '', time: '', expected: '', status: 'ತಲುಪಿಸಲಾಗಿದೆ' },
        ]
      : lang === 'hi'
      ? [
          { label: 'ऑर्डर दिया गया', location: '', time: dateStr, expected: '', status: 'ऑर्डर किया गया' },
          { label: 'पैक किया गया', location: '', time: '', expected: '', status: 'पैक किया गया' },
          { label: 'भेजा गया', location: '', time: '', expected: '', status: 'भेजा गया' },
          { label: 'डिलीवरी के लिए निकला', location: '', time: '', expected: '', status: 'डिलीवरी के लिए निकला' },
          { label: 'डिलीवर हो गया', location: '', time: '', expected: '', status: 'डिलीवर हो गया' },
        ]
      : [
          { label: 'Ordered', location: '', time: dateStr, expected: '', status: 'Placed' },
          { label: 'Packed', location: '', time: '', expected: '', status: 'Packed' },
          { label: 'Shipped', location: '', time: '', expected: '', status: 'Shipped' },
          { label: 'Out for delivery', location: '', time: '', expected: '', status: 'Out for delivery' },
          { label: 'Delivered', location: '', time: '', expected: '', status: 'Delivered' },
        ];

  return {
    orderNumber: idShort || '—',
    placedOn: dateStr
      ? `${lang === 'kn' ? 'ದಿನಾಂಕ:' : lang === 'hi' ? 'तिथि:' : 'Placed'} ${dateStr}`
      : '',
    total: order.totalAmount != null ? `₹${Number(order.totalAmount).toLocaleString('en-IN')}` : '',
    products: titles.length > 0 ? titles : DEFAULT_PRODUCTS,
    steps: stepCopy,
    initialStep,
    courier: EMPTY_COURIER,
  };
}

/**
 * Interactive OrderTracking card (preserving layout/UI without placeholder/fake details).
 */
export function OrderTracking({
  orderNumber = '—',
  placedOn = '',
  total = '',
  products = DEFAULT_PRODUCTS,
  steps = DEFAULT_STEPS,
  initialStep = 0,
  courier = EMPTY_COURIER,
  className,
}) {
  const [current, setCurrent] = useState(Math.min(initialStep, steps.length - 1));
  const [copied, setCopied] = useState(false);
  const last = steps.length - 1;
  const delivered = current === last;

  useEffect(() => {
    setCurrent(Math.min(initialStep, steps.length - 1));
  }, [orderNumber, initialStep, steps.length]);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1400);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    if (!orderNumber || orderNumber === '—') return;
    try {
      await navigator.clipboard?.writeText(`#${orderNumber}`);
    } catch {
      /* clipboard may be unavailable */
    }
    setCopied(true);
  };

  const statusTone = delivered
    ? 'bg-forest/10 text-forest'
    : current >= last - 1
      ? 'bg-amber-50 text-amber-700'
      : 'bg-terracotta/10 text-terracotta';

  return (
    <div
      className={cn(
        'w-full max-w-md rounded-3xl border border-sand bg-white p-5 shadow-sm',
        className
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5">
            <h3 className="font-serif text-lg font-bold tracking-tight text-ink">
              Order #{orderNumber}
            </h3>
            <button
              type="button"
              onClick={copy}
              aria-label={copied ? 'Order number copied' : 'Copy order number'}
              className="grid h-6 w-6 place-items-center rounded-md text-muted transition-colors hover:bg-cream hover:text-ink"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={copied ? 'y' : 'n'}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-forest" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
          {placedOn && <p className="text-xs text-muted">{placedOn}</p>}
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={steps[current]?.status}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
            className={cn(
              'flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold',
              statusTone
            )}
          >
            <span className="relative flex h-1.5 w-1.5">
              {!delivered && (
                <span className="absolute inset-0 animate-ping rounded-full bg-current opacity-60" />
              )}
              <span className="relative h-1.5 w-1.5 rounded-full bg-current" />
            </span>
            {steps[current]?.status}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* Products + ETA */}
      <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-sand bg-cream/70 p-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex -space-x-2 shrink-0">
            {products.slice(0, 3).map((p, i) => {
              const Icon = p.icon || Package;
              return (
                <motion.span
                  key={`${p.name}-${i}`}
                  title={p.name}
                  whileHover={{ y: -2, zIndex: 10 }}
                  style={{ zIndex: 3 - i }}
                  className={cn(
                    'relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br ring-2 ring-white',
                    p.tile || 'from-amber-100 to-amber-50 text-terracotta'
                  )}
                >
                  <Icon className="h-4 w-4" />
                </motion.span>
              );
            })}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-ink truncate">
              {products.length} item{products.length === 1 ? '' : 's'}
            </p>
            {total && <p className="text-[11px] tabular-nums text-muted">{total}</p>}
          </div>
        </div>
        <div className="text-right shrink-0">
          <p className="text-[11px] text-muted">Estimated delivery</p>
          <p className="text-sm font-semibold tracking-tight text-muted">—</p>
        </div>
      </div>

      {/* Timeline */}
      <div className="mt-4 flex items-center justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
          Tracking
        </p>
      </div>

      <ol className="relative mt-1" aria-label="Shipment progress">
        <span
          aria-hidden="true"
          className="absolute left-[9px] w-0.5 rounded-full bg-sand"
          style={{ top: ROW / 2, height: last * ROW }}
        />
        <motion.span
          aria-hidden="true"
          className="absolute left-[9px] w-0.5 origin-top rounded-full bg-forest"
          style={{ top: ROW / 2 }}
          initial={false}
          animate={{ height: current * ROW }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
        />
        {steps.map((s, i) => {
          const done = i < current || delivered;
          const isCurrent = i === current && !delivered;
          return (
            <li
              key={s.label}
              style={{ height: ROW }}
              aria-current={isCurrent ? 'step' : undefined}
              className="relative flex items-center gap-3"
            >
              <span className="relative grid h-5 w-5 shrink-0 place-items-center">
                {isCurrent && (
                  <motion.span
                    className="absolute inset-0 rounded-full bg-terracotta/30"
                    animate={{ scale: [1, 1.8], opacity: [0.7, 0] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
                  />
                )}
                <motion.span
                  initial={false}
                  animate={{ scale: isCurrent || done ? 1 : 0.65 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 24 }}
                  className={cn(
                    'relative grid h-5 w-5 place-items-center rounded-full border-2 transition-colors duration-300',
                    done
                      ? 'border-forest bg-forest'
                      : isCurrent
                        ? 'border-terracotta bg-white'
                        : 'border-sand bg-white'
                  )}
                >
                  {done && <Check className="h-2.5 w-2.5 text-white" strokeWidth={3.5} />}
                  {isCurrent && <span className="h-1.5 w-1.5 rounded-full bg-terracotta" />}
                </motion.span>
              </span>
              <div className="min-w-0 flex-1">
                <p
                  className={cn(
                    'truncate text-[13px] font-medium leading-tight',
                    done || isCurrent ? 'text-ink' : 'text-muted/70'
                  )}
                >
                  {s.label}
                </p>
                {s.location && (
                  <p className="truncate text-[11px] leading-tight text-muted">
                    {s.location}
                  </p>
                )}
              </div>
              <span
                className={cn(
                  'shrink-0 text-right text-[11px] tabular-nums',
                  done || isCurrent ? 'text-muted' : 'text-muted/50'
                )}
              >
                {done || isCurrent ? s.time : s.expected}
              </span>
            </li>
          );
        })}
      </ol>

      {/* Courier */}
      <div className="mt-3 flex items-center gap-3 border-t border-sand pt-3">
        {courier?.avatar ? (
          <img
            src={courier.avatar}
            alt={courier.name || 'Delivery partner'}
            className="h-9 w-9 rounded-full object-cover border border-sand shrink-0"
          />
        ) : (
          <div className="h-9 w-9 rounded-full bg-cream border border-sand flex items-center justify-center text-muted shrink-0">
            <User className="h-4 w-4" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-ink">
            {courier?.name || '—'}
          </p>
          <p className="truncate text-[11px] text-muted">
            {courier?.role || ''}
          </p>
        </div>
        <button
          type="button"
          disabled={!courier?.name}
          aria-label="Message delivery partner"
          className="grid h-9 w-9 place-items-center rounded-xl border border-sand text-muted disabled:opacity-40"
        >
          <MessageCircle className="h-4 w-4" />
        </button>
        <button
          type="button"
          disabled={!courier?.name}
          aria-label="Call delivery partner"
          className="grid h-9 w-9 place-items-center rounded-xl bg-terracotta/80 text-white disabled:opacity-40"
        >
          <Phone className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export default OrderTracking;
