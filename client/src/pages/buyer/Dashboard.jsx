import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import api from '../../api/api';
import { useAuth } from '../../context/AuthContext';
import { useAuthLang } from '../../context/AuthLangContext';
import LanguageSelector from '../../components/auth/LanguageSelector';
import { useCart } from '../../context/CartContext';
import { SpotlightCard } from '../../components/ui/spotlight-card';
import { LumaSpin } from '../../components/ui/luma-spin';
import { OrderTracking, orderToTrackingProps } from '../../components/ui/order-tracking';

const BUYER_COPY = {
  en: {
    mobileTitle: 'Customer Dashboard',
    menu: 'Menu ☰',
    closeMenu: 'Close Menu',
    workspace: 'Customer Workspace',
    logout: 'Logout',
    tabs: {
      overview: 'Overview',
      orders: 'My Orders',
      shop: 'Browse Crafts',
      verify: 'Verify Passport',
      bulk: 'Bulk Order Portal',
      profile: 'My Profile',
    },
    loading: 'Loading your dashboard...',
    totalOrders: 'Total Orders',
    activeOrders: 'Active Orders',
    itemsInCart: 'Items in Cart',
    totalSpent: 'Total Spent',
    recentOrders: 'Recent Orders',
    browseMore: 'Browse More Crafts →',
    noOrdersPlaced: "You haven't placed any orders yet.",
    exploreCrafts: 'Explore Handmade Crafts',
    orderPrefix: 'Order #',
    craftFallback: 'Craft',
    myOrdersTitle: 'My Orders',
    goToCart: 'Go to Cart',
    noOrdersSimple: 'No orders placed yet.',
    settings: 'Settings',
    profileAndHelp: 'Profile & Help',
    verifiedCustomer: 'Verified Customer',
    appLanguage: 'App Language',
    change: 'Change',
    voiceGuidance: 'Voice Guidance',
    readScreensAloud: 'Read screens aloud',
    on: 'On',
    off: 'Off',
    needHelp: 'Need Help?',
    freeSupport: 'Free customer support in Kannada, Hindi & English.',
    callHelpline: '📞 Call MyCraft Helpline: 1800-123-CRAFT',
    helplineHours: 'Mon–Sat, 9:00 AM – 6:00 PM IST',
    helplineEmail: 'support@mycraft.in',
    helplineTip1: '• Order tracking & delivery updates',
    helplineTip2: '• Craft Passport authenticity checks',
    helplineTip3: '• Custom & corporate bulk order help',
    browseMarketplace: '→ Browse Craft Marketplace',
  },
  kn: {
    mobileTitle: 'ಗ್ರಾಹಕ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    menu: 'ಮೆನು ☰',
    closeMenu: 'ಮೆನು ಮುಚ್ಚಿ',
    workspace: 'ಗ್ರಾಹಕ ಕಾರ್ಯಕ್ಷೇತ್ರ',
    logout: 'ಲಾಗ್‌ಔಟ್',
    tabs: {
      overview: 'ಅವಲೋಕನ',
      orders: 'ನನ್ನ ಆರ್ಡರ್‌ಗಳು',
      shop: 'ಕಲೆಗಳನ್ನು ನೋಡಿ',
      verify: 'ಪಾಸ್‌ಪೋರ್ಟ್ ಪರಿಶೀಲಿಸಿ',
      bulk: 'ಸಗಟು ಆರ್ಡರ್ ಪೋರ್ಟಲ್',
      profile: 'ನನ್ನ ಪ್ರೊಫೈಲ್',
    },
    loading: 'ನಿಮ್ಮ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಲೋಡ್ ಆಗುತ್ತಿದೆ...',
    totalOrders: 'ಒಟ್ಟು ಆರ್ಡರ್‌ಗಳು',
    activeOrders: 'ಸಕ್ರಿಯ ಆರ್ಡರ್‌ಗಳು',
    itemsInCart: 'ಕಾರ್ಟ್‌ನಲ್ಲಿರುವ ವಸ್ತುಗಳು',
    totalSpent: 'ಒಟ್ಟು ವೆಚ್ಚ',
    recentOrders: 'ಇತ್ತೀಚಿನ ಆರ್ಡರ್‌ಗಳು',
    browseMore: 'ಹೆಚ್ಚು ಕಲೆಗಳನ್ನು ನೋಡಿ →',
    noOrdersPlaced: 'ನೀವು ಇನ್ನೂ ಯಾವುದೇ ಆರ್ಡರ್‌ಗಳನ್ನು ಮಾಡಿಲ್ಲ.',
    exploreCrafts: 'ಕೈಯಿಂದ ಮಾಡಿದ ಕಲೆಗಳನ್ನು ನೋಡಿ',
    orderPrefix: 'ಆರ್ಡರ್ #',
    craftFallback: 'ಕಲೆ',
    myOrdersTitle: 'ನನ್ನ ಆರ್ಡರ್‌ಗಳು',
    goToCart: 'ಕಾರ್ಟ್‌ಗೆ ಹೋಗಿ',
    noOrdersSimple: 'ಇನ್ನೂ ಯಾವುದೇ ಆರ್ಡರ್‌ಗಳಿಲ್ಲ.',
    settings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
    profileAndHelp: 'ಪ್ರೊಫೈಲ್ ಮತ್ತು ಸಹಾಯ',
    verifiedCustomer: 'ಪರಿಶೀಲಿತ ಗ್ರಾಹಕ',
    appLanguage: 'ಆ್ಯಪ್ ಭಾಷೆ',
    change: 'ಬದಲಾಯಿಸಿ',
    voiceGuidance: 'ಧ್ವನಿ ಮಾರ್ಗದರ್ಶನ',
    readScreensAloud: 'ಪರದೆಯನ್ನು ಜೋರಾಗಿ ಓದಿ',
    on: 'ಚಾಲೂ',
    off: 'ಬಂದ್',
    needHelp: 'ಸಹಾಯ ಬೇಕೇ?',
    freeSupport: 'ಕನ್ನಡ, ಹಿಂದಿ ಮತ್ತು ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಉಚಿತ ಗ್ರಾಹಕ ಬೆಂಬಲ.',
    callHelpline: '📞 MyCraft ಸಹಾಯವಾಣಿ: 1800-123-CRAFT',
    helplineHours: 'ಸೋಮ–ಶನಿ, ಬೆಳಿಗ್ಗೆ 9:00 – ಸಂಜೆ 6:00 IST',
    helplineEmail: 'support@mycraft.in',
    helplineTip1: '• ಆರ್ಡರ್ ಟ್ರ್ಯಾಕಿಂಗ್ ಮತ್ತು ವಿತರಣೆ ಮಾಹಿತಿ',
    helplineTip2: '• ಕ್ರಾಫ್ಟ್ ಪಾಸ್‌ಪೋರ್ಟ್ ಸತ್ಯಾಸತ್ಯತೆ ಪರಿಶೀಲನೆ',
    helplineTip3: '• ಕಸ್ಟಮ್ ಮತ್ತು ಕಾರ್ಪೊರೇಟ್ ಸಗಟು ಆರ್ಡರ್ ಸಹಾಯ',
    browseMarketplace: '→ ಕಲಾ ಮಾರುಕಟ್ಟೆಯನ್ನು ನೋಡಿ',
  },
  hi: {
    mobileTitle: 'ग्राहक डैशबोर्ड',
    menu: 'मेनू ☰',
    closeMenu: 'मेनू बंद करें',
    workspace: 'ग्राहक कार्यक्षेत्र',
    logout: 'लॉगआउट',
    tabs: {
      overview: 'अवलोकन',
      orders: 'मेरे ऑर्डर',
      shop: 'शिल्प देखें',
      verify: 'पासपोर्ट सत्यापित करें',
      bulk: 'थोक ऑर्डर पोर्टल',
      profile: 'मेरी प्रोफ़ाइल',
    },
    loading: 'आपका डैशबोर्ड लोड हो रहा है...',
    totalOrders: 'कुल ऑर्डर',
    activeOrders: 'सक्रिय ऑर्डर',
    itemsInCart: 'कार्ट में वस्तुएं',
    totalSpent: 'कुल खर्च',
    recentOrders: 'हालिया ऑर्डर',
    browseMore: 'और शिल्प देखें →',
    noOrdersPlaced: 'आपने अभी तक कोई ऑर्डर नहीं दिया है।',
    exploreCrafts: 'हस्तनिर्मित शिल्प देखें',
    orderPrefix: 'ऑर्डर #',
    craftFallback: 'शिल्प',
    myOrdersTitle: 'मेरे ऑर्डर',
    goToCart: 'कार्ट पर जाएं',
    noOrdersSimple: 'अभी तक कोई ऑर्डर नहीं।',
    settings: 'सेटिंग्स',
    profileAndHelp: 'प्रोफ़ाइल और सहायता',
    verifiedCustomer: 'सत्यापित ग्राहक',
    appLanguage: 'ऐप की भाषा',
    change: 'बदलें',
    voiceGuidance: 'आवाज़ मार्गदर्शन',
    readScreensAloud: 'स्क्रीन को ज़ोर से पढ़ें',
    on: 'चालू',
    off: 'बंद',
    needHelp: 'मदद चाहिए?',
    freeSupport: 'कन्नड़, हिन्दी और अंग्रेज़ी में मुफ़्त ग्राहक सहायता।',
    callHelpline: '📞 MyCraft हेल्पलाइन: 1800-123-CRAFT',
    helplineHours: 'सोम–शनि, सुबह 9:00 – शाम 6:00 IST',
    helplineEmail: 'support@mycraft.in',
    helplineTip1: '• ऑर्डर ट्रैकिंग और डिलीवरी अपडेट',
    helplineTip2: '• क्राफ्ट पासपोर्ट प्रामाणिकता जांच',
    helplineTip3: '• कस्टम और कॉर्पोरेट थोक ऑर्डर सहायता',
    browseMarketplace: '→ शिल्प बाज़ार देखें',
  },
};

