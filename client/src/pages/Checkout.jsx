import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Banknote, CreditCard, ShieldCheck, Smartphone, Loader2 } from 'lucide-react';
import api from '../api/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useAuthLang } from '../context/AuthLangContext';
import { translateTerm } from '../i18n/catalogTranslations';
import { formatINR } from '../utils/orderStatus';
import Stepper from '../components/features/orders/Stepper';
import AddressForm, { validateAddress } from '../components/features/orders/AddressForm';
import OrderSummary from '../components/features/orders/OrderSummary';
import EmptyState from '../components/features/orders/EmptyState';

/**
 * 3-step Checkout page (/checkout): Address -> Payment -> Review.
 * Keeps existing mock payment gateway backend logic untouched.
 */
function Checkout() {
  const { items, clearCart, syncPrices, cartTotal } = useCart();
  const { user, artisan } = useAuth();
  const { t, lang } = useAuthLang();
  const navigate = useNavigate();
  const location = useLocation();

  const [step, setStep] = useState(0);
  const [address, setAddress] = useState({
    fullName: '',
    phone: '',
    line1: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [addressErrors, setAddressErrors] = useState({});
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [priceNotice, setPriceNotice] = useState('');

  // Autofill only real saved profile details (never hardcoded test data)
  useEffect(() => {
    if (!user && !artisan) return;
    setAddress((prev) => ({
      fullName: prev.fullName || user?.name || '',
      phone: prev.phone || (user?.mobileNumber ? String(user.mobileNumber).replace(/\D/g, '').slice(-10) : ''),
      line1: prev.line1 || artisan?.village || '',
      city: prev.city || artisan?.city || artisan?.district || '',
      state: prev.state || artisan?.state || '',
      pincode: prev.pincode || artisan?.pincode || '',
    }));
  }, [user, artisan]);

  const stepLabels = [
    t.checkoutStepAddress,
    t.checkoutStepPayment,
    t.checkoutStepReview,
  ];

  const paymentOptions = [
    { id: 'upi', title: t.payUpiTitle, desc: t.payUpiDesc, icon: Smartphone },
    { id: 'card', title: t.payCardTitle, desc: t.payCardDesc, icon: CreditCard },
    { id: 'cod', title: t.payCodTitle, desc: t.payCodDesc, icon: Banknote },
  ];

  const selectedPayment =
    paymentOptions.find((opt) => opt.id === paymentMethod) || paymentOptions[0];

  const summaryLabels = {
    title: t.summaryTitle,
    subtotal: t.summarySubtotal,
    shipping: t.summaryShipping,
    free: t.summaryFree,
    total: t.summaryTotal,
    toggleShow: t.summaryToggleShow,
    toggleHide: t.summaryToggleHide,
  };

  const handleNextFromAddress = () => {
    const errs = validateAddress(address, t);
    setAddressErrors(errs);
    if (Object.keys(errs).length > 0) return;
    setError('');
    setStep(1);
  };

  const handlePlaceOrder = async () => {
    if (!user) {
      navigate('/auth/customer/login', { state: { from: location } });
      return;
    }

    const errs = validateAddress(address, t);
    if (Object.keys(errs).length > 0) {
      setAddressErrors(errs);
      setStep(0);
      return;
    }

    setError('');
    setPriceNotice('');
    setSubmitting(true);

    try {
      const payload = {
        items: items.map((i) => ({
          productId: i.id,
          qty: i.qty,
          expectedPrice: i.price,
        })),
        address,
      };
      const { data } = await api.post('/orders', payload);
      clearCart();
      navigate(`/order-success/${data._id}`, {
        replace: true,
        state: {
          order: data,
          paymentMethodLabel: selectedPayment.title,
          artisanName: items.find((i) => i.artisanName)?.artisanName || '',
        },
      });
    } catch (err) {
      if (err.response?.status === 409 && err.response?.data?.priceChanged) {
        syncPrices(err.response.data.updatedPrices);
        setPriceNotice(
          `${t.checkoutPriceUpdated} (${formatINR(err.response.data.newTotal)})`
        );
      } else {
        setError(
          err.response?.data?.message ||
            t.checkoutEmptyMsg
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-[100dvh] overflow-x-clip">
      <img
        src="/images/bg-cart-mandala.webp"
        alt=""
        aria-hidden="true"
        decoding="async"
        className="pointer-events-none select-none fixed inset-0 w-full h-full object-cover opacity-[0.10] z-0"
      />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        {/* Header */}
        <header className="space-y-2">
          <Link
            to="/cart"
            className="inline-flex items-center text-xs font-semibold text-terracotta hover:underline"
          >
            {t.checkoutBackToCart}
          </Link>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink leading-tight">
            {t.checkoutTitle}
          </h1>
          <p className="text-sm text-muted leading-relaxed">{t.checkoutSub}</p>
        </header>

        {items.length === 0 ? (
          <EmptyState
            title={t.cartEmptyTitle}
            description={t.checkoutEmptyMsg}
            actionLabel={t.cartExploreBtn}
            actionTo="/shop"
          />
        ) : (
          <>
            {/* 3-Step Progress Stepper */}
            <div className="rounded-3xl border border-sand bg-white p-5 sm:p-6 shadow-sm">
              <Stepper
                steps={stepLabels}
                currentStep={step}
                onStepClick={(idx) => setStep(idx)}
              />
            </div>

            {priceNotice && (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm font-medium text-amber-900">
                {priceNotice}
              </div>
            )}

            {error && (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* Mobile Collapsible Summary */}
            <div className="lg:hidden">
              <OrderSummary
                items={items}
                subtotal={cartTotal}
                shipping={0}
                total={cartTotal}
                labels={summaryLabels}
                showItemsPreview
                collapsibleOnMobile
              />
            </div>

            <div className="grid gap-6 lg:gap-8 lg:grid-cols-3 items-start">
              {/* Main Step Panel */}
              <div className="lg:col-span-2 min-w-0">
                <AnimatePresence mode="wait">
                  <motion.section
                    key={step}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="rounded-3xl border border-sand bg-white p-5 sm:p-7 shadow-sm space-y-6"
                  >
                    {/* Step 1: Address */}
                    {step === 0 && (
                      <>
                        <h2 className="font-serif text-2xl font-bold text-ink leading-snug">
                          {t.checkoutStepAddress}
                        </h2>
                        <AddressForm
                          address={address}
                          errors={addressErrors}
                          onChange={(next) => {
                            setAddress(next);
                            if (Object.keys(addressErrors).length > 0) {
                              setAddressErrors({});
                            }
                          }}
                          t={t}
                        />
                        <div className="flex justify-end pt-2">
                          <button
                            type="button"
                            onClick={handleNextFromAddress}
                            className="w-full sm:w-auto rounded-full bg-terracotta px-7 py-3 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
                          >
                            {t.checkoutContinuePayment}
                          </button>
                        </div>
                      </>
                    )}

                    {/* Step 2: Payment */}
                    {step === 1 && (
                      <>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <h2 className="font-serif text-2xl font-bold text-ink leading-snug">
                            {t.payTitle}
                          </h2>
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-forest/25 bg-forest/10 px-3 py-1 text-xs font-semibold text-forest leading-snug">
                            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                            {t.payDemoBadge}
                          </span>
                        </div>

                        <p className="text-xs text-muted bg-cream border border-sand rounded-2xl p-3.5 leading-relaxed">
                          {t.payDemoNote}
                        </p>

                        <div className="grid gap-3">
                          {paymentOptions.map((opt) => {
                            const Icon = opt.icon;
                            const isActive = paymentMethod === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => setPaymentMethod(opt.id)}
                                aria-pressed={isActive}
                                className={`w-full text-left rounded-2xl border p-4 flex items-center gap-4 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta ${
                                  isActive
                                    ? 'border-terracotta bg-terracotta/5 ring-1 ring-terracotta/25'
                                    : 'border-sand bg-white hover:border-terracotta/40'
                                }`}
                              >
                                <span
                                  className={`flex h-11 w-11 items-center justify-center rounded-xl shrink-0 ${
                                    isActive
                                      ? 'bg-terracotta text-white'
                                      : 'bg-cream text-terracotta'
                                  }`}
                                >
                                  <Icon className="h-5 w-5" />
                                </span>
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-semibold text-ink leading-snug">
                                    {opt.title}
                                  </p>
                                  <p className="text-xs text-muted leading-relaxed">
                                    {opt.desc}
                                  </p>
                                </div>
                                <span
                                  className={`h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                    isActive ? 'border-terracotta' : 'border-sand'
                                  }`}
                                >
                                  {isActive && (
                                    <span className="h-2.5 w-2.5 rounded-full bg-terracotta" />
                                  )}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-2">
                          <button
                            type="button"
                            onClick={() => setStep(0)}
                            className="rounded-full border border-sand bg-white px-6 py-2.5 text-sm font-semibold text-ink hover:bg-cream transition"
                          >
                            {t.checkoutBack}
                          </button>
                          <button
                            type="button"
                            onClick={() => setStep(2)}
                            className="rounded-full bg-terracotta px-7 py-3 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
                          >
                            {t.checkoutContinueReview}
                          </button>
                        </div>
                      </>
                    )}

                    {/* Step 3: Review */}
                    {step === 2 && (
                      <>
                        <h2 className="font-serif text-2xl font-bold text-ink leading-snug">
                          {t.reviewTitle}
                        </h2>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div className="rounded-2xl border border-sand bg-cream/60 p-4 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                                {t.reviewShippingTo}
                              </h3>
                              <button
                                type="button"
                                onClick={() => setStep(0)}
                                className="text-xs font-semibold text-terracotta hover:underline"
                              >
                                {t.reviewEdit}
                              </button>
                            </div>
                            <p className="text-sm font-semibold text-ink">{address.fullName}</p>
                            <p className="text-xs text-muted leading-relaxed break-words">
                              {address.line1}, {address.city}, {address.state}{' '}
                              <span className="num-lining">{address.pincode}</span>
                            </p>
                            <p className="text-xs text-muted num-lining">{address.phone}</p>
                          </div>

                          <div className="rounded-2xl border border-sand bg-cream/60 p-4 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                                {t.reviewPaymentMethod}
                              </h3>
                              <button
                                type="button"
                                onClick={() => setStep(1)}
                                className="text-xs font-semibold text-terracotta hover:underline"
                              >
                                {t.reviewEdit}
                              </button>
                            </div>
                            <p className="text-sm font-semibold text-ink">
                              {selectedPayment.title}
                            </p>
                            <span className="inline-block rounded-full border border-forest/25 bg-forest/10 px-2.5 py-0.5 text-[11px] font-semibold text-forest">
                              {t.payDemoBadge}
                            </span>
                          </div>
                        </div>

                        <div className="space-y-2.5">
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                            {t.reviewItemsTitle}
                          </h3>
                          <ul className="divide-y divide-sand rounded-2xl border border-sand bg-white">
                            {items.map((item) => (
                              <li key={item.id} className="flex items-center gap-3.5 p-3.5 text-sm">
                                <img
                                  src={item.image || '/images/cobalt-vase.webp'}
                                  alt={translateTerm(item.title, lang)}
                                  className="h-12 w-12 rounded-xl border border-sand bg-cream object-cover shrink-0"
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="font-semibold text-ink truncate">
                                    {translateTerm(item.title, lang)}
                                  </p>
                                  <p className="text-xs text-muted num-lining">× {item.qty}</p>
                                </div>
                                <span className="font-bold text-ink num-lining shrink-0">
                                  {formatINR(item.price * item.qty)}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {!user && (
                          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 flex flex-wrap items-center justify-between gap-3">
                            <p className="text-xs sm:text-sm font-medium text-amber-900">
                              {t.checkoutLoginRequired}
                            </p>
                            <Link
                              to="/auth/customer/login"
                              state={{ from: location }}
                              className="rounded-full bg-terracotta px-5 py-2 text-xs font-semibold text-white hover:opacity-90 transition shrink-0"
                            >
                              {t.checkoutLoginBtn}
                            </Link>
                          </div>
                        )}

                        <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-2">
                          <button
                            type="button"
                            onClick={() => setStep(1)}
                            className="rounded-full border border-sand bg-white px-6 py-2.5 text-sm font-semibold text-ink hover:bg-cream transition"
                          >
                            {t.checkoutBack}
                          </button>

                          <button
                            type="button"
                            disabled={submitting || !user}
                            onClick={handlePlaceOrder}
                            className="inline-flex items-center justify-center gap-2 rounded-full bg-terracotta px-8 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
                          >
                            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                            <span>
                              {submitting
                                ? t.checkoutPlacingOrder
                                : `${t.checkoutPlaceOrder} • ${formatINR(cartTotal)}`}
                            </span>
                          </button>
                        </div>
                      </>
                    )}
                  </motion.section>
                </AnimatePresence>
              </div>

              {/* Desktop Sticky Summary */}
              <div className="hidden lg:block">
                <OrderSummary
                  items={items}
                  subtotal={cartTotal}
                  shipping={0}
                  total={cartTotal}
                  labels={summaryLabels}
                  showItemsPreview
                  className="sticky top-24"
                />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Checkout;
