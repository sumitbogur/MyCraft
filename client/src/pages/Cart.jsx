import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useAuthLang } from '../context/AuthLangContext';
import InteractiveHoverButton from '../components/ui/interactive-hover-button';

function Cart() {
  const { items, updateQty, removeFromCart, clearCart, syncPrices, cartTotal } = useCart();
  const { user } = useAuth();
  const { t } = useAuthLang();

  const [address, setAddress] = useState({
    fullName: user?.name || '',
    phone: '',
    line1: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [orders, setOrders] = useState([]);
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

  return (
    <div className="relative min-h-screen overflow-hidden">
      <img
        src="/images/bg-cart-mandala.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none fixed inset-0 w-full h-full object-cover opacity-[0.22] z-0"
      />
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <div>
        <h1 className="font-serif text-3xl font-bold text-ink">
          {t.cartTitle}
        </h1>
        <p className="text-sm text-muted mt-1">
          {t.cartSub}
        </p>
      </div>

      {placedOrder && (
        <div className="p-5 rounded-2xl bg-forest/10 border border-forest/30 space-y-1">
          <p className="font-semibold text-forest">
            ✓ Order Confirmed! (Mock Payment: Paid)
          </p>
          <p className="text-xs text-ink">
            Order ID: <strong>{placedOrder._id}</strong> • Total:{' '}
            <strong>₹{placedOrder.totalAmount.toLocaleString('en-IN')}</strong>
          </p>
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

      {/* Cart Items + Address Form */}
      <div className="grid gap-8 lg:grid-cols-3 items-start">
        <div className="lg:col-span-2 space-y-4">
          {items.length === 0 ? (
            <div className="bg-white border border-sand rounded-2xl p-8 text-center space-y-3">
              <p className="font-serif text-lg text-ink">Your cart is empty.</p>
              <InteractiveHoverButton to="/shop" size="sm" text="Browse Crafts" />
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-sand rounded-2xl p-4 flex flex-wrap sm:flex-nowrap items-center gap-3 sm:gap-4"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover border border-sand shrink-0"
                />
                <div className="flex-1 min-w-[140px]">
                  <h3 className="font-serif text-base font-semibold text-ink truncate">
                    {item.title}
                  </h3>
                  <p className="text-xs text-muted truncate">{item.craft}</p>
                  <p className="text-sm font-bold text-ink mt-1">
                    ₹{item.price.toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-sand">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQty(item.id, item.qty - 1)}
                      aria-label="Decrease quantity"
                      className="w-8 h-8 rounded-lg border border-sand bg-cream text-sm font-bold"
                    >
                      -
                    </button>
                    <span className="w-6 text-center text-sm font-medium">
                      {item.qty}
                    </span>
                    <button
                      onClick={() => updateQty(item.id, item.qty + 1)}
                      aria-label="Increase quantity"
                      className="w-8 h-8 rounded-lg border border-sand bg-cream text-sm font-bold"
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-xs text-red-600 hover:underline px-2 py-1 shrink-0"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Shipping & Mock Payment */}
        <form
          onSubmit={handleCheckout}
          className="bg-white border border-sand rounded-3xl p-6 space-y-4"
        >
          <h2 className="font-serif text-xl font-bold text-ink">
            Shipping &amp; Payment
          </h2>

          <div className="flex justify-between text-sm py-2 border-y border-sand">
            <span className="text-muted">Order Total</span>
            <span className="font-bold text-ink">
              ₹{cartTotal.toLocaleString('en-IN')}
            </span>
          </div>

          {!user ? (
            <div className="space-y-3 text-sm">
              <p className="text-muted">Please log in to place your order.</p>
              <InteractiveHoverButton
                to="/auth/role-selection"
                text="Login to Checkout"
                className="w-full"
              />
            </div>
          ) : (
            <>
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
              <div className="grid grid-cols-2 gap-2">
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
            </>
          )}
        </form>
      </div>

      {/* Order History */}
      {user && (
        <div className="space-y-4">
          <h2 className="font-serif text-2xl font-bold text-ink">
            My Orders ({orders.length})
          </h2>
          {orders.length === 0 ? (
            <p className="text-sm text-muted">You have not placed any orders yet.</p>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => (
                <div
                  key={order._id}
                  className="bg-white border border-sand rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4"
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
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      </div>
    </div>
  );
}

export default Cart;
