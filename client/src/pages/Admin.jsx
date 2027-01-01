import { useEffect, useState } from 'react';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import InteractiveHoverButton from '../components/ui/interactive-hover-button';
import { SpotlightCard } from '../components/ui/spotlight-card';
import { LumaSpin } from '../components/ui/luma-spin';

function Admin() {
  const { user } = useAuth();
  const [pendingArtisans, setPendingArtisans] = useState([]);
  const [pendingProducts, setPendingProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [priceChanges, setPriceChanges] = useState([]);
  const [flags, setFlags] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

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

  return (
    <div className="relative min-h-[calc(100vh-4rem)] bg-cream overflow-hidden">
      <img
        src="/images/bg-dashboard-mandala.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none fixed inset-0 w-full h-full object-cover opacity-[0.35] mix-blend-multiply z-0"
      />
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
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
        <div className="space-y-8">
          {/* 1. Pending Products */}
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

          {/* 2. Pending Artisans */}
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

          {/* 3. Flagged Duplicate Photos */}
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

          {/* 4. Bulk Inquiries */}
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

          {/* 5. All Added Products (Manage / Delete) */}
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

          {/* 6. Recent Price Changes (Read-only) */}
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
        </div>
      )}
      </div>
    </div>
  );
}

export default Admin;
