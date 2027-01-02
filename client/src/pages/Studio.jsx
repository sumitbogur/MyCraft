import { useEffect, useState } from 'react';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useAuthLang } from '../context/AuthLangContext';
import InteractiveHoverButton from '../components/ui/interactive-hover-button';
import { SpotlightCard } from '../components/ui/spotlight-card';
import StudioUploadWizard from '../components/features/studio/StudioUploadWizard';

const REVIEW_LANGS = [
  { code: 'en', label: 'EN' },
  { code: 'kn', label: 'ಕನ್ನಡ' },
  { code: 'hi', label: 'हिन्दी' },
];

function Studio() {
  const { user, artisan } = useAuth();
  const { t, lang: siteLang } = useAuthLang();

  // Step 1 metadata synced from wizard for regenerate-story
  const [region, setRegion] = useState(artisan?.state || '');
  const [materialsInput, setMaterialsInput] = useState('');
  const [note, setNote] = useState('');

  // Active draft & AI metadata
  const [draft, setDraft] = useState(null);
  const [sources, setSources] = useState({ copy: 'fallback', price: 'fallback' });
  const [mockMode, setMockMode] = useState(true);
  const [reusedCache, setReusedCache] = useState(false);
  const [marketStats, setMarketStats] = useState(null);
  const [editedFields, setEditedFields] = useState({ copy: false, price: false, craft: false });
  const [confirmedCraft, setConfirmedCraft] = useState('');
  const [regenerating, setRegenerating] = useState(false);

  // Step 3: Trilingual editable review fields
  const [reviewLang, setReviewLang] = useState(siteLang || 'en');
  const [titleI18n, setTitleI18n] = useState({ en: '', kn: '', hi: '' });
  const [storyI18n, setStoryI18n] = useState({ en: '', kn: '', hi: '' });
  const [careI18n, setCareI18n] = useState({ en: '', kn: '', hi: '' });
  const [priceBreakdown, setPriceBreakdown] = useState({
    artisanShare: 0,
    material: 0,
    packaging: 0,
    platformFee: 0,
  });

  // Artisan's existing products
  const [myProducts, setMyProducts] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadMyProducts = async () => {
    try {
      const { data } = await api.get('/products/mine');
      setMyProducts(data);
    } catch {
      // Ignore if DB not connected yet
    }
  };

  useEffect(() => {
    loadMyProducts();
  }, []);

  const populateReview = (prod, srcInfo = null, detectedOverride = undefined) => {
    setDraft(prod);
    setConfirmedCraft(
      detectedOverride !== undefined ? detectedOverride : prod.craft || ''
    );
    setTitleI18n({
      en: prod.titleI18n?.en || prod.title || '',
      kn: prod.titleI18n?.kn || '',
      hi: prod.titleI18n?.hi || '',
    });
    setStoryI18n({
      en: prod.story?.en || '',
      kn: prod.story?.kn || prod.story?.local || '',
      hi: prod.story?.hi || '',
    });
    setCareI18n({
      en: prod.careInstructions?.en || '',
      kn: prod.careInstructions?.kn || '',
      hi: prod.careInstructions?.hi || '',
    });
    setPriceBreakdown({
      artisanShare: prod.price?.artisanShare || 0,
      material: prod.price?.material || 0,
      packaging: prod.price?.packaging || 0,
      platformFee: prod.price?.platformFee || 0,
    });
    setSources(srcInfo || prod.aiSource || { copy: 'fallback', price: 'fallback' });
    setEditedFields({
      copy: false,
      price: prod.price?.suggested === false,
      craft: false,
    });
  };

  const handleGenerate = async (values) => {
    setError('');
    setMessage('');

    const {
      photo,
      craft: wizardCraft = '',
      village: wizardVillage = '',
      taluk: wizardTaluk = '',
      district: wizardDistrict = '',
      state: wizardState = '',
      region: wizardRegion = '',
      pincode: wizardPincode = '',
      materials: wizardMaterials = '',
      note: wizardNote = '',
      materialCost: wizardCost = 200,
      hours: wizardHours = 4,
      weightKg: wizardWeight = 0.5,
    } = values;

    if (!photo && !draft) {
      setError(t.wizardNeedPhoto);
      return;
    }

    const effectiveRegion = [wizardVillage, wizardTaluk, wizardDistrict, wizardState || wizardRegion]
      .map((s) => String(s || '').trim())
      .filter(Boolean)
      .join(', ');
    setRegion(effectiveRegion || wizardState || wizardRegion);
    setMaterialsInput(wizardMaterials);
    setNote(wizardNote);
    setBusy(true);

    try {
      let targetId = draft?._id;
      if (photo) {
        const formData = new FormData();
        formData.append('photo', photo);
        const uploadRes = await api.post('/studio/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
          skipLoader: true,
        });
        targetId = uploadRes.data._id;
      }

      const processRes = await api.post(
        `/studio/${targetId}/process`,
        {
          note: wizardNote,
          craft: wizardCraft,
          region: wizardState || wizardRegion,
          village: wizardVillage,
          taluk: wizardTaluk,
          district: wizardDistrict,
          state: wizardState || wizardRegion,
          pincode: wizardPincode,
          materials: wizardMaterials,
          materialCost: Number(wizardCost),
          labourHours: Number(wizardHours),
          weightKg: Number(wizardWeight),
        },
        { skipLoader: true }
      );

      const initialDetected =
        processRes.data.confidence === 'low' && !wizardCraft.trim()
          ? ''
          : processRes.data.detectedCraft ?? processRes.data.product.craft;
      populateReview(processRes.data.product, processRes.data.sources, initialDetected);
      setMockMode(processRes.data.mockMode);
      setReusedCache(Boolean(processRes.data.reusedCache));
      setMarketStats(processRes.data.priceSuggestion?.market || null);
      setMessage(
        processRes.data.reusedCache
          ? t.studioReusedCache
          : 'AI Studio generated your trilingual listing and fair price.'
      );
      await loadMyProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'AI Studio failed to process craft.');
    } finally {
      setBusy(false);
    }
  };

  const liveTotal =
    (Number(priceBreakdown.artisanShare) || 0) +
    (Number(priceBreakdown.material) || 0) +
    (Number(priceBreakdown.packaging) || 0) +
    (Number(priceBreakdown.platformFee) || 0);

  const handleRegenerateStory = async () => {
    if (!draft) return;
    setError('');
    setMessage('');
    setRegenerating(true);
    try {
      const { data } = await api.post(
        `/studio/${draft._id}/regenerate-story`,
        {
          craft: confirmedCraft,
          region,
          note,
          materials: materialsInput,
        },
        { skipLoader: true }
      );
      populateReview(data.product, data.sources, confirmedCraft);
      setReusedCache(Boolean(data.reusedCache));
      setEditedFields((f) => ({ ...f, craft: true, copy: false }));
      setMessage(
        data.reusedCache
          ? t.studioReusedCache
          : 'Story regenerated using your confirmed craft.'
      );
      await loadMyProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not regenerate story');
    } finally {
      setRegenerating(false);
    }
  };

  const handleSaveEdits = async () => {
    if (!draft) return;
    setError('');
    setMessage('');
    setBusy(true);
    try {
      const { data } = await api.put(`/studio/${draft._id}`, {
        title: titleI18n.en || draft.title,
        titleI18n,
        story: storyI18n,
        careInstructions: careI18n,
        priceOverrides: editedFields.price ? priceBreakdown : undefined,
      });
      populateReview(data, null, confirmedCraft);
      setMessage('Draft saved! You can review again or submit for admin approval.');
      await loadMyProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save draft');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitForApproval = async () => {
    if (!draft) return;
    setError('');
    setMessage('');
    setBusy(true);
    try {
      const { data } = await api.post(`/studio/${draft._id}/submit`);
      setDraft(data.product);
      setMessage('Submitted! Admin will review and issue your Digital Craft Passport.');
      await loadMyProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit for approval');
    } finally {
      setBusy(false);
    }
  };

  const copyBadge = editedFields.copy
    ? t.studioArtisanEdited
    : sources.copy === 'gemini'
    ? t.studioAiSuggested
    : t.studioTemplateDraft;

  const priceBadge = editedFields.price ? t.studioArtisanEdited : t.studioAiSuggested;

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
              {t.studioBadge}
            </span>
            <h1 className="font-serif text-3xl font-bold text-ink mt-1 leading-snug">
              {t.studioWelcome}, {artisan?.displayName || user?.name}
            </h1>
            <p className="text-sm text-muted mt-1 leading-relaxed">{t.studioSub}</p>
          </div>
          <span className="text-xs font-medium px-3 py-1 rounded-full bg-sand/70 text-ink">
            {mockMode ? t.studioModeMock : t.studioModeLive}
          </span>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 leading-relaxed">
            {error}
          </div>
        )}
        {message && (
          <div className="p-4 rounded-xl bg-forest/10 border border-forest/20 text-sm text-forest font-medium leading-relaxed">
            {message}
          </div>
        )}

        <div className="max-w-3xl mx-auto space-y-8">
          {/* Step 1 & 2: Step-by-step Upload Wizard */}
          <SpotlightCard
            color="rgba(192, 86, 33, 0.12)"
            size={340}
            className="bg-white border-sand rounded-3xl p-6 shadow-sm"
          >
            <div className="space-y-4">
              <h2 className="font-serif text-xl font-bold text-ink leading-snug">
                {t.studioStep1Title}
              </h2>
              <StudioUploadWizard
                loading={busy}
                defaultRegion={artisan?.state || 'Rajasthan'}
                defaultDistrict={artisan?.district || ''}
                defaultVillage={artisan?.village || ''}
                onGenerate={handleGenerate}
              />
            </div>
          </SpotlightCard>

          {/* Step 3 & 4: Review AI Draft, Edit & Submit (shown below Step 1 after Generate with AI) */}
          {draft && (
            <SpotlightCard
              color="rgba(192, 86, 33, 0.12)"
              size={360}
              className="bg-white border-sand rounded-3xl p-6 space-y-5 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif text-xl font-bold text-ink leading-snug">
                  {t.studioStep2Title}
                </h2>
                <span className="text-xs font-semibold uppercase px-2.5 py-1 rounded-full bg-cream border border-sand text-ink">
                  {draft.status}
                </span>
              </div>

              <div className="space-y-4">
                {/* Raw vs AI Photos */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold text-muted">{t.studioRawLabel}</span>
                    <div className="bg-cream border border-sand rounded-2xl overflow-hidden aspect-[4/3]">
                      <img
                        src={draft.images?.raw}
                        alt={t.studioRawLabel}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold text-terracotta">{t.studioAiLabel}</span>
                    <div className="bg-cream border border-sand rounded-2xl overflow-hidden aspect-[4/3]">
                      <img
                        src={draft.images?.ai || draft.images?.raw}
                        alt={t.studioAiLabel}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>

                {/* Confirmed Craft (AI guess, please confirm) + Regenerate Story */}
                <div className="p-3.5 rounded-2xl bg-cream border border-sand space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-semibold text-ink">
                      {t.studioDetectedCraftLabel}
                    </label>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white border border-sand text-terracotta">
                      {editedFields.craft ? t.studioArtisanEdited : t.studioAiGuessBadge}
                    </span>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={confirmedCraft}
                      onChange={(e) => {
                        setConfirmedCraft(e.target.value);
                        setEditedFields((f) => ({ ...f, craft: true }));
                      }}
                      placeholder="Enter craft or technique (e.g. Handmade Floral Relief Panel)"
                      className="flex-1 px-3 py-2 rounded-xl border border-sand bg-white text-sm"
                    />
                    <InteractiveHoverButton
                      type="button"
                      size="sm"
                      onClick={handleRegenerateStory}
                      disabled={busy || regenerating}
                      text={regenerating ? t.studioRegeneratingStory : t.studioRegenerateStory}
                      className="shrink-0"
                    />
                  </div>
                </div>

                {/* Trilingual Tabs + Source Badge */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="inline-flex gap-1 bg-cream border border-sand rounded-full p-1">
                    {REVIEW_LANGS.map((l) => (
                      <button
                        key={l.code}
                        type="button"
                        onClick={() => setReviewLang(l.code)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                          reviewLang === l.code
                            ? 'bg-terracotta text-white'
                            : 'text-ink/75 hover:text-terracotta'
                        }`}
                      >
                        {l.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {reusedCache && (
                      <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-forest/10 text-forest">
                        {t.studioReusedCache}
                      </span>
                    )}
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-sand/60 text-ink">
                      {copyBadge}
                    </span>
                  </div>
                </div>

                {/* Editable Title, Story, Care */}
                <div>
                  <label className="block text-xs font-medium text-ink mb-1">
                    {t.studioTitleLabel} ({reviewLang.toUpperCase()})
                  </label>
                  <input
                    type="text"
                    value={titleI18n[reviewLang] || ''}
                    onChange={(e) => {
                      setTitleI18n({ ...titleI18n, [reviewLang]: e.target.value });
                      setEditedFields((f) => ({ ...f, copy: true }));
                    }}
                    className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm leading-relaxed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink mb-1">
                    {t.studioStoryLabel} ({reviewLang.toUpperCase()})
                  </label>
                  <textarea
                    rows="3"
                    value={storyI18n[reviewLang] || ''}
                    onChange={(e) => {
                      setStoryI18n({ ...storyI18n, [reviewLang]: e.target.value });
                      setEditedFields((f) => ({ ...f, copy: true }));
                    }}
                    className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm leading-relaxed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink mb-1">
                    {t.studioCareLabel} ({reviewLang.toUpperCase()})
                  </label>
                  <textarea
                    rows="2"
                    value={careI18n[reviewLang] || ''}
                    onChange={(e) => {
                      setCareI18n({ ...careI18n, [reviewLang]: e.target.value });
                      setEditedFields((f) => ({ ...f, copy: true }));
                    }}
                    className="w-full px-3.5 py-2 rounded-xl border border-sand bg-cream text-sm leading-relaxed"
                  />
                </div>

                {/* Editable Fair Price Breakdown */}
                <div className="p-4 rounded-2xl bg-cream border border-sand space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-ink">{t.studioPriceBreakdown}</span>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white border border-sand text-terracotta">
                      {priceBadge}
                    </span>
                  </div>
                  {marketStats?.count >= 3 && marketStats?.avg > 0 && (
                    <p className="text-xs text-forest font-medium leading-relaxed">
                      {t.studioMarketAvgPrefix} ₹{Number(marketStats.avg).toLocaleString('en-IN')} (₹
                      {Number(marketStats.min).toLocaleString('en-IN')} to ₹
                      {Number(marketStats.max).toLocaleString('en-IN')})
                    </p>
                  )}
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    {[
                      ['artisanShare', t.studioArtisanShare],
                      ['material', t.studioMaterialCost],
                      ['packaging', t.studioPackagingCost],
                      ['platformFee', t.studioPlatformFee],
                    ].map(([key, label]) => (
                      <div key={key}>
                        <label className="block text-[11px] text-muted mb-0.5">{label}</label>
                        <input
                          type="number"
                          min="0"
                          value={priceBreakdown[key]}
                          onChange={(e) => {
                            setPriceBreakdown({
                              ...priceBreakdown,
                              [key]: Number(e.target.value) || 0,
                            });
                            setEditedFields((f) => ({ ...f, price: true }));
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-sand bg-white text-sm font-semibold"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="pt-2 border-t border-sand flex items-center justify-between text-sm font-bold text-ink">
                    <span>{t.studioTotalPrice}</span>
                    <span>₹{liveTotal.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {/* Save Draft & Submit for Approval */}
                <div className="flex flex-wrap gap-3 pt-1">
                  <InteractiveHoverButton
                    type="button"
                    size="sm"
                    onClick={handleSaveEdits}
                    disabled={busy}
                    text={t.studioSaveDraft}
                    className="flex-1 py-2.5"
                  />
                  <InteractiveHoverButton
                    type="button"
                    size="sm"
                    onClick={handleSubmitForApproval}
                    disabled={busy || draft.status === 'pending' || draft.status === 'live'}
                    text={
                      draft.status === 'pending'
                        ? t.studioPendingApproval
                        : draft.status === 'live'
                        ? t.studioLiveShop
                        : t.studioSubmitApproval
                    }
                    className="flex-1 py-2.5"
                  />
                </div>
              </div>
            </SpotlightCard>
          )}
        </div>

        {/* Artisan's Existing Uploads */}
        <div className="space-y-4">
          <h2 className="font-serif text-2xl font-bold text-ink">
            {t.studioYourCrafts} ({myProducts.length})
          </h2>
          {myProducts.length === 0 ? (
            <p className="text-sm text-muted">{t.studioNoCrafts}</p>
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
                        {item.titleI18n?.[siteLang] || item.title}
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
                        {t.studioOpenReview}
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
