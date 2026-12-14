import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import api from '../../api/api';
import { useAuth } from '../../context/AuthContext';
import { useAuthLang } from '../../context/AuthLangContext';
import LanguageSelector from '../../components/auth/LanguageSelector';
import { useCart } from '../../context/CartContext';
import { SpotlightCard } from '../../components/ui/spotlight-card';

const SIDEBAR_ITEMS = [
  { id: 'overview', label: 'Overview' },
  { id: 'orders', label: 'My Orders' },
  { id: 'shop', label: 'Browse Crafts' },
  { id: 'verify', label: 'Verify Passport' },
  { id: 'bulk', label: 'Bulk Order Portal' },
  { id: 'profile', label: 'My Profile' },
];

function BuyerDashboard() {
  const { user, logout } = useAuth();
  const { lang, setLang } = useAuthLang();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [voiceGuidance, setVoiceGuidance] = useState(false);
  const [helplineNote, setHelplineNote] = useState(false);

  useEffect(() => {
    const loadOrders = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/orders/mine');
        setOrders(data || []);
      } catch (err) {
        setError(err.response?.data?.message || '');
      } finally {
        setLoading(false);
      }
    };
    loadOrders();
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/auth/buyer/login', { replace: true });
  };

  const selectTab = (id) => {
    if (id === 'shop') {
      navigate('/shop');
      return;
    }
    if (id === 'verify') {
      navigate('/verify');
      return;
    }
    if (id === 'bulk') {
      navigate('/bulk');
      return;
    }
    setActiveTab(id);
    setSidebarOpen(false);
  };

  const buyerName = user?.name || 'Buyer';
  const totalSpent = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const activeOrders = orders.filter((o) => o.status !== 'delivered').length;

  return (
    <div className="relative min-h-[calc(100vh-4rem)] bg-cream overflow-hidden">
      <img
        src="/images/bg-dashboard-mandala.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none fixed inset-0 w-full h-full object-cover opacity-[0.38] mix-blend-multiply z-0"
      />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-6 lg:py-8 flex flex-col lg:flex-row gap-6">
        {/* Mobile sidebar toggle */}
        <div className="lg:hidden flex items-center justify-between bg-white border border-sand rounded-2xl p-3">
          <span className="font-serif font-bold text-ink text-sm">
            Customer Dashboard
          </span>
          <button
            type="button"
            onClick={() => setSidebarOpen((o) => !o)}
            className="px-3 py-1.5 rounded-xl border border-sand bg-cream text-xs font-semibold"
          >
            {sidebarOpen ? 'Close Menu' : 'Menu ☰'}
          </button>
        </div>

        {/* Sidebar Navigation */}
        <aside
          className={`${
            sidebarOpen ? 'block' : 'hidden'
          } lg:block w-full lg:w-64 shrink-0 bg-white border border-sand rounded-2xl p-4 h-fit space-y-1.5`}
        >
          <div className="px-2 py-2 mb-2 border-b border-sand flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-terracotta/15 text-terracotta font-serif font-bold text-lg flex items-center justify-center border border-sand shrink-0">
              {buyerName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-terracotta">
                Customer Workspace
              </p>
              <p className="font-serif font-bold text-sm text-ink truncate">
                {buyerName}
              </p>
              <p className="text-[11px] text-muted truncate">
                {user?.mobileNumber || user?.email}
              </p>
            </div>
          </div>

          {SIDEBAR_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTab(item.id)}
                className={`relative w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive ? 'text-white' : 'text-ink hover:bg-cream'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="buyer-dash-tab"
                    className="absolute inset-0 rounded-xl bg-terracotta"
                    transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}

          <div className="pt-2 mt-2 border-t border-sand">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-700 hover:bg-red-50 transition"
            >
              Logout
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 space-y-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6"
            >
          {error && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="bg-white border border-sand rounded-2xl p-10 text-center text-sm text-muted">
              Loading your dashboard...
            </div>
          ) : (
            <>
              {/* OVERVIEW TAB */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {/* Stats */}
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <SpotlightCard
                      color="rgba(192, 86, 33, 0.14)"
                      size={260}
                      className="bg-white border-sand p-5 shadow-sm hover:shadow-md transition"
                    >
                      <p className="text-xs text-muted">Total Orders</p>
                      <p className="font-serif text-3xl font-bold text-ink mt-1">
                        {orders.length}
                      </p>
                    </SpotlightCard>
                    <SpotlightCard
                      color="rgba(192, 86, 33, 0.14)"
                      size={260}
                      className="bg-white border-sand p-5 shadow-sm hover:shadow-md transition"
                    >
                      <p className="text-xs text-muted">Active Orders</p>
                      <p className="font-serif text-3xl font-bold text-forest mt-1">
                        {activeOrders}
                      </p>
                    </SpotlightCard>
                    <SpotlightCard
                      color="rgba(192, 86, 33, 0.14)"
                      size={260}
                      className="bg-white border-sand p-5 shadow-sm hover:shadow-md transition"
                    >
                      <p className="text-xs text-muted">Items in Cart</p>
                      <p className="font-serif text-3xl font-bold text-terracotta mt-1">
                        {cartCount}
                      </p>
                    </SpotlightCard>
                    <SpotlightCard
                      color="rgba(192, 86, 33, 0.14)"
                      size={260}
                      className="bg-white border-sand p-5 shadow-sm hover:shadow-md transition"
                    >
                      <p className="text-xs text-muted">Total Spent</p>
                      <p className="font-serif text-3xl font-bold text-indigo mt-1">
                        ₹{totalSpent.toLocaleString('en-IN')}
                      </p>
                    </SpotlightCard>
                  </div>

                  {/* Recent Orders */}
                  <SpotlightCard
                    color="rgba(192, 86, 33, 0.10)"
                    size={340}
                    className="bg-white border-sand p-6 space-y-4 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="font-serif text-lg font-bold text-ink">
                        Recent Orders
                      </h2>
                      <Link
                        to="/shop"
                        className="text-xs font-semibold text-terracotta hover:underline"
                      >
                        Browse More Crafts →
                      </Link>
                    </div>

                    {orders.length === 0 ? (
                      <div className="p-6 rounded-xl bg-cream border border-sand text-center space-y-2">
                        <p className="text-sm text-muted">
                          You haven&apos;t placed any orders yet.
                        </p>
                        <Link
                          to="/shop"
                          className="inline-block px-4 py-2 rounded-xl bg-terracotta text-white text-xs font-semibold"
                        >
                          Explore Handmade Crafts
                        </Link>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {orders.slice(0, 5).map((ord) => (
                          <div
                            key={ord._id}
                            className="p-4 rounded-xl bg-cream border border-sand flex flex-wrap items-center justify-between gap-3 text-xs"
                          >
                            <div>
                              <p className="font-semibold text-ink">
                                Order #{ord._id.slice(-6).toUpperCase()}
                              </p>
                              <p className="text-muted">
                                {ord.items
                                  .map((i) => `${i.productId?.title || 'Craft'} × ${i.qty}`)
                                  .join(', ')}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-ink">
                                ₹{ord.totalAmount?.toLocaleString('en-IN')}
                              </p>
                              <span className="uppercase text-[10px] font-semibold text-forest">
                                {ord.status} • {ord.paymentStatus}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </SpotlightCard>
                </div>
              )}

              {/* MY ORDERS TAB */}
              {activeTab === 'orders' && (
                <div className="bg-white border border-sand rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif text-2xl font-bold text-ink">
                      My Orders ({orders.length})
                    </h2>
                    <Link
                      to="/cart"
                      className="px-4 py-2 rounded-xl bg-terracotta text-white text-xs font-semibold"
                    >
                      Go to Cart ({cartCount})
                    </Link>
                  </div>

                  {orders.length === 0 ? (
                    <p className="text-sm text-muted">No orders placed yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {orders.map((ord) => (
                        <SpotlightCard
                          key={ord._id}
                          color="rgba(192, 86, 33, 0.14)"
                          size={280}
                          className="bg-cream border-sand p-4 shadow-sm hover:shadow-md transition"
                        >
                          <div className="flex flex-wrap justify-between gap-4 text-sm">
                            <div>
                              <p className="font-semibold text-ink">
                                Order #{ord._id.slice(-6).toUpperCase()}
                              </p>
                              <p className="text-xs text-muted">
                                {ord.items
                                  .map((i) => `${i.productId?.title || 'Craft'} × ${i.qty}`)
                                  .join(', ')}{' '}
                                • {new Date(ord.createdAt).toLocaleDateString('en-IN')}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-ink">
                                ₹{ord.totalAmount?.toLocaleString('en-IN')}
                              </p>
                              <span className="text-xs font-semibold uppercase text-forest">
                                {ord.status}
                              </span>
                            </div>
                          </div>
                        </SpotlightCard>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* MY PROFILE TAB (Profile & Help) */}
              {activeTab === 'profile' && (
                <div className="max-w-3xl space-y-5">
                  <div className="flex items-center justify-between gap-4 pb-2 border-b border-sand">
                    <div>
                      <p className="text-xs text-muted">Settings</p>
                      <h2 className="font-serif text-2xl font-bold text-ink">
                        Profile &amp; Help
                      </h2>
                    </div>

                    <div className="flex items-center gap-2">
                      <LanguageSelector />
                      <button
                        type="button"
                        onClick={() => setVoiceGuidance((v) => !v)}
                        aria-label="Toggle voice guidance"
                        className={`w-9 h-9 rounded-full flex items-center justify-center text-sm transition ${
                          voiceGuidance
                            ? 'bg-[#0D6E7A] text-white'
                            : 'bg-white border border-sand text-muted'
                        }`}
                      >
                        🔊
                      </button>
                      <button
                        type="button"
                        onClick={() => setHelplineNote((h) => !h)}
                        aria-label="Help"
                        className="w-9 h-9 rounded-full border border-sand bg-white text-xs font-bold text-ink hover:bg-cream"
                      >
                        ?
                      </button>
                    </div>
                  </div>

                  {/* Buyer Identity Card */}
                  <SpotlightCard
                    color="rgba(192, 86, 33, 0.14)"
                    size={320}
                    className="bg-white border-sand p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="w-14 h-14 rounded-full bg-terracotta/15 text-terracotta font-serif font-bold text-xl flex items-center justify-center border border-sand shrink-0">
                          {buyerName.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-serif text-lg font-bold text-ink truncate">
                            {buyerName}
                          </h3>
                          <p className="text-xs text-muted">Verified Customer</p>
                          <p className="text-xs text-muted mt-0.5 truncate">
                            {user?.mobileNumber || user?.email}
                          </p>
                        </div>
                      </div>
                    </div>
                  </SpotlightCard>

                  {/* Settings List Card */}
                  <SpotlightCard
                    color="rgba(192, 86, 33, 0.10)"
                    size={320}
                    className="bg-white border-sand shadow-sm"
                  >
                    <div className="divide-y divide-sand">
                    <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <span className="w-8 h-8 rounded-lg bg-terracotta/10 text-terracotta flex items-center justify-center text-sm font-bold shrink-0">
                          文A
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-ink">App Language</p>
                          <p className="text-xs text-muted">
                            {lang === 'en'
                              ? 'English (active) / ಕನ್ನಡ / हिन्दी'
                              : lang === 'kn'
                              ? 'ಕನ್ನಡ (active) / English / हिन्दी'
                              : 'हिन्दी (active) / English / ಕನ್ನಡ'}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setLang(lang === 'en' ? 'kn' : lang === 'kn' ? 'hi' : 'en')
                        }
                        className="px-3.5 py-1.5 rounded-full border border-sand bg-cream hover:bg-sand/50 text-xs font-semibold text-ink"
                      >
                        Change
                      </button>
                    </div>

                    <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <span className="w-8 h-8 rounded-lg bg-[#0D6E7A]/10 text-[#0D6E7A] flex items-center justify-center text-sm shrink-0">
                          🗣️
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-ink">Voice Guidance</p>
                          <p className="text-xs text-muted">Read screens aloud</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setVoiceGuidance((v) => !v)}
                        className={`px-3.5 py-1 rounded-full text-xs font-semibold transition ${
                          voiceGuidance
                            ? 'bg-forest/15 text-forest'
                            : 'bg-sand/60 text-muted'
                        }`}
                      >
                        {voiceGuidance ? 'On' : 'Off'}
                      </button>
                    </div>
                    </div>
                  </SpotlightCard>

                  {/* Need Help? Teal Card */}
                  <SpotlightCard
                    color="rgba(255, 255, 255, 0.18)"
                    size={300}
                    className="bg-[#0D6E7A] border-[#0D6E7A] text-white p-5 space-y-3 shadow-sm"
                  >
                    <div>
                      <h3 className="font-serif text-lg font-bold">Need Help?</h3>
                      <p className="text-xs text-white/85">
                        Free support in Kannada &amp; English.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setHelplineNote((h) => !h)}
                      className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-cream text-ink text-xs font-semibold transition"
                    >
                      📞 Call MyCraft Helpline
                    </button>
                    {helplineNote && (
                      <p className="text-xs text-white/90 text-center">
                        Toll-free Helpline: <strong>1800-123-CRAFT</strong> (Mon–Sat, 9 AM – 6 PM)
                      </p>
                    )}
                  </SpotlightCard>

                  <SpotlightCard
                    color="rgba(192, 86, 33, 0.12)"
                    size={260}
                    className="bg-white border-sand hover:bg-cream transition shadow-sm"
                  >
                    <Link
                      to="/shop"
                      className="block w-full py-3 text-center text-xs font-semibold text-ink"
                    >
                      → Browse Craft Marketplace
                    </Link>
                  </SpotlightCard>
                </div>
              )}
            </>
          )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

export default BuyerDashboard;
