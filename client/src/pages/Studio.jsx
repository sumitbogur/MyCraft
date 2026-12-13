import { useEffect, useState } from 'react';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import InteractiveHoverButton from '../components/ui/interactive-hover-button';
import { SpotlightCard } from '../components/ui/spotlight-card';

function Studio() {
  const { user, artisan } = useAuth();

  // Upload form state
  const [file, setFile] = useState(null);
  const [note, setNote] = useState('');
  const [materialCost, setMaterialCost] = useState(200);
  const [labourHours, setLabourHours] = useState(4);

  // Active draft being reviewed/edited
  const [draft, setDraft] = useState(null);
  const [priceRange, setPriceRange] = useState(null);
  const [passport, setPassport] = useState(null);
  const [mockMode, setMockMode] = useState(true);

  // Editable review fields
  const [title, setTitle] = useState('');
  const [storyEn, setStoryEn] = useState('');
  const [storyHi, setStoryHi] = useState('');
  const [category, setCategory] = useState('Home Decor');
  const [finalPrice, setFinalPrice] = useState('');

  // Artisan's existing products
  const [myProducts, setMyProducts] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadMine = async () => {
    try {
      const { data } = await api.get('/studio/mine');
      setMyProducts(data);
    } catch {
      // Ignore if DB not connected yet
    }
  };

  useEffect(() => {
    loadMine();
  }, []);

  const populateReview = (product) => {
    setDraft(product);
    setTitle(product.title || '');
    setStoryEn(product.story?.en || '');
    setStoryHi(product.story?.hi || '');
    setCategory(product.category || 'Home Decor');
    setFinalPrice(product.price?.total || '');
  };

  // Upload raw photo and run AI pipeline
  const handleUploadAndProcess = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please choose a craft photo first.');
      return;
    }

    setBusy(true);
    setError('');
    setMessage('');

    try {
      const formData = new FormData();
      formData.append('photo', file);
      formData.append('note', note);
      formData.append('materialCost', materialCost);
      formData.append('labourHours', labourHours);

      const uploadRes = await api.post('/studio/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const processRes = await api.post(`/studio/${uploadRes.data._id}/process`, {
        note,
        materialCost,
        labourHours,
      });

      populateReview(processRes.data.product);
      setPriceRange(processRes.data.priceSuggestion);
      setPassport(processRes.data.passport);
      setMockMode(processRes.data.mockMode);
      setMessage('AI Studio draft ready! Review the details and set your final price.');
      await loadMine();
    } catch (err) {
      setError(err.response?.data?.message || 'Upload or AI processing failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveEdits = async () => {
    if (!draft) return;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const { data } = await api.put(`/studio/${draft._id}`, {
        title,
        storyEn,
        storyHi,
        category,
        finalPrice: Number(finalPrice),
      });
      populateReview(data);
      setMessage('Draft saved with your edits.');
      await loadMine();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save edits.');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitForApproval = async () => {
    if (!draft) return;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      // Save latest edits first, then submit for admin approval
      await api.put(`/studio/${draft._id}`, {
        title,
        storyEn,
        storyHi,
        category,
        finalPrice: Number(finalPrice),
      });
      const { data } = await api.post(`/studio/${draft._id}/submit`);
      populateReview(data.product);
      setMessage('Submitted for Admin approval! Status is now "pending".');
      await loadMine();
    } catch (err) {
      setError(err.response?.data?.message || 'Submit failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] bg-cream overflow-hidden">
      <img
        src="/images/bg-studio-mandala.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none fixed inset-0 w-full h-full object-cover opacity-[0.35] mix-blend-multiply z-0"
      />
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-terracotta">
            Artisan AI Studio
          </span>
          <h1 className="font-serif text-3xl font-bold text-ink mt-1">
            Welcome, {artisan?.displayName || user?.name}
          </h1>
          <p className="text-sm text-muted mt-1">
            Upload a phone photo and short note. AI prepares the listing; you set
            the final price and Admin approves before publishing.
          </p>
        </div>
        <span className="text-xs font-medium px-3 py-1 rounded-full bg-sand/70 text-ink">
          {mockMode ? 'AI Mode: Mock (No API Key Needed)' : 'AI Mode: Live LLM'}
        </span>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}
      {message && (
        <div className="p-4 rounded-xl bg-forest/10 border border-forest/20 text-sm text-forest font-medium">
          {message}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-2 items-start">
        {/* Left: Upload form */}
        <SpotlightCard
          color="rgba(192, 86, 33, 0.12)"
          size={340}
          className="bg-white border-sand rounded-3xl p-6 shadow-sm"
        >
        <form
          onSubmit={handleUploadAndProcess}
          className="space-y-4"
        >
          <h2 className="font-serif text-xl font-bold text-ink">
            1. Upload Craft Photo &amp; Note
          </h2>

          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Raw Phone Photo (JPG/PNG)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full text-sm text-muted file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-cream file:text-terracotta hover:file:bg-sand/50"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Short Craft Note / Voice Transcript
            </label>
            <textarea
              rows="3"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Hand-painted cobalt blue pottery vase made with quartz powder..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-sand bg-cream text-sm focus:outline-none focus:border-terracotta"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-ink mb-1">
                Material Cost (₹)
              </label>
              <input
                type="number"
                min="0"
                value={materialCost}
                onChange={(e) => setMaterialCost(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink mb-1">
                Labour Hours
              </label>
              <input
                type="number"
                min="1"
                value={labourHours}
                onChange={(e) => setLabourHours(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm"
              />
            </div>
          </div>

          <InteractiveHoverButton
            type="submit"
            disabled={busy}
            text={busy ? 'Processing with AI...' : 'Upload & Run AI Studio'}
            className="w-full py-3"
          />
        </form>
        </SpotlightCard>

        {/* Right: AI Review & Artisan Approval */}
        <SpotlightCard
          color="rgba(192, 86, 33, 0.12)"
          size={360}
          className="bg-white border-sand rounded-3xl p-6 space-y-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-bold text-ink">
              2. Review AI Draft &amp; Set Price
            </h2>
            {draft && (
              <span className="text-xs font-semibold uppercase px-2.5 py-1 rounded-full bg-cream border border-sand text-ink">
                Status: {draft.status}
              </span>
            )}
          </div>

          {!draft ? (
            <p className="text-sm text-muted py-8 text-center">
              Upload a photo on the left (or select a draft below) to review AI
              suggestions.
            </p>
          ) : (
            <div className="space-y-4">
              <div className="bg-cream border border-sand rounded-2xl overflow-hidden aspect-[4/3]">
                <img
                  src={draft.images.ai || draft.images.raw}
                  alt={draft.title}
                  className="w-full h-full object-cover"
                />
              </div>

              {passport && (
                <div className="p-3 rounded-xl bg-cream border border-sand text-xs flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Passport: <strong>{passport.code}</strong>
                  </span>
                  {passport.duplicateFlag && (
                    <span className="text-red-600 font-semibold">
                      ⚠ Similar photo detected (flagged for Admin)
                    </span>
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-ink mb-1">
                  Product Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-ink mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm"
                >
                  <option>Home Decor</option>
                  <option>Wall Art</option>
                  <option>Toys &amp; Gifts</option>
                  <option>Textiles</option>
                  <option>Dining &amp; Kitchen</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-ink mb-1">
                  Story (English)
                </label>
                <textarea
                  rows="3"
                  value={storyEn}
                  onChange={(e) => setStoryEn(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-ink mb-1">
                  Story (हिन्दी)
                </label>
                <textarea
                  rows="2"
                  value={storyHi}
                  onChange={(e) => setStoryHi(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-ink mb-1">
                  Your Final Price (₹){' '}
                  {priceRange && (
                    <span className="text-muted font-normal">
                      — AI suggested: ₹{priceRange.suggestedMin} – ₹
                      {priceRange.suggestedMax}
                    </span>
                  )}
                </label>
                <input
                  type="number"
                  min="1"
                  value={finalPrice}
                  onChange={(e) => setFinalPrice(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm font-semibold"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <InteractiveHoverButton
                  type="button"
                  size="sm"
                  onClick={handleSaveEdits}
                  disabled={busy}
                  text="Save Draft"
                  className="flex-1 py-2.5"
                />
                <InteractiveHoverButton
                  type="button"
                  size="sm"
                  onClick={handleSubmitForApproval}
                  disabled={busy || draft.status === 'pending' || draft.status === 'live'}
                  text={
                    draft.status === 'pending'
                      ? 'Pending Admin Approval'
                      : draft.status === 'live'
                      ? 'Live on Shop'
                      : 'Submit for Approval'
                  }
                  className="flex-1 py-2.5"
                />
              </div>
            </div>
          )}
        </SpotlightCard>
      </div>

      {/* Artisan's Existing Uploads */}
      <div className="space-y-4">
        <h2 className="font-serif text-2xl font-bold text-ink">
          Your Studio Crafts ({myProducts.length})
        </h2>
        {myProducts.length === 0 ? (
          <p className="text-sm text-muted">No crafts uploaded yet.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {myProducts.map((item) => (
              <SpotlightCard
                key={item._id}
                color="rgba(192, 86, 33, 0.14)"
                size={260}
                className="bg-white border-sand p-4 shadow-sm hover:shadow-md transition"
              >
                <div className="flex gap-4 items-center">
                  <img
                    src={item.images?.ai || item.images?.raw || '/images/cobalt-vase.jpg'}
                    alt={item.title}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/images/cobalt-vase.jpg';
                    }}
                    className="w-16 h-16 rounded-xl object-cover border border-sand"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-serif text-sm font-semibold text-ink truncate">
                      {item.title}
                    </h3>
                    <p className="text-xs text-muted">
                      ₹{item.price?.total} •{' '}
                      <span className="uppercase font-semibold text-terracotta">
                        {item.status}
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={() => populateReview(item)}
                      className="text-xs font-semibold text-indigo hover:underline mt-1"
                    >
                      Open in Review
                    </button>
                  </div>
                </div>
              </SpotlightCard>
            ))}
          </div>
        )}
      </div>
      </div>
    </div>
  );
}

export default Studio;