const SIDEBAR_ITEMS = [
  { id: 'overview' },
  { id: 'orders' },
  { id: 'shop' },
  { id: 'verify' },
  { id: 'bulk' },
  { id: 'profile' },
];

function BuyerDashboard() {
  const { user, logout } = useAuth();
  const { lang, setLang } = useAuthLang();
  const c = BUYER_COPY[lang] || BUYER_COPY.en;
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [orders, setOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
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
            {c.mobileTitle}
          </span>
          <button
            type="button"
            onClick={() => setSidebarOpen((o) => !o)}
            className="px-3 py-1.5 rounded-xl border border-sand bg-cream text-xs font-semibold"
          >
            {sidebarOpen ? c.closeMenu : c.menu}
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
                {c.workspace}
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
                <span className="relative z-10">{c.tabs[item.id]}</span>
              </button>
            );
          })}

          <div className="pt-2 mt-2 border-t border-sand">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-700 hover:bg-red-50 transition"
            >
              {c.logout}
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 space-y-6">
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
            <div className="bg-white border border-sand rounded-2xl p-12 flex flex-col items-center justify-center gap-4 text-sm text-muted">
              <LumaSpin label={c.loading} />
              <span>{c.loading}</span>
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
                      <p className="text-xs text-muted">{c.totalOrders}</p>
                      <p className="font-serif text-3xl font-bold text-ink mt-1">
                        {orders.length}
                      </p>
                    </SpotlightCard>
                    <SpotlightCard
                      color="rgba(192, 86, 33, 0.14)"
                      size={260}
                      className="bg-white border-sand p-5 shadow-sm hover:shadow-md transition"
                    >
                      <p className="text-xs text-muted">{c.activeOrders}</p>
                      <p className="font-serif text-3xl font-bold text-forest mt-1">
                        {activeOrders}
                      </p>
                    </SpotlightCard>
                    <SpotlightCard
                      color="rgba(192, 86, 33, 0.14)"
                      size={260}
                      className="bg-white border-sand p-5 shadow-sm hover:shadow-md transition"
                    >
                      <p className="text-xs text-muted">{c.itemsInCart}</p>
                      <p className="font-serif text-3xl font-bold text-terracotta mt-1">
                        {cartCount}
                      </p>
                    </SpotlightCard>
                    <SpotlightCard
                      color="rgba(192, 86, 33, 0.14)"
                      size={260}
                      className="bg-white border-sand p-5 shadow-sm hover:shadow-md transition"
                    >
                      <p className="text-xs text-muted">{c.totalSpent}</p>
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
                        {c.recentOrders}
                      </h2>
                      <Link
                        to="/shop"
                        className="text-xs font-semibold text-terracotta hover:underline"
                      >
                        {c.browseMore}
                      </Link>
                    </div>

                    {orders.length === 0 ? (
                      <div className="p-6 rounded-xl bg-cream border border-sand text-center space-y-2">
                        <p className="text-sm text-muted">
                          {c.noOrdersPlaced}
                        </p>
                        <Link
                          to="/shop"
                          className="inline-block px-4 py-2 rounded-xl bg-terracotta text-white text-xs font-semibold"
                        >
                          {c.exploreCrafts}
                        </Link>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {orders.slice(0, 5).map((ord) => (
                          <button
                            key={ord._id}
                            type="button"
                            onClick={() => {
                              setSelectedOrderId(ord._id);
                              setActiveTab('orders');
                            }}
                            className="w-full text-left p-4 rounded-xl bg-cream border border-sand hover:border-terracotta/50 transition flex flex-wrap items-center justify-between gap-3 text-xs"
                          >
                            <div>
                              <p className="font-semibold text-ink">
                                {c.orderPrefix}{ord._id.slice(-6).toUpperCase()}
                              </p>
                              <p className="text-muted">
                                {ord.items
                                  .map((i) => `${i.productId?.title || c.craftFallback} × ${i.qty}`)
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
                          </button>
                        ))}
                      </div>
                    )}
                  </SpotlightCard>
                </div>
              )}

              {/* MY ORDERS TAB */}
              {activeTab === 'orders' && (
                <div className="bg-white border border-sand rounded-2xl p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-serif text-2xl font-bold text-ink">
                      {c.myOrdersTitle} ({orders.length})
                    </h2>
                    <Link
                      to="/cart"
                      className="px-4 py-2 rounded-xl bg-terracotta text-white text-xs font-semibold shrink-0"
                    >
                      {c.goToCart} ({cartCount})
                    </Link>
                  </div>

                  <div className="grid gap-6 xl:grid-cols-5 items-start">
                    <div className="xl:col-span-3 space-y-3">
                      {orders.length === 0 ? (
                        <p className="text-sm text-muted">{c.noOrdersSimple}</p>
                      ) : (
                        orders.map((ord) => {
                          const isSelected = (selectedOrderId || orders[0]?._id) === ord._id;
                          return (
                            <SpotlightCard
                              key={ord._id}
                              color="rgba(192, 86, 33, 0.14)"
                              size={280}
                              className={`bg-cream p-4 shadow-sm hover:shadow-md transition cursor-pointer ${
                                isSelected ? 'border-terracotta ring-1 ring-terracotta/30' : 'border-sand'
                              }`}
                              onClick={() => setSelectedOrderId(ord._id)}
                            >
                              <div className="flex flex-wrap justify-between gap-4 text-sm">
                                <div>
                                  <p className="font-semibold text-ink">
                                    {c.orderPrefix}{ord._id.slice(-6).toUpperCase()}
                                  </p>
                                  <p className="text-xs text-muted">
                                    {ord.items
                                      .map((i) => `${i.productId?.title || c.craftFallback} × ${i.qty}`)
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
                          );
                        })
                      )}
                    </div>

                    <div className="xl:col-span-2 flex justify-center xl:justify-end">
                      <OrderTracking
                        {...orderToTrackingProps(
                          orders.find((o) => o._id === selectedOrderId) || orders[0],
                          lang
                        )}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* MY PROFILE TAB (Profile & Help) */}
              {activeTab === 'profile' && (
                <div className="max-w-3xl space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-sand">
                    <div>
                      <p className="text-xs text-muted">{c.settings}</p>
                      <h2 className="font-serif text-2xl font-bold text-ink">
                        {c.profileAndHelp}
                      </h2>
                    </div>

                    <div className="flex items-center gap-2">
                      <LanguageSelector id="buyer-profile" />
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
                          <p className="text-xs text-muted">{c.verifiedCustomer}</p>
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
                          <p className="text-sm font-semibold text-ink">{c.appLanguage}</p>
                          <p className="text-xs text-muted">
                            {lang === 'en'
                              ? 'English (active) / ಕನ್ನಡ / हिन्दी'
                              : lang === 'kn'
                              ? 'ಕನ್ನಡ (ಸಕ್ರಿಯ) / English / हिन्दी'
                              : 'हिन्दी (सक्रिय) / English / ಕನ್ನಡ'}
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
                        {c.change}
                      </button>
                    </div>

                    <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <span className="w-8 h-8 rounded-lg bg-[#0D6E7A]/10 text-[#0D6E7A] flex items-center justify-center text-sm shrink-0">
                          🗣️
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-ink">{c.voiceGuidance}</p>
                          <p className="text-xs text-muted">{c.readScreensAloud}</p>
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
                        {voiceGuidance ? c.on : c.off}
                      </button>
                    </div>
                    </div>
                  </SpotlightCard>

                  {/* Need Help? Teal Card */}
                  <div className="rounded-2xl bg-[#0D6E7A] border border-[#0D6E7A] text-white p-5 space-y-3.5 shadow-sm">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="font-serif text-lg font-bold text-white">{c.needHelp}</h3>
                        <p className="text-xs text-white/85 mt-0.5">
                          {c.freeSupport}
                        </p>
                      </div>
                      <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-white/15 text-white">
                        {c.helplineHours}
                      </span>
                    </div>

                    <div className="grid gap-1 text-xs text-white/90 bg-white/10 rounded-xl p-3">
                      <p>{c.helplineTip1}</p>
                      <p>{c.helplineTip2}</p>
                      <p>{c.helplineTip3}</p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <a
                        href="tel:180012327238"
                        onClick={() => setHelplineNote(true)}
                        className="flex-1 min-w-[200px] py-2.5 px-4 rounded-xl bg-white hover:bg-cream text-ink text-xs font-semibold text-center transition"
                      >
                        {c.callHelpline}
                      </a>
                      <a
                        href={`mailto:${c.helplineEmail}`}
                        className="py-2.5 px-4 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold text-center transition"
                      >
                        ✉ {c.helplineEmail}
                      </a>
                    </div>

                    {helplineNote && (
                      <p className="text-xs text-white/90 text-center">
                        1800-123-CRAFT (27238) • {c.helplineHours}
                      </p>
                    )}
                  </div>

                  <SpotlightCard
                    color="rgba(192, 86, 33, 0.12)"
                    size={260}
                    className="bg-white border-sand hover:bg-cream transition shadow-sm"
                  >
                    <Link
                      to="/shop"
                      className="block w-full py-3 text-center text-xs font-semibold text-ink"
                    >
                      {c.browseMarketplace}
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
