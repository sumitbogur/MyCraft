import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import api from '../api/api';
import mockProducts from '../mock/products.json';
import { useCart } from '../context/CartContext';
import { useAuthLang } from '../context/AuthLangContext';
import { translateTerm } from '../i18n/catalogTranslations';
import { formatINR } from '../utils/orderStatus';
import OrderSummary from '../components/features/orders/OrderSummary';
import EmptyState from '../components/features/orders/EmptyState';

/**
 * Dedicated Cart page (/cart).
 * Shows cart items + sticky order summary only.
 * "Handcrafted picks for you" sits below as a horizontal scroll row.
 */
function Cart() {
  const { items, addToCart, updateQty, removeFromCart, cartCount, cartTotal } = useCart();
  const { t, lang } = useAuthLang();

  const [picks, setPicks] = useState(mockProducts.slice(0, 6));
  const [recentlyAddedId, setRecentlyAddedId] = useState(null);

  useEffect(() => {
    api
      .get('/products', { skipLoader: true })
      .then(({ data }) => {
        if (Array.isArray(data) && data.length > 0) {
          setPicks(data.slice(0, 8));
        }
      })
      .catch(() => {
        // Keep fallback picks quietly
      });
  }, []);

  const handleQuickAdd = (product) => {
    const pid = product._id || product.id;
    addToCart(product, 1);
    setRecentlyAddedId(pid);
    setTimeout(() => {
      setRecentlyAddedId((curr) => (curr === pid ? null : curr));
    }, 1200);
  };

  const summaryLabels = {
    title: t.summaryTitle,
    subtotal: t.summarySubtotal,
    shipping: t.summaryShipping,
    free: t.summaryFree,
    total: t.summaryTotal,
  };

  return (
    <div className="relative min-h-[100dvh] overflow-x-clip">
      {/* Subtle mandala backdrop (kept low opacity for crisp text) */}
      <img
        src="/images/bg-cart-mandala.webp"
        alt=""
        aria-hidden="true"
        decoding="async"
        className="pointer-events-none select-none fixed inset-0 w-full h-full object-cover opacity-[0.10] z-0"
      />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-12">
        {/* Page Heading */}
        <header className="space-y-1">
          <div className="flex flex-wrap items-baseline gap-2.5">
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink leading-tight">
              {t.cartTitle}
            </h1>
            {cartCount > 0 && (
              <span className="text-sm font-medium text-muted num-lining">
                ({cartCount} {cartCount === 1 ? t.cartItemSingular : t.cartItemPlural})
              </span>
            )}
          </div>
          <p className="text-sm text-muted leading-relaxed">{t.cartSub}</p>
        </header>

        {/* Cart Content or Empty State */}
        {items.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title={t.cartEmptyTitle}
            description={t.cartEmptySub}
            actionLabel={t.cartExploreBtn}
            actionTo="/shop"
          />
        ) : (
          <div className="grid gap-6 lg:gap-8 lg:grid-cols-3 items-start">
            {/* Left: Cart Items */}
            <div className="lg:col-span-2 space-y-3 min-w-0">
              <AnimatePresence initial={false} mode="popLayout">
                {items.map((item) => {
                  const displayTitle = translateTerm(item.title, lang);
                  const displayCraft = item.craft ? translateTerm(item.craft, lang) : '';

                  return (
                    <motion.article
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.2 }}
                      className="rounded-2xl border border-sand bg-white p-4 shadow-sm flex flex-wrap sm:flex-nowrap items-center gap-4"
                    >
                      <Link to={`/product/${item.id}`} className="shrink-0">
                        <img
                          src={item.image || '/images/cobalt-vase.webp'}
                          alt={displayTitle}
                          loading="lazy"
                          decoding="async"
                          className="h-20 w-20 sm:h-24 sm:w-24 rounded-xl border border-sand bg-cream object-cover"
                        />
                      </Link>

                      <div className="min-w-[140px] flex-1 space-y-1">
                        <Link
                          to={`/product/${item.id}`}
                          className="font-serif text-base sm:text-lg font-semibold text-ink hover:text-terracotta transition line-clamp-1 leading-snug"
                        >
                          {displayTitle}
                        </Link>
                        {item.artisanName && (
                          <p className="text-xs text-muted truncate">
                            {t.cartByArtisan} {translateTerm(item.artisanName, lang)}
                          </p>
                        )}
                        {displayCraft && (
                          <p className="text-xs font-medium text-terracotta truncate capitalize">
                            {displayCraft}
                          </p>
                        )}
                        <p className="text-xs text-muted num-lining">
                          {formatINR(item.price)} {t.cartEach}
                        </p>
                      </div>

                      <div className="w-full sm:w-auto flex items-center justify-between sm:flex-col sm:items-end gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-sand">
                        <p className="text-base font-bold text-ink num-lining order-2 sm:order-1">
                          {formatINR(item.price * item.qty)}
                        </p>

                        <div className="flex items-center gap-2 order-1 sm:order-2">
                          <div className="inline-flex items-center rounded-full border border-sand bg-cream p-0.5">
                            <button
                              type="button"
                              aria-label={t.cartQtyDecrease}
                              onClick={() => updateQty(item.id, item.qty - 1)}
                              className="flex h-7 w-7 items-center justify-center rounded-full text-ink hover:bg-white transition"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-7 text-center text-xs font-bold text-ink num-lining">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              aria-label={t.cartQtyIncrease}
                              onClick={() => updateQty(item.id, item.qty + 1)}
                              className="flex h-7 w-7 items-center justify-center rounded-full text-ink hover:bg-white transition"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeFromCart(item.id)}
                            aria-label={t.cartRemove}
                            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 transition"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">{t.cartRemove}</span>
                          </button>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </div>

            {/* Right: Sticky Order Summary */}
            <OrderSummary
              items={items}
              subtotal={cartTotal}
              shipping={0}
              total={cartTotal}
              labels={summaryLabels}
              className="lg:sticky lg:top-24"
              action={
                <Link
                  to="/checkout"
                  className="flex w-full items-center justify-center rounded-full bg-terracotta px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
                >
                  {t.cartProceedBtn}
                </Link>
              }
            />
          </div>
        )}

        {/* Below Cart: Handcrafted Picks Horizontal Scroll Row */}
        {picks.length > 0 && (
          <section className="space-y-4 pt-4 border-t border-sand/80">
            <h2 className="font-serif text-2xl font-bold text-ink leading-snug">
              {t.cartPicksTitle}
            </h2>
            <div className="flex gap-4 overflow-x-auto pb-3 snap-x snap-mandatory -mx-4 px-4 sm:mx-0 sm:px-0">
              {picks.map((product) => {
                const pid = product._id || product.id;
                const isAdded = recentlyAddedId === pid;
                const title = translateTerm(product.title, lang);
                const craft = translateTerm(product.craft || product.category, lang);

                return (
                  <article
                    key={pid}
                    className="snap-start shrink-0 w-60 sm:w-64 rounded-2xl border border-sand bg-white overflow-hidden shadow-sm flex flex-col"
                  >
                    <Link to={`/product/${pid}`} className="aspect-[4/3] bg-cream overflow-hidden block">
                      <img
                        src={product.images?.ai || product.images?.raw || '/images/cobalt-vase.webp'}
                        alt={title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover hover:scale-105 transition-transform duration-300"
                      />
                    </Link>
                    <div className="p-3.5 flex flex-1 flex-col gap-2">
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium text-terracotta truncate capitalize">
                          {craft}
                        </p>
                        <Link
                          to={`/product/${pid}`}
                          className="font-serif text-sm font-semibold text-ink line-clamp-1 hover:text-terracotta"
                        >
                          {title}
                        </Link>
                      </div>
                      <div className="mt-auto flex items-center justify-between gap-2 pt-2 border-t border-sand">
                        <span className="text-sm font-bold text-ink num-lining">
                          {formatINR(product.price?.total)}
                        </span>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.94 }}
                          onClick={() => handleQuickAdd(product)}
                          className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                            isAdded
                              ? 'border-forest bg-forest text-white'
                              : 'border-terracotta/40 bg-white text-terracotta hover:bg-terracotta hover:text-white'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="h-3.5 w-3.5" /> {t.cartAddedBtn}
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5" /> {t.cartAddBtn}
                            </>
                          )}
                        </motion.button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default Cart;
