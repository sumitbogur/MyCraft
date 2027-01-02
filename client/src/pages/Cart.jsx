import { useEffect, useState } from 'react';
import api from '../api/api';
import mockProducts from '../mock/products.json';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useAuthLang } from '../context/AuthLangContext';
import InteractiveHoverButton from '../components/ui/interactive-hover-button';
import { InteractiveCheckout } from '../components/ui/interactive-checkout';
import { OrderTracking, orderToTrackingProps } from '../components/ui/order-tracking';

function Cart() {
  const { items, addToCart, updateQty, removeFromCart, clearCart, syncPrices, cartTotal } = useCart();
  const { user } = useAuth();
  const { t, lang } = useAuthLang();

  const [address, setAddress] = useState({
    fullName: user?.name || '',
    phone: '',
    line1: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [recommended, setRecommended] = useState(mockProducts.slice(0, 3));
  const [orders, setOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [priceNotice, setPriceNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadOrders = async () => {
    if (!user) return;
    try {
      const { data } = await api.get('/orders/mine');
      setOrders(data);
    } catch {
      // Ignore if DB not connected yet
    }
  };

  useEffect(() => {
    if (user && !address.fullName) {
      setAddress((prev) => ({ ...prev, fullName: user.name }));
    }
    loadOrders();
  }, [user]);

  useEffect(() => {
    api
      .get('/products', { skipLoader: true })
      .then(({ data }) => {
        if (Array.isArray(data) && data.length > 0) {
          setRecommended(data.slice(0, 3));
        }
      })
      .catch(() => {});
  }, []);

  const handleCheckout = async (e) => {
    e.preventDefault();
    setError('');
    setPriceNotice('');
    setSubmitting(true);

    try {
      const payload = {
        items: items.map((i) => ({ productId: i.id, qty: i.qty, expectedPrice: i.price })),
        address,
      };
      const { data } = await api.post('/orders', payload);
      setPlacedOrder(data);
      clearCart();
      await loadOrders();
    } catch (err) {
      if (err.response?.status === 409 && err.response?.data?.priceChanged) {
        syncPrices(err.response.data.updatedPrices);
        setPriceNotice(
          `${t.cartPriceUpdatedMsg} (₹${Number(err.response.data.newTotal).toLocaleString('en-IN')})`
        );
      } else {
        setError(
          err.response?.data?.message ||
            'Could not place order. Make sure you are logged in and MongoDB is connected.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const labels =
    lang === 'kn'
      ? {
          empty: 'ನಿಮ್ಮ ಕಾರ್ಟ್ ಖಾಲಿಯಾಗಿದೆ.',
          emptySub: 'ಕೆಳಗಿನ ಕರಕುಶಲ ವಸ್ತುಗಳನ್ನು ಸೇರಿಸಿ ಅಥವಾ ಅಂಗಡಿಯನ್ನು ನೋಡಿ.',
          quickAddTitle: 'ತ್ವರಿತವಾಗಿ ಕಲೆಗಳನ್ನು ಸೇರಿಸಿ',
          add: 'ಸೇರಿಸಿ',
          checkoutTitle: 'ಚೆಕ್‌ಔಟ್',
          total: 'ಒಟ್ಟು ಮೊತ್ತ',
        }
      : lang === 'hi'
      ? {
          empty: 'आपका कार्ट खाली है।',
          emptySub: 'नीचे दिए गए हस्तशिल्प जोड़ें या दुकान देखें।',
          quickAddTitle: 'झटपट हस्तशिल्प जोड़ें',
          add: 'जोड़ें',
          checkoutTitle: 'चेकआउट',
          total: 'कुल राशि',
        }
      : {
          empty: 'Your cart is empty.',
          emptySub: 'Add handcrafted pieces below or browse the shop.',
          quickAddTitle: 'Quick Add Handcrafted Picks',
          add: 'Add',
          checkoutTitle: 'Shipping & Checkout',
          total: 'Order Total',
        };

  return (
    <div className="relative min-h-[100dvh] overflow-x-clip">
      <img
        src="/images/bg-cart-mandala.webp"
        alt=""
        aria-hidden="true"
        decoding="async"
        className="pointer-events-none select-none fixed inset-0 w-full h-full object-cover opacity-[0.22] z-0"
      />
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
        <div>
          <h1 className="font-serif text-3xl font-bold text-ink">
            {t.cartTitle}
          </h1>
          <p className="text-sm text-muted mt-1">{t.cartSub}</p>
        </div>

        {placedOrder && (
          <div className="grid gap-6 lg:grid-cols-5 items-start">
            <div className="lg:col-span-3 p-5 rounded-2xl bg-forest/10 border border-forest/30 space-y-1">
              <p className="font-semibold text-forest">
                ✓ Order Confirmed! (Mock Payment: Paid)
              </p>
              <p className="text-xs text-ink">
                Order ID: <strong>{placedOrder._id}</strong> • Total:{' '}
                <strong>₹{placedOrder.totalAmount.toLocaleString('en-IN')}</strong>
              </p>
            </div>
            <div className="lg:col-span-2 flex justify-center lg:justify-end">
              <OrderTracking {...orderToTrackingProps(placedOrder, lang)} />
            </div>
          </div>
        )}

        {priceNotice && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-sm text-amber-900 font-medium">
            {priceNotice}
          </div>
        )}

        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Interactive Checkout (Cart items + Quick-add + Animated NumberFlow total + Shipping form) */}
        <InteractiveCheckout
          items={items}
          recommendedProducts={recommended}
          totalPrice={cartTotal}
          onAdd={addToCart}
          onUpdateQty={updateQty}
          onRemove={removeFromCart}
          labels={labels}
          footerContent={
            !user ? (
              <div className="space-y-3 text-sm">
                <p className="text-muted">Please log in to place your order.</p>
                <InteractiveHoverButton
                  to="/auth/role-selection"
                  text="Login to Checkout"
                  className="w-full"
                />
              </div>
            ) : (
              <form onSubmit={handleCheckout} className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={address.fullName}
                  onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone Number"
                  value={address.phone}
                  onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Address Line"
                  value={address.line1}
                  onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="City"
                    value={address.city}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-sand bg-cream text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="State"
                    value={address.state}
                    onChange={(e) => setAddress({ ...address, state: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-sand bg-cream text-sm"
                  />
                </div>
                <input
                  type="text"
                  required
                  placeholder="Pincode"
                  value={address.pincode}
                  onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm"
                />

                <InteractiveHoverButton
                  type="submit"
                  disabled={submitting || items.length === 0}
                  text={submitting ? 'Placing Order...' : 'Pay (Mock) & Place Order'}
                  className="w-full py-3"
                />
              </form>
            )
          }
        />

        {/* Order History + Live Order Tracking */}
        {user && (
          <div className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-ink">
              My Orders ({orders.length})
            </h2>
            {orders.length === 0 ? (
              <p className="text-sm text-muted">You have not placed any orders yet.</p>
            ) : (
              <div className="grid gap-6 lg:grid-cols-5 items-start">
                <div className="lg:col-span-3 space-y-3">
                  {orders.map((order) => {
                    const isSelected = (selectedOrderId || orders[0]?._id) === order._id;
                    return (
                      <button
                        key={order._id}
                        type="button"
                        onClick={() => setSelectedOrderId(order._id)}
                        className={`w-full text-left bg-white border rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 transition ${
                          isSelected ? 'border-terracotta ring-1 ring-terracotta/30' : 'border-sand hover:border-terracotta/40'
                        }`}
                      >
                        <div className="space-y-1">
                          <p className="text-xs text-muted">
                            Order #{order._id.slice(-6).toUpperCase()} •{' '}
                            {new Date(order.createdAt).toLocaleDateString('en-IN')}
                          </p>
                          <p className="text-sm font-semibold text-ink">
                            {order.items
                              .map((i) => `${i.productId?.title || 'Craft'} × ${i.qty}`)
                              .join(', ')}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-base font-bold text-ink">
                            ₹{order.totalAmount.toLocaleString('en-IN')}
                          </p>
                          <span className="text-xs font-semibold uppercase px-2.5 py-0.5 rounded-full bg-forest/10 text-forest">
                            {order.status} • {order.paymentStatus}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="lg:col-span-2 flex justify-center lg:justify-end">
                  <OrderTracking
                    {...orderToTrackingProps(
                      orders.find((o) => o._id === selectedOrderId) || orders[0],
                      lang
                    )}
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Cart;
