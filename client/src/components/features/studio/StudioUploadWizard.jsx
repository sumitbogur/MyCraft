import { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import api from '../../../api/api';
import { useAuthLang } from '../../../context/AuthLangContext';
import { isVoiceGuidanceEnabled, speakText, stopSpeaking } from '../../../utils/voiceGuidance';
import { ShiningText } from '../../ui/shining-text';

const STEPS = ['photo', 'voice', 'craft', 'price'];
const MAX_RECORD_SEC = 60;

const SUPPORTED_MIME_TYPES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/mp4',
];

function pickSupportedMimeType() {
  if (typeof MediaRecorder === 'undefined') return '';
  return SUPPORTED_MIME_TYPES.find((m) => MediaRecorder.isTypeSupported(m)) || '';
}

function formatSec(sec) {
  const s = Math.max(0, Math.floor(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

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
  defaultDistrict = '',
  defaultVillage = '',
}) {
  const { t, lang } = useAuthLang();
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const [preview, setPreview] = useState('');
  const fileRef = useRef(null);

  // Voice recording state machine: idle | recording | recorded | converting | done | error
  const [voiceState, setVoiceState] = useState('idle');
  const [voiceLang, setVoiceLang] = useState(lang || 'en');
  const [voiceError, setVoiceError] = useState('');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [recordedSec, setRecordedSec] = useState(0);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState('');

  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const elapsedRef = useRef(0);

  const [values, setValues] = useState({
    photo: null,
    craft: '',
    village: defaultVillage,
    taluk: '',
    district: defaultDistrict,
    state: defaultRegion,
    region: defaultRegion,
    pincode: '',
    materials: '',
    note: '',
    materialCost: 200,
    hours: 4,
    weightKg: 0.5,
  });

  const set = (key, val) => setValues((v) => ({ ...v, [key]: val }));

  // Clean up preview URL
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  // Clean up audio URL & active microphone stream on unmount
  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  useEffect(() => {
    return () => {
      clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((tr) => tr.stop());
      stopSpeaking();
    };
  }, []);

  const speakCurrentStep = () => {
    const stepPrompts = {
      en: [
        'Step 1. Upload or drag and drop a clear photo of your handmade craft.',
        'Step 2. Speak naturally using the microphone, or type a short note about what you made.',
        'Step 3. Enter the craft name, materials, and your village, taluk, district, state, and pincode.',
        'Step 4. Enter material cost, labour hours, and weight, then click Generate with AI.',
      ],
      kn: [
        'ಹಂತ 1. ನಿಮ್ಮ ಕರಕುಶಲ ವಸ್ತುವಿನ ಸ್ಪಷ್ಟ ಫೋಟೋವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.',
        'ಹಂತ 2. ಮೈಕ್ರೊಫೋನ್ ಬಳಸಿ ಮಾತನಾಡಿ ಅಥವಾ ನೀವು ತಯಾರಿಸಿದ ಕಲಾಕೃತಿಯ ಬಗ್ಗೆ ಟಿಪ್ಪಣಿ ಬರೆಯಿರಿ.',
        'ಹಂತ 3. ಕಲೆಯ ಹೆಸರು, ಸಾಮಗ್ರಿಗಳು ಮತ್ತು ನಿಮ್ಮ ಗ್ರಾಮ, ತಾಲೂಕು, ಜಿಲ್ಲೆ, ರಾಜ್ಯ ಮತ್ತು ಪಿನ್‌ಕೋಡ್ ನಮೂದಿಸಿ.',
        'ಹಂತ 4. ಸಾಮಗ್ರಿ ವೆಚ್ಚ, ಶ್ರಮದ ಗಂಟೆಗಳು ಮತ್ತು ತೂಕವನ್ನು ನಮೂದಿಸಿ, ನಂತರ AI ಮೂಲಕ ರಚಿಸಿ ಕ್ಲಿಕ್ ಮಾಡಿ.',
      ],
      hi: [
        'चरण 1. अपने हस्तशिल्प की एक साफ़ फ़ोटो अपलोड करें।',
        'चरण 2. माइक से बोलें या अपने शिल्प के बारे में छोटा नोट टाइप करें।',
        'चरण 3. शिल्प का नाम, सामग्री और अपना गाँव, तालुक, जिला, राज्य व पिनकोड दर्ज करें।',
        'चरण 4. सामग्री लागत, श्रम घंटे और वजन भरें, फिर AI से तैयार करें पर क्लिक करें।',
      ],
    };
    const msg = (stepPrompts[lang] || stepPrompts.en)[step];
    if (msg) speakText(msg, lang);
  };

  useEffect(() => {
    if (isVoiceGuidanceEnabled()) {
      speakCurrentStep();
    }
  }, [step, lang]);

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

  const stopRecording = () => {
    clearInterval(timerRef.current);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
  };

  const startRecording = async () => {
    stopSpeaking();
    setVoiceError('');
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setVoiceState('error');
      setVoiceError(t.voiceNoMic);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = pickSupportedMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      elapsedRef.current = 0;
      setElapsedSec(0);
      setRecordedSec(0);

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        clearInterval(timerRef.current);
        const finalType = mimeType || recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: finalType });
        const dur = elapsedRef.current;

        if (!blob.size || blob.size < 500 || dur < 1) {
          setAudioBlob(null);
          setAudioUrl('');
          setVoiceState('error');
          setVoiceError(t.voiceTooShort);
          return;
        }

        const nextUrl = URL.createObjectURL(blob);
        setAudioBlob(blob);
        setAudioUrl(nextUrl);
        setRecordedSec(dur);
        setVoiceState('recorded');
      };

      mediaRecorderRef.current = recorder;
      recorder.start(250);
      setVoiceState('recording');

      timerRef.current = setInterval(() => {
        elapsedRef.current += 1;
        setElapsedSec(elapsedRef.current);
        if (elapsedRef.current >= MAX_RECORD_SEC) {
          stopRecording();
        }
      }, 1000);
    } catch (err) {
      streamRef.current?.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
      setVoiceState('error');
      const name = err?.name || '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setVoiceError(t.voicePermDenied);
      } else {
        setVoiceError(t.voiceNoMic);
      }
    }
  };

  const resetRecording = () => {
    stopRecording();
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    chunksRef.current = [];
    setAudioBlob(null);
    setAudioUrl('');
    setElapsedSec(0);
    setRecordedSec(0);
    setVoiceError('');
    setVoiceState('idle');
  };

  // Workaround for Chrome WebM blobs reporting Infinity duration
  const handleAudioMetadata = (e) => {
    const audio = e.currentTarget;
    if (audio.duration === Infinity) {
      audio.currentTime = 1e101;
      audio.ontimeupdate = () => {
        audio.ontimeupdate = null;
        audio.currentTime = 0;
      };
    }
  };

  const handleConvertSpeech = async () => {
    if (!audioBlob) return;
    setVoiceError('');
    setVoiceState('converting');

    try {
      const ext = audioBlob.type.includes('mp4') ? 'mp4' : 'webm';
      const formData = new FormData();
      formData.append('audio', audioBlob, `voice-note.${ext}`);
      formData.append('language', voiceLang);

      const { data } = await api.post('/studio/transcribe', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        skipLoader: true,
      });

      const text = (data?.transcript || '').trim();
      if (!text) {
        setVoiceState('error');
        setVoiceError(t.voiceConvertError);
        return;
      }

      if (values.note.trim()) {
        if (window.confirm(t.voiceAppendConfirm)) {
          set('note', `${values.note.trim()} ${text}`);
        }
      } else {
        set('note', text);
      }
      setVoiceState('done');
    } catch (err) {
      setVoiceState('error');
      setVoiceError(err.response?.data?.message || t.voiceConvertError);
    }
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
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={speakCurrentStep}
            aria-label="Read step aloud"
            title="Read step aloud"
            className="w-8 h-8 rounded-full border border-sand bg-cream hover:bg-sand/60 flex items-center justify-center text-xs transition"
          >
            🔊
          </button>
          <span className="text-sm text-muted">{stepLabel}</span>
        </div>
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

      {/* STEP 2: Artisan Information Input (Voice Recording + Manual Typing) */}
      {STEPS[step] === 'voice' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-sand bg-cream/70 p-4 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-ink leading-snug">
                  {t.voiceSectionTitle}
                </h3>
                <p className="text-xs text-muted mt-0.5 leading-relaxed">
                  {t.voiceSectionSub}
                </p>
              </div>

              {/* Spoken language selector */}
              <div
                className="inline-flex flex-wrap gap-1 rounded-full border border-sand bg-white p-1"
                role="group"
                aria-label="Voice language"
              >
                {[
                  { code: 'auto', label: t.voiceLangAuto },
                  { code: 'en', label: 'EN' },
                  { code: 'kn', label: 'ಕನ್ನಡ' },
                  { code: 'hi', label: 'हिन्दी' },
                ].map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setVoiceLang(opt.code)}
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold transition ${
                      voiceLang === opt.code
                        ? 'bg-terracotta text-white'
                        : 'text-ink/75 hover:text-terracotta'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Live status line */}
            <div aria-live="polite" className="text-xs font-medium">
              {voiceState === 'recording' && (
                <div className="flex items-center gap-2 text-red-600">
                  <span className="inline-block w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse" />
                  <span>
                    {t.voiceRecordingStatus} ({formatSec(elapsedSec)} / 1:00)
                  </span>
                </div>
              )}
              {voiceState === 'recorded' && (
                <p className="text-forest">
                  {t.voiceReadyStatus} ({formatSec(recordedSec)})
                </p>
              )}
              {voiceState === 'done' && (
                <p className="text-forest leading-relaxed">{t.voiceDoneStatus}</p>
              )}
              {voiceState === 'error' && voiceError && (
                <p role="alert" className="text-red-600 leading-relaxed">
                  {voiceError}
                </p>
              )}
            </div>

            {/* Audio preview player */}
            {audioUrl && voiceState !== 'recording' && (
              <div className="flex flex-wrap items-center gap-3 bg-white border border-sand rounded-xl p-2.5">
                <audio
                  controls
                  src={audioUrl}
                  onLoadedMetadata={handleAudioMetadata}
                  className="w-full sm:w-auto sm:flex-1 sm:min-w-[200px] h-10"
                />
                <span className="text-xs font-semibold text-muted px-2">
                  {formatSec(recordedSec)}
                </span>
              </div>
            )}

            {/* Voice controls */}
            <div className="flex flex-wrap gap-2.5">
              {voiceState === 'idle' || voiceState === 'error' ? (
                <button
                  type="button"
                  onClick={startRecording}
                  aria-label={t.voiceStartBtn}
                  className="inline-flex items-center gap-2 rounded-full bg-terracotta hover:bg-terracotta-dark px-5 py-2.5 text-xs sm:text-sm font-semibold text-white min-h-[44px] transition"
                >
                  🎙 {t.voiceStartBtn}
                </button>
              ) : voiceState === 'recording' ? (
                <button
                  type="button"
                  onClick={stopRecording}
                  aria-label={t.voiceStopBtn}
                  className="inline-flex items-center gap-2 rounded-full bg-red-600 hover:bg-red-700 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white min-h-[44px] transition"
                >
                  ■ {t.voiceStopBtn} ({formatSec(elapsedSec)})
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleConvertSpeech}
                    disabled={voiceState === 'converting'}
                    aria-label={t.voiceConvertBtn}
                    className="inline-flex items-center gap-2 rounded-full bg-[#1F4E46] hover:bg-[#163B35] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white min-h-[44px] disabled:opacity-80 transition"
                  >
                    <Sparkles className="h-4 w-4 shrink-0" />
                    {voiceState === 'converting' ? (
                      <ShiningText
                        text={t.voiceConvertingBtn}
                        variant="light"
                        className="text-xs sm:text-sm"
                      />
                    ) : (
                      t.voiceConvertBtn
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={resetRecording}
                    disabled={voiceState === 'converting'}
                    aria-label={t.voiceRerecordBtn}
                    className="inline-flex items-center gap-2 rounded-full border border-sand bg-white hover:bg-cream px-4 py-2.5 text-xs sm:text-sm font-semibold text-ink min-h-[44px] disabled:opacity-60 transition"
                  >
                    ↻ {t.voiceRerecordBtn}
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Method A: Manual typing / Editable transcript */}
          <div>
            <label className="mb-1 block text-sm font-medium text-ink leading-snug">
              {t.voiceNoteLabel}
            </label>
            <textarea
              rows={4}
              className={`${inputClass} leading-relaxed`}
              value={values.note}
              placeholder={t.wizardNoteHint}
              onChange={(e) => set('note', e.target.value)}
            />
            <p className="mt-1.5 text-xs text-muted leading-relaxed">
              {voiceState === 'done'
                ? t.voiceCheckHint
                : !values.note.trim()
                ? t.voiceOptionalHint
                : t.voiceCheckHint}
            </p>
          </div>
        </div>
      )}

      {/* STEP 3: Craft + Location + Materials */}
      {STEPS[step] === 'craft' && (
        <div className="space-y-3.5">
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
            <label className="mb-1 block text-xs sm:text-sm font-medium text-ink">
              {t.studioMaterialsLabel}
            </label>
            <input
              className={inputClass}
              value={values.materials}
              placeholder={t.wizardMaterialsHint}
              onChange={(e) => set('materials', e.target.value)}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs sm:text-sm font-medium text-ink">
                {t.studioVillageLabel}
              </label>
              <input
                className={inputClass}
                value={values.village}
                placeholder="e.g. Channapatna"
                onChange={(e) => set('village', e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs sm:text-sm font-medium text-ink">
                {t.studioTalukLabel}
              </label>
              <input
                className={inputClass}
                value={values.taluk}
                placeholder="e.g. Channapatna Taluk"
                onChange={(e) => set('taluk', e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs sm:text-sm font-medium text-ink">
                {t.studioDistrictLabel}
              </label>
              <input
                className={inputClass}
                value={values.district}
                placeholder="e.g. Ramanagara"
                onChange={(e) => set('district', e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs sm:text-sm font-medium text-ink">
                {t.studioRegionLabel}
              </label>
              <input
                className={inputClass}
                value={values.state}
                placeholder="e.g. Karnataka"
                onChange={(e) => {
                  set('state', e.target.value);
                  set('region', e.target.value);
                }}
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs sm:text-sm font-medium text-ink">
              {t.studioPincodeLabel}
            </label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              className={inputClass}
              value={values.pincode}
              placeholder="e.g. 562160"
              onChange={(e) =>
                set('pincode', e.target.value.replace(/\D/g, '').slice(0, 6))
              }
            />
          </div>
        </div>
      )}

      {/* STEP 4: Cost, Hours, Weight */}
      {STEPS[step] === 'price' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
          className="flex items-center gap-2 rounded-full border border-[#E5B9A0] px-5 py-2.5 text-sm font-medium text-ink hover:bg-cream disabled:opacity-40 transition min-h-[44px]"
        >
          <Arrow dir="left" /> {t.back}
        </button>

        {isLast ? (
          <button
            type="submit"
            disabled={loading}
            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-terracotta hover:bg-terracotta-dark px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-85 transition min-h-[44px]"
          >
            {loading ? (
              <ShiningText
                text={t.studioGeneratingBtn}
                variant="light"
                className="text-sm"
              />
            ) : (
              t.studioGenerateBtn
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={next}
            className="flex items-center gap-2 rounded-full bg-terracotta hover:bg-terracotta-dark px-6 py-2.5 text-sm font-semibold text-white transition min-h-[44px]"
          >
            {t.wizardNext} <Arrow />
          </button>
        )}
      </div>
    </form>
  );
}
