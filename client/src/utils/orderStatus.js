/**
 * Centralized mapping of raw order & payment statuses to customer-friendly,
 * localized labels (en / kn / hi) and Tailwind colour tokens.
 * Never expose raw database enum strings like PLACED or PAID_MOCK in the UI.
 */

export const ORDER_STATUS_META = {
  placed: {
    stepIndex: 0,
    category: 'in_progress',
    badgeClass: 'bg-terracotta/10 text-terracotta border-terracotta/25',
    dotClass: 'bg-terracotta',
    label: {
      en: 'Order placed',
      kn: 'ಆರ್ಡರ್ ಆಗಿದೆ',
      hi: 'ऑर्डर हो गया',
    },
  },
  packed: {
    stepIndex: 1,
    category: 'in_progress',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-600',
    label: {
      en: 'Packed',
      kn: 'ಪ್ಯಾಕ್ ಆಗಿದೆ',
      hi: 'पैक हो गया',
    },
  },
  shipped: {
    stepIndex: 2,
    category: 'in_progress',
    badgeClass: 'bg-indigo/10 text-indigo border-indigo/20',
    dotClass: 'bg-indigo',
    label: {
      en: 'Shipped',
      kn: 'ಕಳುಹಿಸಲಾಗಿದೆ',
      hi: 'भेज दिया गया',
    },
  },
  out_for_delivery: {
    stepIndex: 3,
    category: 'in_progress',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-600',
    label: {
      en: 'Out for delivery',
      kn: 'ವಿತರಣೆಗೆ ಹೊರಟಿದೆ',
      hi: 'डिलीवरी के लिए निकला',
    },
  },
  delivered: {
    stepIndex: 4,
    category: 'delivered',
    badgeClass: 'bg-forest/10 text-forest border-forest/25',
    dotClass: 'bg-forest',
    label: {
      en: 'Delivered',
      kn: 'ತಲುಪಿಸಲಾಗಿದೆ',
      hi: 'डिलीवर हो गया',
    },
  },
  cancelled: {
    stepIndex: -1,
    category: 'cancelled',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    dotClass: 'bg-red-600',
    label: {
      en: 'Cancelled',
      kn: 'ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ',
      hi: 'रद्द कर दिया गया',
    },
  },
};

export const PAYMENT_STATUS_META = {
  paid_mock: {
    badgeClass: 'bg-forest/10 text-forest border-forest/25',
    label: {
      en: 'Paid (demo)',
      kn: 'ಪಾವತಿಸಲಾಗಿದೆ (ಡೆಮೊ)',
      hi: 'भुगतान हुआ (डेमो)',
    },
  },
  paid: {
    badgeClass: 'bg-forest/10 text-forest border-forest/25',
    label: {
      en: 'Paid',
      kn: 'ಪಾವತಿಸಲಾಗಿದೆ',
      hi: 'भुगतान सफल',
    },
  },
  pending: {
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    label: {
      en: 'Payment pending',
      kn: 'ಪಾವತಿ ಬಾಕಿ',
      hi: 'भुगतान लंबित',
    },
  },
};

export const TIMELINE_KEYS = [
  'placed',
  'packed',
  'shipped',
  'out_for_delivery',
  'delivered',
];

export function getOrderStatusMeta(status) {
  const key = String(status || 'placed').toLowerCase();
  return ORDER_STATUS_META[key] || ORDER_STATUS_META.placed;
}

export function getOrderStatusLabel(status, lang = 'en') {
  const meta = getOrderStatusMeta(status);
  return meta.label[lang] || meta.label.en;
}

export function getPaymentStatusMeta(paymentStatus) {
  const key = String(paymentStatus || 'pending').toLowerCase();
  return PAYMENT_STATUS_META[key] || PAYMENT_STATUS_META.pending;
}

export function getPaymentStatusLabel(paymentStatus, lang = 'en') {
  const meta = getPaymentStatusMeta(paymentStatus);
  return meta.label[lang] || meta.label.en;
}

export function getOrderFilterCategory(status) {
  return getOrderStatusMeta(status).category;
}

/**
 * Formats an order ID into a crisp, uppercase short code (e.g. #2DB7E2).
 */
export function formatOrderId(id) {
  if (!id) return '';
  const clean = String(id).trim();
  const short = clean.length > 6 ? clean.slice(-6) : clean;
  return `#${short.toUpperCase()}`;
}

/**
 * Formats an INR currency amount with lining/tabular digits.
 */
export function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

export function formatOrderDate(dateValue, lang = 'en') {
  if (!dateValue) return '';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '';
  const locale = lang === 'kn' ? 'kn-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
  return d.toLocaleDateString(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatOrderDateTime(dateValue, lang = 'en') {
  if (!dateValue) return '';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '';
  const locale = lang === 'kn' ? 'kn-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
  return d.toLocaleString(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/**
 * Extracts artisan display name if populated on an order item or product.
 */
export function getFirstArtisanName(order) {
  const items = Array.isArray(order?.items) ? order.items : [];
  for (const item of items) {
    const prod = item?.productId;
    if (prod && typeof prod === 'object') {
      if (typeof prod.artisanId === 'object' && prod.artisanId?.displayName) {
        return prod.artisanId.displayName;
      }
      if (prod.artisanName) return prod.artisanName;
    }
    if (item?.artisanName) return item.artisanName;
  }
  return '';
}

export const CANCEL_WINDOW_MS = 2 * 24 * 60 * 60 * 1000;

/**
 * Returns true if the customer is still allowed to cancel this order
 * (within 2 days / 48 hours of placement, and not delivered or already cancelled).
 */
export function canCancelOrder(order) {
  if (!order || !order.createdAt) return false;
  const status = String(order.status || '').toLowerCase();
  if (status === 'cancelled' || status === 'delivered') return false;
  const createdMs = new Date(order.createdAt).getTime();
  if (Number.isNaN(createdMs)) return false;
  return Date.now() - createdMs <= CANCEL_WINDOW_MS;
}

/**
 * Returns remaining whole hours inside the 2-day cancellation window (0 if expired).
 */
export function getCancelHoursRemaining(order) {
  if (!order?.createdAt) return 0;
  const createdMs = new Date(order.createdAt).getTime();
  if (Number.isNaN(createdMs)) return 0;
  const remainingMs = CANCEL_WINDOW_MS - (Date.now() - createdMs);
  return Math.max(0, Math.ceil(remainingMs / (60 * 60 * 1000)));
}

/**
 * Extracts contact info only if real courier/artisan contact data exists on the order.
 */
export function getOrderContact(order) {
  const c = order?.courier || order?.artisanContact;
  if (c && (c.name || c.phone)) return c;
  return null;
}
