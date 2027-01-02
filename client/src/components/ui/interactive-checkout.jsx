import { motion, AnimatePresence } from 'motion/react';
import { Minus, Plus, ShoppingCart, X, CreditCard } from 'lucide-react';
import NumberFlow from '@number-flow/react';

/**
 * InteractiveCheckout adapted from 21st.dev (@kokonutd) for MyCraft's
 * JS + Vite + Tailwind + motion/react + CartContext architecture.
 * Uses animated cart rows, NumberFlow currency counter, and quick-add craft picks.
 */
export function InteractiveCheckout({
  items = [],
  recommendedProducts = [],
  totalPrice = 0,
  onAdd,
  onUpdateQty,
  onRemove,
  labels = {},
  footerContent,
}) {
  const totalItems = items.reduce((sum, item) => sum + (item.qty || 1), 0);

  return (
    <div className="w-full grid gap-6 lg:grid-cols-3 items-start">
      {/* Left: Quick-Add Curated Crafts / Cart Items */}
      <div className="lg:col-span-2 space-y-5 min-w-0">
        {/* Current Cart Items with AnimatePresence */}
        <div className="space-y-3">
          {items.length === 0 ? (
            <div className="bg-white border border-sand rounded-2xl p-8 text-center space-y-2">
              <ShoppingCart className="w-10 h-10 text-sand mx-auto" />
              <p className="font-serif text-lg text-ink">
                {labels.empty || 'Your cart is empty.'}
              </p>
              <p className="text-xs text-muted">
                {labels.emptySub || 'Add handcrafted pieces below or browse the shop.'}
              </p>
            </div>
          ) : (
            <AnimatePresence initial={false} mode="popLayout">
              {items.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.2 }}
                  className="group bg-white border border-sand hover:border-terracotta/40 rounded-2xl p-4 flex flex-wrap sm:flex-nowrap items-center gap-3 sm:gap-4 transition-colors"
                >
                  <img
                    src={item.image || '/images/cobalt-vase.webp'}
                    alt={item.title}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover border border-sand shrink-0 bg-cream"
                  />
                  <div className="flex-1 min-w-[140px]">
                    <h3 className="font-serif text-base font-semibold text-ink truncate">
                      {item.title}
                    </h3>
                    <p className="text-xs text-muted truncate">{item.craft}</p>
                    <p className="text-sm font-bold text-ink mt-1">
                      ₹{Number(item.price || 0).toLocaleString('en-IN')}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-sand">
                    <div className="flex items-center gap-1.5">
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.94 }}
                        aria-label="Decrease quantity"
                        onClick={() => onUpdateQty?.(item.id, item.qty - 1)}
                        className="w-8 h-8 rounded-lg border border-sand bg-cream hover:bg-sand/50 flex items-center justify-center text-ink"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </motion.button>
                      <motion.span
                        layout
                        className="w-6 text-center text-sm font-semibold text-ink"
                      >
                        {item.qty}
                      </motion.span>
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.94 }}
                        aria-label="Increase quantity"
                        onClick={() => onUpdateQty?.(item.id, item.qty + 1)}
                        className="w-8 h-8 rounded-lg border border-sand bg-cream hover:bg-sand/50 flex items-center justify-center text-ink"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </motion.button>
                    </div>

                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.94 }}
                      aria-label="Remove item"
                      onClick={() => onRemove?.(item.id)}
                      className="p-2 rounded-lg text-red-600 hover:bg-red-50 transition shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>

        {/* Quick-Add Artisan Picks */}
        {recommendedProducts.length > 0 && (
          <div className="space-y-2.5 pt-2">
            <h2 className="font-serif text-lg font-bold text-ink">
              {labels.quickAddTitle || 'Quick Add Handcrafted Picks'}
            </h2>
            <div className="space-y-2.5">
              {recommendedProducts.map((prod) => {
                const pid = prod._id || prod.id;
                return (
                  <motion.div
                    key={pid}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="group p-3.5 rounded-2xl bg-white/95 border border-sand hover:border-terracotta/40 transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={prod.images?.ai || prod.images?.raw || '/images/cobalt-vase.webp'}
                        alt={prod.title}
                        loading="lazy"
                        decoding="async"
                        className="w-12 h-12 rounded-xl object-cover border border-sand shrink-0 bg-cream"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="text-sm font-semibold text-ink truncate">
                            {prod.title}
                          </h3>
                          <span className="px-2 py-0.5 text-[10px] rounded-full bg-cream border border-sand text-muted">
                            {prod.craft || prod.category}
                          </span>
                        </div>
                        <p className="text-xs text-terracotta font-semibold">
                          ₹{Number(prod.price?.total || 0).toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onAdd?.(prod, 1)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-terracotta/40 bg-white text-xs font-semibold text-terracotta hover:bg-terracotta hover:text-white transition shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {labels.add || 'Add'}
                    </button>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Right: Sticky Animated Checkout Summary & Shipping Form */}
      <motion.div
        initial={{ opacity: 0, x: 16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.25 }}
        className="bg-white border border-sand rounded-3xl p-5 sm:p-6 space-y-4 lg:sticky lg:top-24 shadow-sm"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-4 h-4 text-terracotta" />
            <h2 className="font-serif text-xl font-bold text-ink">
              {labels.checkoutTitle || 'Checkout'} ({totalItems})
            </h2>
          </div>
          <CreditCard className="w-4 h-4 text-muted" />
        </div>

        {/* Animated Mini Cart Preview */}
        {items.length > 0 && (
          <div
            data-lenis-prevent
            className="max-h-44 overflow-y-auto space-y-2 pr-1"
          >
            <AnimatePresence initial={false} mode="popLayout">
              {items.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  className="flex items-center justify-between gap-2 p-2 rounded-xl bg-cream/70 border border-sand/70 text-xs"
                >
                  <span className="font-medium text-ink truncate flex-1">
                    {item.title} × {item.qty}
                  </span>
                  <span className="font-semibold text-ink shrink-0">
                    ₹{(item.price * item.qty).toLocaleString('en-IN')}
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Animated Total via NumberFlow */}
        <div className="flex items-center justify-between py-2.5 border-y border-sand text-sm">
          <span className="text-muted font-medium">
            {labels.total || 'Order Total'}
          </span>
          <span className="text-lg font-bold text-ink tabular-nums">
            <NumberFlow
              value={totalPrice}
              locales="en-IN"
              format={{
                style: 'currency',
                currency: 'INR',
                maximumFractionDigits: 0,
              }}
            />
          </span>
        </div>

        {footerContent}
      </motion.div>
    </div>
  );
}

export default InteractiveCheckout;
