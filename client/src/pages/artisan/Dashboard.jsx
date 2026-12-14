import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import api from '../../api/api';
import { useAuth } from '../../context/AuthContext';
import { useAuthLang } from '../../context/AuthLangContext';
import LanguageSelector from '../../components/auth/LanguageSelector';
import { SpotlightCard } from '../../components/ui/spotlight-card';
import {
  isVoiceGuidanceEnabled,
  setVoiceGuidanceEnabled,
  speakText,
  stopSpeaking,
} from '../../utils/voiceGuidance';

const SIDEBAR_ITEMS = [
  { id: 'overview', label: 'Overview' },
  { id: 'products', label: 'My Products' },
  { id: 'add-product', label: 'Add New Product' },
  { id: 'orders', label: 'Orders' },
  { id: 'bulk', label: 'Bulk Inquiries' },
  { id: 'passports', label: 'My Craft Passport' },
  { id: 'profile', label: 'My Profile' },
];

const MOCK_ACTIVITY = [
  { id: 'm1', text: 'Tip: Upload a raw phone photo in AI Studio to generate stories in English & Hindi.', time: 'Sample guide' },
  { id: 'm2', text: 'Tip: Every craft gets a unique SHA-256 Digital Craft Passport.', time: 'Sample guide' },
];

function Dashboard() {
  const { user, artisan: ctxArtisan, logout, updateSessionProfile } = useAuth();
  const { lang, setLang } = useAuthLang();
  const location = useLocation();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingProfile, setEditingProfile] = useState(false);
  const [voiceGuidance, setVoiceGuidance] = useState(() => isVoiceGuidanceEnabled());
  const [helplineNote, setHelplineNote] = useState(false);

  // Editable profile form inside My Profile tab
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    displayName: '',
    state: '',
    district: '',
    village: '',
    craft: '',
    bio: '',
  });
  const [profileSavedMsg, setProfileSavedMsg] = useState('');

  const submittedNotice = location.state?.profileSubmittedMessage || '';

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/artisans/dashboard');
      setDashboard(data);
      setProfileForm({
        fullName: data.user?.name || '',
        displayName: data.artisan?.displayName || '',
        state: data.artisan?.state || '',
        district: data.artisan?.district || '',
        village: data.artisan?.village || '',
        craft: data.artisan?.craft || '',
        bio: data.artisan?.bio || '',
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/auth/artisan/login', { replace: true });
  };

  const handleDeleteProduct = async (productId, title) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setError('');
    try {
      await api.delete(`/studio/${productId}`);
      await loadDashboard();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete product.');
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileSavedMsg('');
    try {
      const { data } = await api.post('/artisans/complete-profile', profileForm);
      updateSessionProfile({ user: data.user, artisan: data.artisan });
      setProfileSavedMsg('Profile updated successfully.');
      await loadDashboard();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    }
  };

  const artisan = dashboard?.artisan || ctxArtisan;
  const stats = dashboard?.stats || {
    totalProducts: 0,
    activeProducts: 0,
    pendingApproval: 0,
    totalOrders: 0,
  };
  const products = dashboard?.products || [];
  const orders = dashboard?.recentOrders || [];
  const bulkInquiries = dashboard?.bulkInquiries || [];
  const passports = dashboard?.passports || [];

  const artisanDisplayName =
    artisan?.displayName || dashboard?.user?.name || user?.name || 'Artisan';

  const toggleVoiceGuidance = () => {
    setVoiceGuidance((prev) => {
      const next = !prev;
      setVoiceGuidanceEnabled(next);
      if (next) {
        const msg =
          lang === 'kn'
            ? 'ಧ್ವನಿ ಮಾರ್ಗದರ್ಶನ ಆನ್ ಆಗಿದೆ.'
            : lang === 'hi'
            ? 'वॉइस गाइडेंस चालू है।'
            : 'Voice guidance is now on.';
        speakText(msg, lang);
      }
      return next;
    });
  };

  useEffect(() => {
    if (!voiceGuidance || loading) return;
    const prompts = {
      en: {
        overview: `Overview. You have ${stats.totalProducts} products and ${stats.totalOrders} orders.`,
        products: `My Products. Showing ${products.length} crafts.`,
        'add-product': 'Add New Product. Tap the card to open AI Studio and upload your craft photo.',
        orders: `Orders. You have ${orders.length} orders.`,
        bulk: `Bulk Inquiries. You have ${bulkInquiries.length} inquiries.`,
        passports: `My Craft Passports. ${passports.length} passports issued.`,
        profile: 'Profile and Help. Manage your artisan details, language, and voice guidance.',
      },
      kn: {
        overview: `ಅವಲೋಕನ. ನಿಮ್ಮ ಬಳಿ ${stats.totalProducts} ಕಲಾಕೃತಿಗಳು ಮತ್ತು ${stats.totalOrders} ಆರ್ಡರ್‌ಗಳಿವೆ.`,
        products: `ನನ್ನ ಕಲಾಕೃತಿಗಳು. ಒಟ್ಟು ${products.length} ಕಲಾಕೃತಿಗಳು.`,
        'add-product': 'ಹೊಸ ಕಲಾಕೃತಿ ಸೇರಿಸಿ. AI ಸ್ಟುಡಿಯೋ ತೆರೆಯಲು ಕಾರ್ಡ್ ಮೇಲೆ ಟ್ಯಾಪ್ ಮಾಡಿ.',
        orders: `ಆರ್ಡರ್‌ಗಳು. ಒಟ್ಟು ${orders.length} ಆರ್ಡರ್‌ಗಳಿವೆ.`,
        bulk: `ಬಲ್ಕ್ ವಿಚಾರಣೆಗಳು. ${bulkInquiries.length} ವಿಚಾರಣೆಗಳಿವೆ.`,
        passports: `ನನ್ನ ಕ್ರಾಫ್ಟ್ ಪಾಸ್‌ಪೋರ್ಟ್. ${passports.length} ಪಾಸ್‌ಪೋರ್ಟ್‌ಗಳು.`,
        profile: 'ಪ್ರೊಫೈಲ್ ಮತ್ತು ಸಹಾಯ. ಭಾಷೆ ಮತ್ತು ಧ್ವನಿ ಮಾರ್ಗದರ್ಶನವನ್ನು ಬದಲಾಯಿಸಿ.',
      },
      hi: {
        overview: `सारांश। आपके पास ${stats.totalProducts} उत्पाद और ${stats.totalOrders} ऑर्डर हैं।`,
        products: `मेरे उत्पाद। कुल ${products.length} शिल्प दिखाए जा रहे हैं।`,
        'add-product': 'नया उत्पाद जोड़ें। AI स्टूडियो खोलने के लिए कार्ड पर टैप करें।',
        orders: `ऑर्डर। आपके पास ${orders.length} ऑर्डर हैं।`,
        bulk: `थोक पूछताछ। ${bulkInquiries.length} पूछताछ उपलब्ध हैं।`,
        passports: `मेरा क्राफ्ट पासपोर्ट। ${passports.length} पासपोर्ट जारी किए गए हैं।`,
        profile: 'प्रोफ़ाइल और सहायता। अपनी भाषा और वॉइस गाइडेंस यहाँ बदलें।',
      },
    };
    const msg = (prompts[lang] || prompts.en)[activeTab];
    if (msg) speakText(msg, lang);
  }, [activeTab, voiceGuidance, loading, lang]);

  useEffect(() => () => stopSpeaking(), []);

  const selectTab = (id) => {
    setActiveTab(id);
    setSidebarOpen(false);
  };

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
            Artisan Dashboard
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
            <img
              src={artisan?.avatar || '/images/artisan-1.svg'}
              alt={artisanDisplayName}
              className="w-11 h-11 rounded-full object-cover border border-sand shrink-0 bg-cream"
            />
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-terracotta">
                Artisan Workspace
              </p>
              <p className="font-serif font-bold text-sm text-ink truncate">
                {artisanDisplayName}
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
                    layoutId="artisan-dash-tab"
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
          {/* Pending approval banner (shown on overview) */}
          {activeTab === 'overview' && artisan && !artisan.approved && (
            <div className="p-4 rounded-2xl bg-terracotta/10 border border-terracotta/30 text-sm text-ink space-y-1">
              <p className="font-semibold text-terracotta">
                Approval Status: Pending Admin Review
              </p>
              <p className="text-xs text-ink">
                {submittedNotice ||
                  'Your artisan profile has been submitted. Our team will review your details before approving your products for publication.'}
              </p>
            </div>
          )}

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
                      <p className="text-xs text-muted">Total Products</p>
                      <p className="font-serif text-3xl font-bold text-ink mt-1">
                        {stats.totalProducts}
                      </p>
                    </SpotlightCard>
                    <SpotlightCard
                      color="rgba(192, 86, 33, 0.14)"
                      size={260}
                      className="bg-white border-sand p-5 shadow-sm hover:shadow-md transition"
                    >
                      <p className="text-xs text-muted">Active Products</p>
                      <p className="font-serif text-3xl font-bold text-forest mt-1">
                        {stats.activeProducts}
                      </p>
                    </SpotlightCard>
                    <SpotlightCard
                      color="rgba(192, 86, 33, 0.14)"
                      size={260}
                      className="bg-white border-sand p-5 shadow-sm hover:shadow-md transition"
                    >
                      <p className="text-xs text-muted">Pending Approval</p>
                      <p className="font-serif text-3xl font-bold text-terracotta mt-1">
                        {stats.pendingApproval}
                      </p>
                    </SpotlightCard>
                    <SpotlightCard
                      color="rgba(192, 86, 33, 0.14)"
                      size={260}
                      className="bg-white border-sand p-5 shadow-sm hover:shadow-md transition"
                    >
                      <p className="text-xs text-muted">Total Orders</p>
                      <p className="font-serif text-3xl font-bold text-indigo mt-1">
                        {stats.totalOrders}
                      </p>
                    </SpotlightCard>
                  </div>

                  {/* Recent Orders & Recent Activity */}
                  <div className="grid gap-6 lg:grid-cols-2">
                    <SpotlightCard
                      color="rgba(192, 86, 33, 0.10)"
                      size={320}
                      className="bg-white border-sand p-6 space-y-3 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <h2 className="font-serif text-lg font-bold text-ink">
                          Recent Orders
                        </h2>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-forest/10 text-forest font-medium">
                          Live DB
                        </span>
                      </div>
                      {orders.length === 0 ? (
                        <p className="text-xs text-muted py-4">
                          No orders placed for your crafts yet.
                        </p>
                      ) : (
                        <div className="space-y-2.5">
                          {orders.map((ord) => (
                            <div
                              key={ord._id}
                              className="p-3 rounded-xl bg-cream border border-sand flex items-center justify-between text-xs"
                            >
                              <div>
                                <p className="font-semibold text-ink">
                                  Order #{ord._id.slice(-6).toUpperCase()}
                                </p>
                                <p className="text-muted">
                                  Buyer: {ord.buyerId?.name || 'Customer'}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="font-bold text-ink">
                                  ₹{ord.totalAmount?.toLocaleString('en-IN')}
                                </p>
                                <span className="uppercase text-[10px] font-semibold text-forest">
                                  {ord.status}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </SpotlightCard>

                    <SpotlightCard
                      color="rgba(192, 86, 33, 0.10)"
                      size={320}
                      className="bg-white border-sand p-6 space-y-3 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <h2 className="font-serif text-lg font-bold text-ink">
                          Recent Activity
                        </h2>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-sand text-muted font-medium">
                          {products.length > 0 ? 'Live DB' : 'Mock Preview'}
                        </span>
                      </div>
                      {products.length > 0 ? (
                        <div className="space-y-2.5">
                          {products.slice(0, 4).map((p) => (
                            <div
                              key={p._id}
                              className="p-3 rounded-xl bg-cream border border-sand flex items-center justify-between text-xs"
                            >
                              <span className="text-ink font-medium truncate">
                                Craft "{p.title}" ({p.status})
                              </span>
                              <span className="text-muted shrink-0 ml-2">
                                {new Date(p.createdAt).toLocaleDateString('en-IN')}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          {MOCK_ACTIVITY.map((act) => (
                            <div
                              key={act.id}
                              className="p-3 rounded-xl bg-cream border border-sand text-xs space-y-0.5"
                            >
                              <p className="text-ink">{act.text}</p>
                              <p className="text-[10px] text-muted">{act.time}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </SpotlightCard>
                  </div>
                </div>
              )}

              {/* MY PRODUCTS TAB */}
              {activeTab === 'products' && (
                <div className="bg-white border border-sand rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif text-2xl font-bold text-ink">
                      My Products ({products.length})
                    </h2>
                    <Link
                      to="/studio"
                      className="px-4 py-2 rounded-xl bg-terracotta text-white text-xs font-semibold"
                    >
                      + New in AI Studio
                    </Link>
                  </div>
                  {products.length === 0 ? (
                    <p className="text-sm text-muted">
                      You have not added any products yet. Open AI Studio to create
                      your first draft!
                    </p>
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-2">
                      {products.map((p) => (
                        <SpotlightCard
                          key={p._id}
                          color="rgba(192, 86, 33, 0.14)"
                          size={280}
                          className="bg-cream border-sand p-4 shadow-sm hover:shadow-md transition"
                        >
                          <div className="flex gap-4 items-center">
                            <img
                              src={p.images?.ai || p.images?.raw || '/images/cobalt-vase.jpg'}
                              alt={p.title}
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = '/images/cobalt-vase.jpg';
                              }}
                              className="w-16 h-16 rounded-xl object-cover border border-sand"
                            />
                            <div className="flex-1 min-w-0">
                              <h3 className="font-serif text-sm font-semibold text-ink truncate">
                                {p.title}
                              </h3>
                              <p className="text-xs text-muted">
                                ₹{p.price?.total} •{' '}
                                <span className="uppercase font-semibold text-terracotta">
                                  {p.status}
                                </span>
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(p._id, p.title)}
                              className="px-3 py-1.5 rounded-xl border border-red-200 bg-white hover:bg-red-50 text-red-600 text-xs font-semibold shrink-0 transition"
                            >
                              Delete
                            </button>
                          </div>
                        </SpotlightCard>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ADD NEW PRODUCT TAB */}
              {activeTab === 'add-product' && (
                <SpotlightCard
                  color="rgba(192, 86, 33, 0.14)"
                  size={340}
                  className="bg-white border-sand hover:border-terracotta transition shadow-sm hover:shadow-md"
                >
                  <Link
                    to="/studio"
                    className="group block p-6"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="space-y-1.5">
                        <h2 className="font-serif text-2xl font-bold text-ink group-hover:text-terracotta transition">
                          Add New Product
                        </h2>
                        <p className="text-sm text-muted">
                          Use the MyCraft AI Studio to upload a raw photo, generate
                          multilingual stories, and get a fair price suggestion.
                        </p>
                        {!artisan?.approved && (
                          <p className="text-xs text-terracotta bg-terracotta/10 p-2.5 rounded-xl mt-2">
                            Note: Your account is currently pending admin approval. You
                            can save drafts in AI Studio, and submit them for publication
                            once approved.
                          </p>
                        )}
                      </div>

                      <span className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-terracotta group-hover:bg-terracotta-dark text-white shrink-0 transition">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="w-7 h-7"
                        >
                          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                          <circle cx="12" cy="13" r="4" />
                        </svg>
                      </span>
                    </div>
                  </Link>
                </SpotlightCard>
              )}

              {/* ORDERS TAB */}
              {activeTab === 'orders' && (
                <div className="bg-white border border-sand rounded-2xl p-6 space-y-4">
                  <h2 className="font-serif text-2xl font-bold text-ink">
                    Orders ({orders.length})
                  </h2>
                  {orders.length === 0 ? (
                    <p className="text-sm text-muted">No orders yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {orders.map((ord) => (
                        <div
                          key={ord._id}
                          className="p-4 rounded-2xl bg-cream border border-sand flex flex-wrap justify-between gap-4 text-sm"
                        >
                          <div>
                            <p className="font-semibold text-ink">
                              Order #{ord._id.slice(-6).toUpperCase()}
                            </p>
                            <p className="text-xs text-muted">
                              Buyer: {ord.buyerId?.name || 'Customer'} •{' '}
                              {new Date(ord.createdAt).toLocaleDateString('en-IN')}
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
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* BULK INQUIRIES TAB */}
              {activeTab === 'bulk' && (
                <div className="bg-white border border-sand rounded-2xl p-6 space-y-4">
                  <h2 className="font-serif text-2xl font-bold text-ink">
                    Bulk Inquiries ({bulkInquiries.length})
                  </h2>
                  {bulkInquiries.length === 0 ? (
                    <p className="text-sm text-muted">
                      No corporate bulk inquiries for your crafts yet.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {bulkInquiries.map((inq) => (
                        <div
                          key={inq._id}
                          className="p-4 rounded-2xl bg-cream border border-sand flex justify-between items-center text-sm"
                        >
                          <div>
                            <p className="font-semibold text-ink">{inq.company}</p>
                            <p className="text-xs text-muted">
                              {inq.productId?.title} • Qty: {inq.quantity} • Est:{' '}
                              {inq.estimatedDays} days
                            </p>
                          </div>
                          <span className="text-xs font-semibold uppercase px-2.5 py-1 rounded-full bg-white border border-sand">
                            {inq.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* MY CRAFT PASSPORT TAB */}
              {activeTab === 'passports' && (
                <div className="bg-white border border-sand rounded-2xl p-6 space-y-4">
                  <h2 className="font-serif text-2xl font-bold text-ink">
                    My Craft Passports ({passports.length})
                  </h2>
                  {passports.length === 0 ? (
                    <p className="text-sm text-muted">
                      No Digital Craft Passports issued yet.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {passports.map((pp) => (
                        <SpotlightCard
                          key={pp._id}
                          color="rgba(192, 86, 33, 0.14)"
                          size={280}
                          className="bg-cream border-sand p-4 shadow-sm hover:shadow-md transition"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
                            <div>
                              <p className="font-semibold text-ink">{pp.code}</p>
                              <p className="text-xs text-muted">
                                {pp.productId?.title || 'Craft'} • Edition {pp.editionNo}
                              </p>
                            </div>
                            <Link
                              to={`/verify?code=${encodeURIComponent(pp.code)}`}
                              className="text-xs font-semibold text-terracotta hover:underline"
                            >
                              Verify Passport →
                            </Link>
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
                  {/* Top Header */}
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
                        onClick={toggleVoiceGuidance}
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

                  {profileSavedMsg && (
                    <div className="p-3 rounded-xl bg-forest/10 border border-forest/20 text-xs text-forest font-medium">
                      {profileSavedMsg}
                    </div>
                  )}

                  {/* Artisan Identity Card */}
                  <SpotlightCard
                    color="rgba(192, 86, 33, 0.14)"
                    size={320}
                    className="bg-white border-sand p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4 min-w-0">
                        <img
                          src={artisan?.avatar || '/images/artisan-1.svg'}
                          alt={artisanDisplayName}
                          className="w-14 h-14 rounded-full object-cover border border-sand shrink-0 bg-cream"
                        />
                        <div className="min-w-0">
                          <h3 className="font-serif text-lg font-bold text-ink truncate">
                            {artisanDisplayName}
                          </h3>
                          <p className="text-xs text-muted truncate">
                            {artisan?.craft || 'Handloom Artisan'}
                          </p>
                          <p className="text-xs text-muted mt-0.5 truncate">
                            {user?.mobileNumber || user?.email}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setEditingProfile((e) => !e)}
                        className="text-xs font-semibold text-terracotta hover:underline shrink-0"
                      >
                        {editingProfile ? 'Cancel' : 'Edit'}
                      </button>
                    </div>
                  </SpotlightCard>

                  {/* Inline Edit Form (shown when Edit or Update is clicked) */}
                  {editingProfile && (
                    <form
                      onSubmit={async (e) => {
                        await handleProfileSave(e);
                        setEditingProfile(false);
                      }}
                      className="bg-white border border-sand rounded-2xl p-5 space-y-4"
                    >
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-medium text-ink mb-1">
                            Full Name
                          </label>
                          <input
                            type="text"
                            required
                            value={profileForm.fullName}
                            onChange={(e) =>
                              setProfileForm({ ...profileForm, fullName: e.target.value })
                            }
                            className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-ink mb-1">
                            Artisan / Business Name
                          </label>
                          <input
                            type="text"
                            required
                            value={profileForm.displayName}
                            onChange={(e) =>
                              setProfileForm({ ...profileForm, displayName: e.target.value })
                            }
                            className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm"
                          />
                        </div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-3">
                        <input
                          type="text"
                          required
                          placeholder="State"
                          value={profileForm.state}
                          onChange={(e) =>
                            setProfileForm({ ...profileForm, state: e.target.value })
                          }
                          className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm"
                        />
                        <input
                          type="text"
                          placeholder="District"
                          value={profileForm.district}
                          onChange={(e) =>
                            setProfileForm({ ...profileForm, district: e.target.value })
                          }
                          className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm"
                        />
                        <input
                          type="text"
                          placeholder="Village / Town"
                          value={profileForm.village}
                          onChange={(e) =>
                            setProfileForm({ ...profileForm, village: e.target.value })
                          }
                          className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm"
                        />
                      </div>

                      <input
                        type="text"
                        required
                        placeholder="Craft Specialization"
                        value={profileForm.craft}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, craft: e.target.value })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm"
                      />

                      <textarea
                        rows="2"
                        placeholder="Short Biography"
                        value={profileForm.bio}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, bio: e.target.value })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm"
                      />

                      <button
                        type="submit"
                        className="px-5 py-2 rounded-xl bg-terracotta hover:bg-terracotta-dark text-white text-xs font-semibold"
                      >
                        Save Changes
                      </button>
                    </form>
                  )}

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
                        onClick={toggleVoiceGuidance}
                        className={`px-3.5 py-1 rounded-full text-xs font-semibold transition ${
                          voiceGuidance
                            ? 'bg-forest/15 text-forest'
                            : 'bg-sand/60 text-muted'
                        }`}
                      >
                        {voiceGuidance ? 'On' : 'Off'}
                      </button>
                    </div>

                    <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <span className="w-8 h-8 rounded-lg bg-forest/10 text-forest flex items-center justify-center text-sm shrink-0">
                          📍
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-ink">Workshop Location</p>
                          <p className="text-xs text-muted">
                            {[artisan?.village || artisan?.city, artisan?.district, artisan?.state]
                              .filter(Boolean)
                              .join(', ') || 'India'}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEditingProfile(true)}
                        className="text-xs font-semibold text-terracotta hover:underline"
                      >
                        Update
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
                        Toll-free Artisan Helpline: <strong>1800-123-CRAFT</strong> (Mon–Sat, 9 AM – 6 PM)
                      </p>
                    )}
                  </SpotlightCard>

                  {/* Switch to Buyer Marketplace */}
                  <SpotlightCard
                    color="rgba(192, 86, 33, 0.12)"
                    size={260}
                    className="bg-white border-sand hover:bg-cream transition shadow-sm"
                  >
                    <Link
                      to="/shop"
                      className="block w-full py-3 text-center text-xs font-semibold text-ink"
                    >
                      → Switch to Customer Marketplace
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

export default Dashboard;
