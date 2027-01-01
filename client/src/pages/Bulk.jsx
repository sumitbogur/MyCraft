import { useEffect, useState } from 'react';
import api from '../api/api';
import { useAuthLang } from '../context/AuthLangContext';
import InteractiveHoverButton from '../components/ui/interactive-hover-button';
import mockProducts from '../mock/products.json';
import mockArtisans from '../mock/artisans.json';

function Bulk() {
  const { t } = useAuthLang();
  const [products, setProducts] = useState(mockProducts);
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState(50);
  const [targetDate, setTargetDate] = useState('');
  const [sampleRequested, setSampleRequested] = useState(false);
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');

  const [estimate, setEstimate] = useState(null);
  const [submitted, setSubmitted] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const { data } = await api.get('/products');
        if (data?.length) {
          setProducts(data);
          setProductId(data[0]._id);
          return;
        }
      } catch {
        // Fallback to mock products if DB isn't connected yet
      }
      setProductId(mockProducts[0].id);
    };
    loadProducts();
  }, []);

  const handleEstimate = async () => {
    if (!productId) return;
    setError('');
    try {
      const { data } = await api.post('/bulk/estimate', {
        productId,
        quantity,
        sampleRequested,
      });
      setEstimate(data);
    } catch {
      // Local fallback estimate when DB is disconnected
      const prod = products.find((p) => (p._id || p.id) === productId);
      const art = mockArtisans.find((a) => a.id === prod?.artisanId);
      const cap = art?.dailyCapacity || 8;
      const qty = Math.max(1, Number(quantity) || 1);
      const unitPrice = prod?.price?.total || 1000;
      const discount = qty >= 100 ? 0.15 : qty >= 25 ? 0.1 : 0;
      const estimatedUnitPrice = Math.round(unitPrice * (1 - discount));
      const sampleFee = sampleRequested ? unitPrice : 0;
      setEstimate({
        quantity: qty,
        dailyCapacity: cap,
        packingDays: 2,
        estimatedDays: Math.ceil(qty / cap) + 2,
        estimatedUnitPrice,
        discountPercent: Math.round(discount * 100),
        sampleFee,
        estimatedTotal: estimatedUnitPrice * qty + sampleFee,
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const { data } = await api.post('/bulk/inquiry', {
        company,
        email,
        productId,
        quantity,
        targetDate,
        sampleRequested,
      });
      setSubmitted(data.inquiry);
      setEstimate(data.estimate);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Could not save inquiry. Make sure MongoDB Atlas is connected.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div>
        <span className="text-xs font-semibold uppercase tracking-widest text-indigo">
          Corporate &amp; Event Gifting
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink mt-1">
          {t.bulkTitle}
        </h1>
        <p className="text-sm text-muted mt-1">
          {t.bulkSub}
        </p>
      </div>

      {submitted && (
        <div className="p-5 rounded-2xl bg-forest/10 border border-forest/30 space-y-1">
          <p className="font-semibold text-forest">
            ✓ Bulk Inquiry Submitted!
          </p>
          <p className="text-xs text-ink">
            Reference ID: <strong>{submitted._id}</strong> • Estimated Lead Time:{' '}
            <strong>{submitted.estimatedDays} days</strong> • Status:{' '}
            <strong className="uppercase">{submitted.status}</strong> (sent to Admin)
          </p>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-2 items-start">
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-sand rounded-3xl p-6 space-y-4"
        >
          <h2 className="font-serif text-xl font-bold text-ink">
            Request a Bulk Quote
          </h2>

          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Select Craft Product
            </label>
            <select
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-sand bg-cream text-sm"
            >
              {products.map((p) => (
                <option key={p._id || p.id} value={p._id || p.id}>
                  {p.title} (₹{p.price.total})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-ink mb-1">
                Quantity (units)
              </label>
              <input
                type="number"
                min="5"
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink mb-1">
                Target Delivery Date
              </label>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={sampleRequested}
              onChange={(e) => setSampleRequested(e.target.checked)}
              className="accent-indigo w-4 h-4"
            />
            <span className="text-ink">Request a paid physical sample first</span>
          </label>

          <InteractiveHoverButton
            type="button"
            onClick={handleEstimate}
            text="Calculate Lead Time & Price Estimate"
            className="w-full py-2.5"
          />

          <div className="pt-3 border-t border-sand space-y-3">
            <input
              type="text"
              required
              placeholder="Company / Organization Name"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm"
            />
            <input
              type="email"
              required
              placeholder="Work Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm"
            />
            <InteractiveHoverButton
              type="submit"
              disabled={busy}
              text={busy ? 'Submitting...' : 'Submit Bulk Inquiry'}
              className="w-full py-3"
            />
          </div>
        </form>

        {/* Estimate summary card */}
        <div className="bg-white border border-sand rounded-3xl p-6 space-y-4">
          <h2 className="font-serif text-xl font-bold text-ink">
            Lead-Time &amp; Cost Estimate
          </h2>

          {!estimate ? (
            <p className="text-sm text-muted py-8 text-center">
              Click <strong>Calculate Lead Time &amp; Price Estimate</strong> to
              see production days based on the artisan&apos;s daily capacity.
            </p>
          ) : (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-cream border border-sand rounded-2xl p-4">
                <div>
                  <p className="text-xs text-muted">Estimated Lead Time</p>
                  <p className="font-serif text-2xl font-bold text-indigo">
                    {estimate.estimatedDays} days
                  </p>
                  <p className="text-[11px] text-muted">
                    {estimate.dailyCapacity}/day + {estimate.packingDays} packing days
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted">Estimated Total</p>
                  <p className="font-serif text-2xl font-bold text-terracotta">
                    ₹{estimate.estimatedTotal.toLocaleString('en-IN')}
                  </p>
                  <p className="text-[11px] text-muted">
                    ₹{estimate.estimatedUnitPrice}/unit ({estimate.discountPercent}% bulk off)
                  </p>
                </div>
              </div>

              {estimate.sampleFee > 0 && (
                <p className="text-xs text-muted">
                  Includes paid sample fee: <strong>₹{estimate.sampleFee}</strong>
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Bulk;
