import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  LayoutDashboard,
  Clock,
  UserCheck,
  Flag,
  Boxes,
  Package,
  History,
  LogOut,
} from 'lucide-react';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import InteractiveHoverButton from '../components/ui/interactive-hover-button';
import { SpotlightCard } from '../components/ui/spotlight-card';
import { LumaSpin } from '../components/ui/luma-spin';
import {
  Sidebar,
  SidebarBody,
  SidebarItem,
  useSidebar,
} from '../components/ui/sidebar';

const ADMIN_NAV_ITEMS = [
  { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
  { id: 'pending-products', label: 'Pending Products', Icon: Clock },
  { id: 'pending-artisans', label: 'Pending Artisans', Icon: UserCheck },
  { id: 'flags', label: 'Duplicate Flags', Icon: Flag },
  { id: 'bulk', label: 'Bulk Inquiries', Icon: Boxes },
  { id: 'all-products', label: 'All Products', Icon: Package },
  { id: 'price-history', label: 'Price History', Icon: History },
];

function AdminSidebarInner({ user, activeSection, onSelectSection, onLogout, counts }) {
  const { open } = useSidebar();
  const displayName = user?.name || 'Admin';

  return (
    <SidebarBody title="Admin Dashboard" className="justify-between gap-6">
      <div className="space-y-4">
        {/* Identity Header */}
        <div
          className={`flex items-center gap-3 pb-3 border-b border-sand ${
            open ? 'px-1.5' : 'md:justify-center'
          }`}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-sand bg-indigo/15 font-serif text-base font-bold text-indigo">
            {displayName.charAt(0).toUpperCase()}
          </div>
          <div className={`min-w-0 ${open ? 'block' : 'md:hidden'}`}>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-indigo truncate">
              Admin
            </p>
            <p className="font-serif text-sm font-bold text-ink truncate">
              {displayName}
            </p>
          </div>
        </div>

        {/* Navigation Items */}
        <div className="flex flex-col gap-1.5">
          {ADMIN_NAV_ITEMS.map(({ id, label, Icon }) => {
            const count = counts[id];
            const itemLabel =
              typeof count === 'number' && open ? `${label} (${count})` : label;
            return (
              <SidebarItem
                key={id}
                label={itemLabel}
                icon={<Icon className="h-5 w-5" />}
                active={activeSection === id}
                onClick={() => onSelectSection(id)}
              />
            );
          })}
        </div>
      </div>

      {/* Footer Logout */}
      <div className="border-t border-sand pt-3">
        <SidebarItem
          label="Logout"
          icon={<LogOut className="h-5 w-5" />}
          onClick={onLogout}
          danger
        />
      </div>
    </SidebarBody>
  );
}

function Admin() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('overview');
  const [pendingArtisans, setPendingArtisans] = useState([]);
  const [pendingProducts, setPendingProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [priceChanges, setPriceChanges] = useState([]);
  const [flags, setFlags] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleLogout = async () => {
    await logout();
    navigate('/auth/artisan/login', { replace: true });
  };

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [pendingRes, flagsRes, bulkRes, productsRes, priceRes] = await Promise.all([
        api.get('/admin/pending'),
        api.get('/admin/flags'),
        api.get('/bulk'),
        api.get('/admin/products'),
        api.get('/admin/price-history').catch(() => ({ data: [] })),
      ]);
      setPendingArtisans(pendingRes.data.artisans || []);
      setPendingProducts(pendingRes.data.products || []);
      setFlags(flagsRes.data || []);
      setInquiries(bulkRes.data || []);
      setAllProducts(productsRes.data || []);
      setPriceChanges(Array.isArray(priceRes.data) ? priceRes.data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleDecision = async (id, type, action) => {
    setMessage('');
    setError('');
    try {
      const { data } = await api.put(`/admin/approve/${id}`, { type, action });
      setMessage(data.message || 'Updated successfully');
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed');
    }
  };

  const updateInquiryStatus = async (id, status) => {
    try {
      await api.put(`/bulk/${id}`, { status });
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update inquiry');
    }
  };

  const handleDeleteProduct = async (productId, title) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setMessage('');
    setError('');
    try {
      const { data } = await api.delete(`/admin/products/${productId}`);
      setMessage(data.message || 'Product deleted');
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete product');
    }
  };

  const sectionCounts = {
    'pending-products': pendingProducts.length,
    'pending-artisans': pendingArtisans.length,
    flags: flags.length,
    bulk: inquiries.length,
    'all-products': allProducts.length,
    'price-history': priceChanges.length,
  };

  const showSection = (id) => activeSection === 'overview' || activeSection === id;

  return (
    <div className="relative min-h-[calc(100vh-4rem)] bg-cream overflow-x-clip">
      <img
        src="/images/bg-dashboard-mandala.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none fixed inset-0 w-full h-full object-cover opacity-[0.35] mix-blend-multiply z-0"
      />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-6 lg:py-8 flex flex-col md:flex-row gap-6">
        <Sidebar>
          <AdminSidebarInner
            user={user}
            activeSection={activeSection}
            onSelectSection={setActiveSection}
            onLogout={handleLogout}
            counts={sectionCounts}
          />
        </Sidebar>

        <main className="flex-1 min-w-0 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-indigo">
                Admin Dashboard
              </span>
              <h1 className="font-serif text-3xl font-bold text-ink mt-1">
                Welcome, {user?.name}
              </h1>
              <p className="text-sm text-muted mt-1">
                Review artisan registrations, approve AI Studio products, check
                duplicate photo flags, and manage bulk inquiries.
              </p>
            </div>
            <InteractiveHoverButton
              type="button"
              size="sm"
              onClick={loadAll}
              text="Refresh"
            />
          </div>

          {/* Summary Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <SpotlightCard color="rgba(192, 86, 33, 0.14)" size={260} className="bg-white border-sand p-5 shadow-sm hover:shadow-md transition">
              <p className="text-xs text-muted">Pending Products</p>
              <p className="font-serif text-3xl font-bold text-terracotta mt-1">
                {pendingProducts.length}
              </p>
            </SpotlightCard>
            <SpotlightCard color="rgba(192, 86, 33, 0.14)" size={260} className="bg-white border-sand p-5 shadow-sm hover:shadow-md transition">
              <p className="text-xs text-muted">Pending Artisans</p>
              <p className="font-serif text-3xl font-bold text-indigo mt-1">
                {pendingArtisans.length}
              </p>
            </SpotlightCard>
            <SpotlightCard color="rgba(192, 86, 33, 0.14)" size={260} className="bg-white border-sand p-5 shadow-sm hover:shadow-md transition">
              <p className="text-xs text-muted">Duplicate Photo Flags</p>
              <p className="font-serif text-3xl font-bold text-red-600 mt-1">
                {flags.length}
              </p>
            </SpotlightCard>
            <SpotlightCard color="rgba(192, 86, 33, 0.14)" size={260} className="bg-white border-sand p-5 shadow-sm hover:shadow-md transition">
              <p className="text-xs text-muted">Bulk Inquiries</p>
              <p className="font-serif text-3xl font-bold text-forest mt-1">
                {inquiries.length}
              </p>
            </SpotlightCard>
          </div>

          {message && (
            <div className="p-3.5 rounded-xl bg-forest/10 border border-forest/20 text-sm text-forest font-medium">
              {message}
            </div>
          )}
          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center gap-4 text-sm text-muted">
              <LumaSpin label="Loading dashboard" />
              <span>Loading dashboard...</span>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSection}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-8"
              >
                {/* 1. Pending Products */}
                {showSection('pending-products') && (
                <section className="bg-white border border-sand rounded-3xl p-6 space-y-4">
            <h2 className="font-serif text-xl font-bold text-ink">
              Pending Products ({pendingProducts.length})
            </h2>
            {pendingProducts.length === 0 ? (
              <p className="text-sm text-muted">No products waiting for approval.</p>
            ) : (
              <div className="space-y-3">
                {pendingProducts.map((prod) => (
                  <div
                    key={prod._id}
                    className="p-4 rounded-2xl bg-cream border border-sand flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={prod.images?.ai || prod.images?.raw}
                        alt={prod.title}
                        className="w-16 h-16 rounded-xl object-cover border border-sand"
                      />
                      <div>
                        <h3 className="font-serif text-base font-semibold text-ink">
                          {prod.title}
                        </h3>
                        <p className="text-xs text-muted">
                          By {prod.artisanId?.displayName || 'Artisan'} ({prod.state}) • ₹
                          {prod.price?.total} • Passport: {prod.passportCode || 'Pending'}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <InteractiveHoverButton
                        type="button"
                        size="sm"
                        onClick={() => handleDecision(prod._id, 'product', 'approve')}
                        text="Approve (Go Live)"
                      />
                      <InteractiveHoverButton
                        type="button"
                        size="sm"
                        onClick={() => handleDecision(prod._id, 'product', 'reject')}
                        text="Reject"
                      />
                      <InteractiveHoverButton
                        type="button"
                        size="sm"
                        onClick={() => handleDeleteProduct(prod._id, prod.title)}
                        text="Delete"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
          )}

          {/* 2. Pending Artisans */}
          {showSection('pending-artisans') && (
          <section className="bg-white border border-sand rounded-3xl p-6 space-y-4">
            <h2 className="font-serif text-xl font-bold text-ink">
              Pending Artisans ({pendingArtisans.length})
            </h2>
            {pendingArtisans.length === 0 ? (
              <p className="text-sm text-muted">All registered artisans are approved.</p>
            ) : (
              <div className="space-y-3">
                {pendingArtisans.map((art) => (
                  <div
                    key={art._id}
                    className="p-4 rounded-2xl bg-cream border border-sand flex flex-wrap items-center justify-between gap-4"
                  >
                    <div>
                      <h3 className="font-serif text-base font-semibold text-ink">
                        {art.displayName}
                      </h3>
                      <p className="text-xs text-muted">
                        {art.craft} • {art.city ? `${art.city}, ` : ''}
                        {art.state}
                      </p>
                    </div>
                    <InteractiveHoverButton
                      type="button"
                      size="sm"
                      onClick={() => handleDecision(art._id, 'artisan', 'approve')}
                      text="Approve Artisan"
                    />
                  </div>
                ))}
              </div>
            )}
          </section>
          )}

          {/* 3. Flagged Duplicate Photos */}
          {showSection('flags') && (
          <section className="bg-white border border-sand rounded-3xl p-6 space-y-4">
            <h2 className="font-serif text-xl font-bold text-ink">
              Flagged Duplicate Photos ({flags.length})
            </h2>
            {flags.length === 0 ? (
              <p className="text-sm text-muted">No duplicate photo flags detected.</p>
            ) : (
              <div className="space-y-3">
                {flags.map((flag) => (
                  <div
                    key={flag._id}
                    className="p-4 rounded-2xl bg-red-50/70 border border-red-200 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div>
                        <p className="text-sm font-semibold text-red-800">
                          ⚠ {flag.productId?.title || 'Product'} (Passport: {flag.code})
                        </p>
                        <p className="text-xs text-red-700">
                          Artisan: {flag.artisanId?.displayName} • Photo Hash:{' '}
                          <code className="font-mono">{flag.photoHash}</code>
                          {flag.photoPHash && (
                            <>
                              {' '}• dHash: <code className="font-mono">{flag.photoPHash}</code>
                            </>
                          )}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <div className="flex items-center gap-2 bg-white/80 border border-red-200 rounded-xl p-1.5">
                          <img
                            src={flag.productId?.images?.raw || flag.productId?.images?.ai}
                            alt="Flagged upload"
                            className="w-14 h-14 rounded-lg object-cover border border-sand"
                          />
                          <span className="text-[11px] font-medium text-red-800 pr-1">
                            New Upload
                          </span>
                        </div>
                        {flag.matchedProductId && (
                          <div className="flex items-center gap-2 bg-white/80 border border-red-200 rounded-xl p-1.5">
                            <img
                              src={
                                flag.matchedProductId.images?.raw ||
                                flag.matchedProductId.images?.ai
                              }
                              alt={flag.matchedProductId.title}
                              className="w-14 h-14 rounded-lg object-cover border border-sand"
                            />
                            <div className="pr-1">
                              <p className="text-[11px] font-semibold text-ink">
                                Matched Craft
                              </p>
                              <p className="text-[10px] text-muted truncate max-w-[140px]">
                                {flag.matchedProductId.title}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    {flag.productId?._id && flag.productId?.status !== 'rejected' && (
                      <InteractiveHoverButton
                        type="button"
                        size="sm"
                        onClick={() =>
                          handleDecision(flag.productId._id, 'product', 'reject')
                        }
                        text="Reject Duplicate"
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
          )}

          {/* 4. Bulk Inquiries */}
          {showSection('bulk') && (
          <section className="bg-white border border-sand rounded-3xl p-6 space-y-4">
            <h2 className="font-serif text-xl font-bold text-ink">
              Bulk Inquiries ({inquiries.length})
            </h2>
            {inquiries.length === 0 ? (
              <p className="text-sm text-muted">No bulk inquiries yet.</p>
            ) : (
              <div className="space-y-3">
                {inquiries.map((inq) => (
                  <div
                    key={inq._id}
                    className="p-4 rounded-2xl bg-cream border border-sand flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <p className="font-semibold text-sm text-ink">
                        {inq.company} ({inq.email})
                      </p>
                      <p className="text-xs text-muted">
                        {inq.productId?.title || 'Craft'} • Qty: {inq.quantity} • Est:{' '}
                        {inq.estimatedDays} days • Quote: ₹
                        {inq.quote?.toLocaleString('en-IN')}
                        {inq.sampleRequested ? ' • Sample Requested' : ''}
                      </p>
                    </div>
                    <select
                      value={inq.status}
                      onChange={(e) => updateInquiryStatus(inq._id, e.target.value)}
                      className="px-3 py-1.5 rounded-xl border border-sand bg-white text-xs font-semibold"
                    >
                      <option value="new">new</option>
                      <option value="quoted">quoted</option>
                      <option value="accepted">accepted</option>
                      <option value="in_production">in_production</option>
                      <option value="shipped">shipped</option>
                    </select>
                  </div>
                ))}
              </div>
            )}
          </section>
          )}

          {/* 5. All Added Products (Manage / Delete) */}
          {showSection('all-products') && (
          <section className="bg-white border border-sand rounded-3xl p-6 space-y-4">
            <h2 className="font-serif text-xl font-bold text-ink">
              All Products ({allProducts.length})
            </h2>
            {allProducts.length === 0 ? (
              <p className="text-sm text-muted">No products found.</p>
            ) : (
              <div className="space-y-3">
                {allProducts.map((prod) => (
                  <div
                    key={prod._id}
                    className="p-4 rounded-2xl bg-cream border border-sand flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <img
                        src={prod.images?.ai || prod.images?.raw || '/images/cobalt-vase.jpg'}
                        alt={prod.title}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = '/images/cobalt-vase.jpg';
                        }}
                        className="w-14 h-14 rounded-xl object-cover border border-sand shrink-0"
                      />
                      <div className="min-w-0">
                        <h3 className="font-serif text-sm font-semibold text-ink truncate">
                          {prod.title}
                        </h3>
                        <p className="text-xs text-muted truncate">
                          By {prod.artisanId?.displayName || 'Artisan'} • ₹{prod.price?.total} •{' '}
                          <span className="uppercase font-semibold text-terracotta">
                            {prod.status}
                          </span>
                        </p>
                      </div>
                    </div>

                    <InteractiveHoverButton
                      type="button"
                      size="sm"
                      onClick={() => handleDeleteProduct(prod._id, prod.title)}
                      text="Delete"
                    />
                  </div>
                ))}
              </div>
            )}
          </section>
          )}

          {/* 6. Recent Price Changes (Read-only) */}
          {showSection('price-history') && (
          <section className="bg-white border border-sand rounded-3xl p-6 space-y-4">
            <h2 className="font-serif text-xl font-bold text-ink">
              Recent Price Changes ({priceChanges.length})
            </h2>
            {priceChanges.length === 0 ? (
              <p className="text-sm text-muted">No price history recorded yet.</p>
            ) : (
              <div className="overflow-x-auto -mx-2 px-2">
                <table className="w-full min-w-[520px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-sand text-muted uppercase">
                      <th className="py-2 pr-3">Product</th>
                      <th className="py-2 pr-3">Old Price</th>
                      <th className="py-2 pr-3">New Price</th>
                      <th className="py-2 pr-3">Changed By</th>
                      <th className="py-2">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sand/60">
                    {priceChanges.map((row) => (
                      <tr key={row._id}>
                        <td className="py-2.5 pr-3 font-semibold text-ink">
                          {row.productTitle}
                        </td>
                        <td className="py-2.5 pr-3 text-muted">
                          {row.oldPrice !== null
                            ? `₹${Number(row.oldPrice).toLocaleString('en-IN')}`
                            : 'Initial'}
                        </td>
                        <td className="py-2.5 pr-3 font-semibold text-terracotta">
                          ₹{Number(row.newPrice).toLocaleString('en-IN')}
                        </td>
                        <td className="py-2.5 pr-3 uppercase text-[11px] font-semibold text-indigo">
                          {row.changedBy}
                        </td>
                        <td className="py-2.5 text-muted">
                          {new Date(row.createdAt).toLocaleDateString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
          )}
              </motion.div>
            </AnimatePresence>
          )}
        </main>
      </div>
    </div>
  );
}

export default Admin;
