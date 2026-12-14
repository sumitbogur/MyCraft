import { useEffect, useRef, useState } from 'react';
import { useAuthLang } from '../context/AuthLangContext';

const STEPS = ['photo', 'craft', 'materials', 'price'];

const Arrow = ({ dir = 'right' }) => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    style={{ transform: dir === 'left' ? 'rotate(180deg)' : 'none' }}
  >
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

const inputClass =
  'w-full rounded-2xl border border-sand bg-cream px-4 py-3 text-sm outline-none focus:border-terracotta';

export default function StudioUploadWizard({
  onGenerate,
  loading = false,
  defaultRegion = 'Rajasthan',
}) {
  const { t, lang } = useAuthLang();
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const [preview, setPreview] = useState('');
  const fileRef = useRef(null);
  const [values, setValues] = useState({
    photo: null,
    craft: '',
    region: defaultRegion,
    materials: '',
    note: '',
    materialCost: 200,
    hours: 4,
    weightKg: 0.5,
  });

  const set = (key, val) => setValues((v) => ({ ...v, [key]: val }));

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const acceptFile = (file) => {
    if (!file) return;
    const okType = ['image/jpeg', 'image/png', 'image/webp'].includes(file.type);
    if (!okType || file.size > 10 * 1024 * 1024) {
      setError(t.wizardBadFile);
      return;
    }
    setError('');
    set('photo', file);
    setPreview(URL.createObjectURL(file));
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    acceptFile(e.dataTransfer.files?.[0]);
  };

  const next = () => {
    if (STEPS[step] === 'photo' && !values.photo) {
      setError(t.wizardNeedPhoto);
      return;
    }
    setError('');
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const back = () => {
    setError('');
    setStep((s) => Math.max(s - 1, 0));
  };

  const submit = (e) => {
    e.preventDefault();
    if (!values.photo) {
      setStep(0);
      setError(t.wizardNeedPhoto);
      return;
    }
    onGenerate(values);
  };

  const stepLabel =
    lang === 'kn'
      ? `ಹಂತ ${step + 1} / ${STEPS.length}`
      : lang === 'hi'
      ? `चरण ${step + 1} / ${STEPS.length}`
      : `Step ${step + 1} of ${STEPS.length}`;

  const isLast = step === STEPS.length - 1;

  return (
    <form onSubmit={submit} className="space-y-5">
      {/* Progress dots */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2" aria-hidden="true">
          {STEPS.map((_, i) => (
            <span
              key={i}
              className={`h-2 rounded-full transition-all ${
                i === step
                  ? 'w-6 bg-terracotta'
                  : i < step
                  ? 'w-2 bg-terracotta/60'
                  : 'w-2 bg-sand'
              }`}
            />
          ))}
        </div>
        <span className="text-sm text-muted">{stepLabel}</span>
      </div>

      {/* STEP 1: Photo drop box with preview */}
      {STEPS[step] === 'photo' && (
        <div>
          <label className="mb-2 block font-medium text-sm text-ink">
            {t.wizardPhotoTitle}
          </label>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            onClick={() => fileRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) =>
              (e.key === 'Enter' || e.key === ' ') && fileRef.current?.click()
            }
            className={`flex min-h-[240px] cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed p-4 text-center transition ${
              dragging
                ? 'border-terracotta bg-terracotta/5'
                : 'border-[#E5D5BF] bg-cream'
            }`}
          >
            {preview ? (
              <div className="w-full">
                <img
                  src={preview}
                  alt="Craft preview"
                  className="mx-auto max-h-64 rounded-2xl object-contain"
                />
                <p className="mt-3 text-sm font-medium text-terracotta">
                  {t.wizardChange}
                </p>
              </div>
            ) : (
              <>
                <svg
                  width="40"
                  height="40"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#C05621"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 16V4M7 9l5-5 5 5M4 20h16" />
                </svg>
                <p className="mt-3 font-medium text-ink">{t.wizardDrop}</p>
                <p className="text-sm text-muted">{t.wizardOr}</p>
              </>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => acceptFile(e.target.files?.[0])}
            />
          </div>
        </div>
      )}

      {/* STEP 2: Craft + Region */}
      {STEPS[step] === 'craft' && (
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">
              {t.studioCraftLabel}
            </label>
            <input
              className={inputClass}
              value={values.craft}
              placeholder={t.wizardCraftHint}
              onChange={(e) => set('craft', e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">
              {t.studioRegionLabel}
            </label>
            <input
              className={inputClass}
              value={values.region}
              onChange={(e) => set('region', e.target.value)}
            />
          </div>
        </div>
      )}

      {/* STEP 3: Materials + Note */}
      {STEPS[step] === 'materials' && (
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">
              {t.studioMaterialsLabel}
            </label>
            <input
              className={inputClass}
              value={values.materials}
              placeholder={t.wizardMaterialsHint}
              onChange={(e) => set('materials', e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink">
              {t.studioNoteLabel}
            </label>
            <textarea
              rows={4}
              className={inputClass}
              value={values.note}
              placeholder={t.wizardNoteHint}
              onChange={(e) => set('note', e.target.value)}
            />
          </div>
        </div>
      )}

      {/* STEP 4: Cost, Hours, Weight */}
      {STEPS[step] === 'price' && (
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="mb-1 block text-xs sm:text-sm font-medium text-ink">
              {t.studioCostLabel}
            </label>
            <input
              type="number"
              min="0"
              className={inputClass}
              value={values.materialCost}
              onChange={(e) => set('materialCost', e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs sm:text-sm font-medium text-ink">
              {t.studioHoursLabel}
            </label>
            <input
              type="number"
              min="1"
              step="0.5"
              className={inputClass}
              value={values.hours}
              onChange={(e) => set('hours', e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs sm:text-sm font-medium text-ink">
              {t.studioWeightLabel}
            </label>
            <input
              type="number"
              min="0.1"
              step="0.1"
              className={inputClass}
              value={values.weightKg}
              onChange={(e) => set('weightKg', e.target.value)}
            />
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      {/* Arrow Navigation */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={back}
          disabled={step === 0}
          className="flex items-center gap-2 rounded-full border border-[#E5B9A0] px-5 py-2.5 text-sm font-medium text-ink hover:bg-cream disabled:opacity-40 transition"
        >
          <Arrow dir="left" /> {t.back}
        </button>

        {isLast ? (
          <button
            type="submit"
            disabled={loading}
            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-terracotta hover:bg-terracotta-dark px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60 transition"
          >
            {loading ? t.studioGeneratingBtn : t.studioGenerateBtn}
          </button>
        ) : (
          <button
            type="button"
            onClick={next}
            className="flex items-center gap-2 rounded-full bg-terracotta hover:bg-terracotta-dark px-6 py-2.5 text-sm font-semibold text-white transition"
          >
            {t.wizardNext} <Arrow />
          </button>
        )}
      </div>
    </form>
  );
}
