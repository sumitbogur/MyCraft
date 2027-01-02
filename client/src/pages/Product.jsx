import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Star, Plus, X, ChevronDown } from 'lucide-react';
import api from '../api/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useAuthLang } from '../context/AuthLangContext';
import mockProducts from '../mock/products.json';
import mockArtisans from '../mock/artisans.json';
import PriceBar from '../components/features/products/PriceBar';
import InteractiveHoverButton from '../components/ui/interactive-hover-button';
import { SpotlightCard } from '../components/ui/spotlight-card';
import { LumaSpin } from '../components/ui/luma-spin';

function Product() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { t, lang: siteLang } = useAuthLang();
  const [lang, setLang] = useState(siteLang || 'en');
  const [added, setAdded] = useState(false);
  const [product, setProduct] = useState(null);
  const [priceHistory, setPriceHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewStatement, setReviewStatement] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [showAllReviews, setShowAllReviews] = useState(false);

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
          api.get(`/products/${id}`, { skipLoader: true }),
          api.get(`/products/${id}/price-history`, { skipLoader: true }).catch(() => ({ data: [] })),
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
      <div className="max-w-3xl mx-auto px-4 py-20 flex flex-col items-center justify-center gap-4 text-sm text-muted">
        <LumaSpin label="Loading craft story" />
        <span>Loading craft story...</span>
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

  const reviews = Array.isArray(product.reviews) ? product.reviews : [];
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / reviews.length).toFixed(1)
      : null;

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');
    setReviewSuccess('');

    const trimmed = reviewStatement.trim();
    if (!trimmed) {
      setReviewError('Please write a short review statement before submitting.');
      return;
    }

    const targetId = product._id || product.id;
    setSubmittingReview(true);
    try {
      const { data } = await api.post(`/products/${targetId}/reviews`, {
        author: reviewAuthor.trim() || 'Craft Customer',
        rating,
        statement: trimmed,
      });
      setProduct((prev) => ({
        ...prev,
        reviews: Array.isArray(data.reviews) ? data.reviews : prev.reviews,
      }));
      setReviewStatement('');
      setReviewAuthor('');
      setRating(5);
      setShowReviewForm(false);
      setReviewSuccess('Review published.');
    } catch (err) {
      // If using mock product without MongoDB _id, append locally so UX still works
      if (!product._id) {
        const localReview = {
          _id: `local-${Date.now()}`,
          author: reviewAuthor.trim() || 'Craft Customer',
          rating,
          statement: trimmed,
          createdAt: new Date().toISOString(),
        };
        setProduct((prev) => ({
          ...prev,
          reviews: [localReview, ...(prev.reviews || [])],
        }));
        setReviewStatement('');
        setReviewAuthor('');
        setRating(5);
        setShowReviewForm(false);
        setReviewSuccess('Review added.');
      } else {
        setReviewError(err.response?.data?.message || 'Could not submit review. Please try again.');
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <img
        src="/images/bg-product-warli.webp"
        alt=""
        aria-hidden="true"
        decoding="async"
        className="pointer-events-none select-none fixed inset-0 w-full h-full object-cover opacity-[0.20] z-0"
      />
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <Link
        to="/shop"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-terracotta hover:underline"
      >
        {t.backToShop}
      </Link>

      <div className="grid gap-8 lg:gap-10 lg:grid-cols-2 items-start">
        {/* Left column: Photo + Artisan + Passport + Price Over Time (balanced height) */}
        <div className="space-y-6">
          <SpotlightCard
            color="rgba(192, 86, 33, 0.14)"
            size={340}
            className="aspect-[4/3] shadow-sm hover:shadow-md transition"
          >
            <img
              src={product.images?.ai || product.images?.raw}
              alt={product.title}
              className="w-full h-full object-cover"
            />
          </SpotlightCard>

          {/* Artisan card */}
          {artisan && (
            <SpotlightCard
              color="rgba(192, 86, 33, 0.14)"
              size={300}
              className="shadow-sm hover:shadow-md transition"
            >
              <Link
                to={`/artisan/${artisanId}`}
                className="flex items-center gap-4 p-4"
              >
                <img
                  src={artisan.avatar}
                  alt={artisan.displayName}
                  className="w-14 h-14 rounded-full object-cover border border-sand shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted">{t.craftedBy}</p>
                  <h3 className="font-serif text-base font-semibold text-ink truncate">
                    {artisan.displayName}
                  </h3>
                  <p className="text-xs text-terracotta truncate">
                    {artisan.city}, {artisan.state} • {artisan.generations}th Generation
                  </p>
                </div>
                <span className="text-xs font-semibold text-indigo shrink-0">
                  Profile →
                </span>
              </Link>
            </SpotlightCard>
          )}

          {/* Digital Craft Passport */}
          {product.passportCode && (
            <SpotlightCard
              color="rgba(192, 86, 33, 0.14)"
              size={300}
              className="bg-cream shadow-sm hover:shadow-md transition"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 p-4">
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-forest">
                    {t.digitalPassport}
                  </p>
                  <p className="text-sm font-bold text-ink">{product.passportCode}</p>
                </div>
                <Link
                  to={`/verify?code=${encodeURIComponent(product.passportCode)}`}
                  className="text-xs font-semibold text-terracotta hover:underline shrink-0"
                >
                  {t.openVerify}
                </Link>
              </div>
            </SpotlightCard>
          )}

          {/* Price Over Time Chart */}
          <SpotlightCard
            color="rgba(192, 86, 33, 0.14)"
            size={300}
            className="shadow-sm hover:shadow-md transition"
          >
            <div className="p-4 space-y-2">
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
          </SpotlightCard>
        </div>

        {/* Right column: Title, Price, Add to Cart, Story, Price Breakdown */}
        <div className="space-y-6">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-terracotta">
                {product.craft} • {product.state}
              </span>
              {product.passportCode && (
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo/10 text-indigo">
                  ✓ Passport {product.passportCode}
                </span>
              )}
            </div>

            <h1 className="font-serif text-3xl font-bold text-ink leading-snug">
              {product.titleI18n?.[lang] || product.titleI18n?.en || product.title}
            </h1>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-2xl font-bold text-ink">
                ₹{product.price.total.toLocaleString('en-IN')}
              </p>
              <a
                href="#reviews"
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-white border border-sand text-ink hover:border-terracotta transition"
              >
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                {avgRating ? `${avgRating} (${reviews.length})` : 'Be the first to review'}
              </a>
            </div>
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
              className="flex-1 min-w-[180px] py-3"
            />
            {added && (
              <InteractiveHoverButton to="/cart" size="sm" text={t.viewCart} />
            )}
            <span className="text-xs text-muted shrink-0">
              Edition {product.editionNo}
            </span>
          </div>

          {/* Story with language toggle */}
          <SpotlightCard
            color="rgba(192, 86, 33, 0.14)"
            size={320}
            className="shadow-sm hover:shadow-md transition"
          >
            <div className="p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-ink">{t.craftStory}</h2>
                <div className="flex flex-wrap items-center gap-1.5">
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
          </SpotlightCard>

          {/* Price breakdown */}
          <PriceBar price={product.price} />
        </div>
      </div>

      {/* Customer Reviews: Compact & Minimalistic */}
      <SpotlightCard
        id="reviews"
        color="rgba(192, 86, 33, 0.12)"
        size={380}
        className="shadow-sm hover:shadow-md transition"
      >
        <section className="p-5 sm:p-6 space-y-4">
          {/* Compact Header */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h2 className="font-serif text-lg font-bold text-ink">Reviews</h2>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cream border border-sand text-xs">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                <span className="font-bold text-ink">
                  {avgRating || '—'}
                </span>
                <span className="text-muted">· {reviews.length}</span>
              </div>
              {reviewSuccess && (
                <span className="text-xs font-medium text-forest">{reviewSuccess}</span>
              )}
            </div>

            {user ? (
              <button
                type="button"
                onClick={() => {
                  setShowReviewForm((prev) => !prev);
                  setReviewError('');
                  setReviewSuccess('');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border border-sand bg-cream text-ink hover:border-terracotta hover:text-terracotta transition"
              >
                {showReviewForm ? (
                  <>
                    <X className="w-3.5 h-3.5" /> Close
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" /> Write a review
                  </>
                )}
              </button>
            ) : (
              <Link
                to="/auth/customer/login"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border border-terracotta/40 bg-terracotta/5 text-terracotta hover:bg-terracotta hover:text-white transition"
              >
                Log in to review
              </Link>
            )}
          </div>

          {/* Collapsible Minimalistic Composer */}
          {user && showReviewForm && (
            <form
              onSubmit={handleReviewSubmit}
              className="bg-cream/70 border border-sand rounded-xl p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = star <= (hoverRating || rating);
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        aria-label={`Rate ${star} out of 5 stars`}
                        className="p-0.5 transition-transform hover:scale-110"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            active
                              ? 'fill-amber-500 text-amber-500'
                              : 'text-muted/35'
                          }`}
                        />
                      </button>
                    );
                  })}
                  <span className="ml-1.5 text-xs font-semibold text-muted">
                    {rating}/5
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {['Authentic craft', 'Great finish', 'Well packaged'].map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() =>
                        setReviewStatement((prev) =>
                          prev.trim() ? `${prev.trim()} · ${tag}` : `${tag}. `
                        )
                      }
                      className="text-[11px] px-2.5 py-0.5 rounded-full bg-white border border-sand text-muted hover:border-terracotta hover:text-terracotta transition"
                    >
                      + {tag}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-3">
                <input
                  id="review-author"
                  type="text"
                  value={reviewAuthor}
                  onChange={(e) => setReviewAuthor(e.target.value)}
                  placeholder="Your name (optional)"
                  maxLength={80}
                  className="px-3 py-2 text-xs bg-white border border-sand rounded-xl text-ink focus:outline-none focus:border-terracotta"
                />
                <div className="sm:col-span-2 flex flex-col sm:flex-row gap-2">
                  <input
                    id="review-statement"
                    type="text"
                    value={reviewStatement}
                    onChange={(e) => setReviewStatement(e.target.value)}
                    placeholder="Write a brief statement about this craft..."
                    maxLength={1000}
                    className="flex-1 min-w-0 px-3 py-2 text-xs bg-white border border-sand rounded-xl text-ink focus:outline-none focus:border-terracotta"
                  />
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="px-4 py-2 rounded-xl bg-terracotta text-white text-xs font-semibold hover:opacity-90 disabled:opacity-50 transition shrink-0"
                  >
                    {submittingReview ? 'Posting...' : 'Post'}
                  </button>
                </div>
              </div>

              {reviewError && (
                <p className="text-xs text-red-600 font-medium">{reviewError}</p>
              )}
            </form>
          )}

          {/* Compact Review Grid */}
          {reviews.length === 0 ? (
            <p className="text-xs text-muted py-2">
              No reviews yet — be the first to rate this piece.
            </p>
          ) : (
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {(showAllReviews ? reviews : reviews.slice(0, 3)).map((rev, idx) => {
                  const name = rev.author || 'Craft Customer';
                  const initial = name.charAt(0).toUpperCase();
                  return (
                    <div
                      key={rev._id || idx}
                      className="bg-cream/50 border border-sand/80 rounded-xl p-3.5 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-6 h-6 rounded-full bg-terracotta/15 text-terracotta text-[11px] font-bold flex items-center justify-center shrink-0">
                            {initial}
                          </span>
                          <span className="text-xs font-semibold text-ink truncate">
                            {name}
                          </span>
                        </div>
                        <div className="flex items-center gap-0.5 shrink-0">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`w-3 h-3 ${
                                star <= Number(rev.rating)
                                  ? 'fill-amber-500 text-amber-500'
                                  : 'text-sand'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-ink/90 leading-relaxed line-clamp-3">
                        {rev.statement}
                      </p>
                      {rev.createdAt && (
                        <p className="text-[10px] text-muted">
                          {new Date(rev.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {reviews.length > 3 && (
                <button
                  type="button"
                  onClick={() => setShowAllReviews((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-terracotta hover:underline"
                >
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      showAllReviews ? 'rotate-180' : ''
                    }`}
                  />
                  {showAllReviews
                    ? 'Show fewer reviews'
                    : `View all ${reviews.length} reviews`}
                </button>
              )}
            </div>
          )}
        </section>
      </SpotlightCard>
      </div>
    </div>
  );
}

export default Product;
