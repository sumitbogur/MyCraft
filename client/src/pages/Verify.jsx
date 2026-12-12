import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import InteractiveHoverButton from '../components/ui/interactive-hover-button';
import api from '../api/api';
import { useAuthLang } from '../context/AuthLangContext';
import mockProducts from '../mock/products.json';
import mockArtisans from '../mock/artisans.json';

function Verify() {
  const { t } = useAuthLang();
  const { code: paramCode } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCode = paramCode || searchParams.get('code') || '';

  const [codeInput, setCodeInput] = useState(initialCode);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [usingMock, setUsingMock] = useState(false);

  const lookupPassport = async (rawCode) => {
    const clean = (rawCode || '').trim().toUpperCase();
    if (!clean) return;

    setLoading(true);
    setError('');
    setResult(null);
    setUsingMock(false);

    try {
      const { data } = await api.get(`/verify/${encodeURIComponent(clean)}`);
      setResult(data);
    } catch (err) {
      // If DB isn't connected yet (503), fall back to mock passport lookup
      const mockProd = mockProducts.find(
        (p) => p.passportCode.toUpperCase() === clean
      );
      if (mockProd && err.response?.status === 503) {
        const mockArt = mockArtisans.find((a) => a.id === mockProd.artisanId);
        setResult({
          passport: {
            code: mockProd.passportCode,
            photoHash: 'mock-sha256-a1b2c3d4',
            contentHash: 'mock-sha256-e5f6g7h8',
            editionNo: mockProd.editionNo,
            duplicateFlag: false,
            createdAt: '2026-12-01T10:00:00.000Z',
          },
          product: mockProd,
          artisan: mockArt,
        });
        setUsingMock(true);
      } else {
        setError(
          err.response?.data?.message || `No Digital Craft Passport found for "${clean}".`
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialCode) {
      setCodeInput(initialCode);
      lookupPassport(initialCode);
    }
  }, [initialCode]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!codeInput.trim()) return;
    setSearchParams({ code: codeInput.trim().toUpperCase() });
    lookupPassport(codeInput);
  };

  const quickCheck = (sampleCode) => {
    setCodeInput(sampleCode);
    setSearchParams({ code: sampleCode });
    lookupPassport(sampleCode);
  };

  const verifyUrl = result
    ? `${window.location.origin}/verify?code=${result.passport.code}`
    : '';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-xs font-semibold uppercase tracking-widest text-forest">
          Digital Craft Passport
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">
          {t.verifyTitle}
        </h1>
        <p className="text-sm text-muted">
          {t.verifySub}
        </p>
      </div>

      {/* Search form */}
      <form
        onSubmit={handleSubmit}
        className="max-w-xl mx-auto bg-white border border-sand rounded-2xl p-4 space-y-3 shadow-sm"
      >
        <div className="flex gap-2">
          <input
            type="text"
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value)}
            placeholder="Enter code (e.g. MC-RAJ-2026-001)"
            className="flex-1 px-4 py-2.5 rounded-xl border border-sand bg-cream text-sm uppercase focus:outline-none focus:border-terracotta"
          />
          <InteractiveHoverButton
            type="submit"
            disabled={loading}
            text={loading ? 'Checking...' : t.verifyBtn}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
          <span>Try sample:</span>
          {['MC-RAJ-2026-001', 'MC-BIH-2026-002', 'MC-KAR-2026-003'].map((sample) => (
            <InteractiveHoverButton
              key={sample}
              type="button"
              size="sm"
              onClick={() => quickCheck(sample)}
              text={sample}
            />
          ))}
        </div>
      </form>

      {error && (
        <div className="max-w-xl mx-auto p-4 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-700 text-center">
          {error}
        </div>
      )}

      {/* Passport Result */}
      {result && (
        <div className="bg-white border border-sand rounded-3xl p-6 sm:p-8 shadow-sm space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-sand">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-forest/10 text-forest">
                  ✓ Authentic Craft Passport
                </span>
                {result.passport.duplicateFlag && (
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-red-100 text-red-700">
                    ⚠ Duplicate Photo Flagged
                  </span>
                )}
                {usingMock && (
                  <span className="text-xs px-2.5 py-1 rounded-full bg-sand text-muted">
                    Mock Preview
                  </span>
                )}
              </div>
              <h2 className="font-serif text-2xl font-bold text-ink pt-1">
                {result.product?.title}
              </h2>
              <p className="text-xs text-muted">
                Passport Code: <strong className="text-ink">{result.passport.code}</strong>
              </p>
            </div>

            <div className="flex flex-col items-center p-3 bg-cream border border-sand rounded-2xl">
              <QRCodeSVG value={verifyUrl} size={88} bgColor="#FAF6F0" fgColor="#231F20" />
              <span className="text-[10px] text-muted mt-1.5">Scan to verify</span>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-2 items-start">
            {/* Product photo */}
            <div className="bg-cream border border-sand rounded-2xl overflow-hidden aspect-[4/3]">
              <img
                src={result.product?.images?.ai || result.product?.images?.raw}
                alt={result.product?.title}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Provenance metadata */}
            <div className="space-y-4 text-sm">
              <h3 className="font-serif text-lg font-bold text-ink">
                Provenance &amp; Verification Details
              </h3>

              <dl className="grid grid-cols-2 gap-3 bg-cream border border-sand rounded-2xl p-4 text-xs">
                <div>
                  <dt className="text-muted">Artisan</dt>
                  <dd className="font-semibold text-ink mt-0.5">
                    {result.artisan?.displayName}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Location</dt>
                  <dd className="font-semibold text-ink mt-0.5">
                    {result.artisan?.city ? `${result.artisan.city}, ` : ''}
                    {result.artisan?.state}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Craft Authenticity</dt>
                  <dd className="font-semibold text-forest mt-0.5">
                    Verified Handmade Craft
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Edition Number</dt>
                  <dd className="font-semibold text-ink mt-0.5">
                    {result.passport.editionNo}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Created On</dt>
                  <dd className="font-semibold text-ink mt-0.5">
                    {new Date(result.passport.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Raw Photo Hash</dt>
                  <dd className="font-mono text-[11px] text-ink mt-0.5">
                    {result.passport.photoHash}
                  </dd>
                </div>
              </dl>

              {result.product?._id && (
                <Link
                  to={`/product/${result.product._id}`}
                  className="inline-block text-xs font-semibold text-terracotta hover:underline"
                >
                  View Full Product Page →
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Verify;
