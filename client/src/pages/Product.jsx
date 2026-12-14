import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/api';
import { useCart } from '../context/CartContext';
import { useAuthLang } from '../context/AuthLangContext';
import mockProducts from '../mock/products.json';
import mockArtisans from '../mock/artisans.json';
import PriceBar from '../components/PriceBar';
import InteractiveHoverButton from '../components/ui/interactive-hover-button';

function Product() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { t, lang: siteLang } = useAuthLang();
  const [lang, setLang] = useState(siteLang || 'en');
  const [added, setAdded] = useState(false);
  const [product, setProduct] = useState(null);
  const [priceHistory, setPriceHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProduct = async () => {
      setLoading(true);
      try {
        const [{ data }, histRes] = await Promise.all([
          api.get(`/products/${id}`),
          api.get(`/products/${id}/price-history`).catch(() => ({ data: [] })),
        ]);
        setProduct(data);
        setPriceHistory(Array.isArray(histRes.data) ? histRes.data : []);
      } catch {
        // Fallback to mock data if DB isn't connected or using mock id
        const fallback = mockProducts.find((p) => p.id === id) || null;
        setProduct(fallback);
        setPriceHistory([]);
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [id]);

  // Silent 60s live price refresh (paused when browser tab is hidden)
  useEffect(() => {
    const refreshPrice = async () => {
      if (document.hidden) return;
      try {
        const [{ data }, histRes] = await Promise.all([
          api.get(`/products/${id}`),
          api.get(`/products/${id}/price-history`).catch(() => ({ data: [] })),
        ]);
        if (data?.price) {
          setProduct((prev) =>
            prev && prev.price?.total !== data.price.total
              ? { ...prev, price: data.price }
              : prev
          );
        }
        if (Array.isArray(histRes.data)) {
          setPriceHistory(histRes.data);
        }
      } catch {
        // Ignore background refresh errors
      }
    };

    const timer = setInterval(refreshPrice, 60000);
    return () => clearInterval(timer);
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-sm text-muted">
        Loading craft story...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-serif text-2xl font-bold text-ink">
          Craft not found
        </h1>
        <Link
          to="/shop"
          className="inline-block px-5 py-2.5 rounded-xl bg-terracotta text-white text-sm font-medium"
        >
          Back to Shop
        </Link>
      </div>
    );
  }

  const artisan =
    typeof product.artisanId === 'object'
      ? product.artisanId
      : mockArtisans.find((a) => a.id === product.artisanId);
  const artisanId = artisan ? artisan._id || artisan.id : null;

  return (
    <div className="relative min-h-screen overflow-hidden">
      <img
        src="/images/bg-product-warli.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none fixed inset-0 w-full h-full object-cover opacity-[0.20] z-0"
      />
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <Link to="/shop" className="text-sm text-terracotta hover:underline">
        {t.backToShop}
      </Link>

      <div className="grid gap-10 lg:grid-cols-2 items-start">
        {/* Left: Product photo */}
        <div className="bg-white border border-sand rounded-2xl overflow-hidden aspect-[4/3]">
          <img
            src={product.images?.ai || product.images?.raw}
            alt={product.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Right: Details, story, price breakdown, artisan card */}
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-terracotta">
                {product.craft} • {product.state}
              </span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo/10 text-indigo">
                ✓ Passport {product.passportCode}
              </span>
            </div>

            <h1 className="font-serif text-3xl font-bold text-ink leading-snug">
              {product.titleI18n?.[lang] || product.titleI18n?.en || product.title}
            </h1>
            <p className="text-2xl font-bold text-ink">
              ₹{product.price.total.toLocaleString('en-IN')}
            </p>
          </div>

          {/* Story with language toggle */}
          <div className="bg-white border border-sand rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-ink">{t.craftStory}</h2>
              <div className="flex flex-wrap gap-1.5">
                <InteractiveHoverButton
                  type="button"
                  size="sm"
                  active={lang === 'en'}
                  onClick={() => setLang('en')}
                  text="English"
                />
                <InteractiveHoverButton
                  type="button"
                  size="sm"
                  active={lang === 'kn'}
                  onClick={() => setLang('kn')}
                  text="ಕನ್ನಡ"
                />
                <InteractiveHoverButton
                  type="button"
                  size="sm"
                  active={lang === 'hi'}
                  onClick={() => setLang('hi')}
                  text="हिन्दी"
                />
              </div>
            </div>
            <p className="font-serif text-base text-ink leading-relaxed">
              {lang === 'kn'
                ? product.story?.kn || product.story?.local || product.story?.en
                : product.story?.[lang] || product.story?.en}
            </p>
            {(product.careInstructions?.[lang] || product.careInstructions?.en) && (
              <p className="text-xs text-muted bg-cream border border-sand rounded-xl p-3 leading-relaxed">
                <strong className="text-ink">{t.studioCareLabel}: </strong>
                {product.careInstructions?.[lang] || product.careInstructions?.en}
              </p>
            )}
            <div className="flex flex-wrap gap-2 pt-1">
              {product.materials.map((mat) => (
                <span
                  key={mat}
                  className="text-xs px-2.5 py-1 rounded-full bg-cream border border-sand text-muted"
                >
                  {mat}
                </span>
              ))}
            </div>
          </div>

          {/* Price breakdown */}
          <PriceBar price={product.price} />

          {/* Price Over Time Chart */}
          <div className="bg-white border border-sand rounded-2xl p-4 space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink">
              {t.priceHistoryTitle}
            </h3>
            {priceHistory.length <= 1 ? (
              <p className="text-xs text-muted">{t.noPriceChangesYet}</p>
            ) : (
              (() => {
                const totals = priceHistory.map((h) => Number(h.total) || 0);
                const minP = Math.min(...totals);
                const maxP = Math.max(...totals);
                const span = Math.max(1, maxP - minP);
                const w = 280;
                const h = 72;
                const pad = 10;
                const pts = priceHistory.map((pt, idx) => {
                  const x =
                    pad +
                    (idx / (priceHistory.length - 1)) * (w - pad * 2);
                  const y =
                    h - pad - ((Number(pt.total) - minP) / span) * (h - pad * 2);
                  return { x, y, total: pt.total, date: pt.createdAt };
                });
                const poly = pts.map((p) => `${p.x},${p.y}`).join(' ');

                return (
                  <div className="space-y-1.5">
                    <svg
                      viewBox={`0 0 ${w} ${h}`}
                      className="w-full h-20 overflow-visible"
                      role="img"
                      aria-label={t.priceHistoryTitle}
                    >
                      <polyline
                        fill="none"
                        stroke="#C05621"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={poly}
                      />
                      {pts.map((p, idx) => (
                        <circle
                          key={idx}
                          cx={p.x}
                          cy={p.y}
                          r="3.5"
                          fill="#FAF6F0"
                          stroke="#C05621"
                          strokeWidth="2"
                        />
                      ))}
                    </svg>
                    <div className="flex justify-between text-[11px] text-muted">
                      <span>₹{minP.toLocaleString('en-IN')}</span>
                      <span>
                        {new Date(pts[0].date).toLocaleDateString('en-IN')} →{' '}
                        {new Date(pts[pts.length - 1].date).toLocaleDateString('en-IN')}
                      </span>
                      <span>₹{maxP.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                );
              })()
            )}
          </div>

          {/* Add to Cart */}
          <div className="flex flex-wrap items-center gap-3">
            <InteractiveHoverButton
              type="button"
              onClick={() => {
                addToCart(product, 1);
                setAdded(true);
              }}
              text={added ? t.addedToCart : t.addToCart}
              className="flex-1 py-3"
            />
            {added && (
              <InteractiveHoverButton to="/cart" size="sm" text={t.viewCart} />
            )}
            <span className="text-xs text-muted">
              Edition {product.editionNo}
            </span>
          </div>

          {/* Artisan card */}
          {artisan && (
            <Link
              to={`/artisan/${artisanId}`}
              className="flex items-center gap-4 bg-white border border-sand rounded-2xl p-4 hover:shadow-sm transition"
            >
              <img
                src={artisan.avatar}
                alt={artisan.displayName}
                className="w-14 h-14 rounded-full object-cover border border-sand"
              />
              <div className="flex-1">
                <p className="text-xs text-muted">{t.craftedBy}</p>
                <h3 className="font-serif text-base font-semibold text-ink">
                  {artisan.displayName}
                </h3>
                <p className="text-xs text-terracotta">
                  {artisan.city}, {artisan.state} • {artisan.generations}th Generation
                </p>
              </div>
              <span className="text-xs font-semibold text-indigo">
                Profile →
              </span>
            </Link>
          )}

          {/* Digital Craft Passport */}
          {product.passportCode && (
            <div className="flex items-center justify-between gap-4 bg-cream border border-sand rounded-2xl p-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-forest">
                  {t.digitalPassport}
                </p>
                <p className="text-sm font-bold text-ink">{product.passportCode}</p>
                <Link
                  to={`/verify?code=${encodeURIComponent(product.passportCode)}`}
                  className="inline-block text-xs font-semibold text-terracotta hover:underline"
                >
                  {t.openVerify}
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
      </div>
    </div>
  );
}

export default Product;
