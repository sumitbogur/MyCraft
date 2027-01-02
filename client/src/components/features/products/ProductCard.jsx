import { memo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { SpotlightCard } from '../../ui/spotlight-card';
import { useAuthLang } from '../../../context/AuthLangContext';
import { translateTerm } from '../../../i18n/catalogTranslations';

/**
 * Reusable card for displaying a craft product in grids,
 * wrapped in SpotlightCard for subtle pointer-following warmth.
 */
function ProductCard({ product, artisan }) {
  const { lang } = useAuthLang();
  const productId = product._id || product.id;
  const maker =
    artisan || (typeof product.artisanId === 'object' ? product.artisanId : null);

  const byLabel = lang === 'kn' ? 'ಕಲಾವಿದರು:' : lang === 'hi' ? 'निर्माता:' : 'By';
  const verifiedLabel =
    lang === 'kn'
      ? '✓ ದೃಢೀಕೃತ ಕಲೆ'
      : lang === 'hi'
      ? '✓ प्रमाणित शिल्प'
      : '✓ Verified Craft';

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
      className="h-full"
    >
      <SpotlightCard
        color="rgba(192, 86, 33, 0.14)"
        size={300}
        className="group shadow-sm hover:shadow-md transition flex flex-col h-full"
      >
      <Link
        to={`/product/${productId}`}
        className="flex flex-col flex-1 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
      >
        <div className="relative aspect-[4/3] bg-cream overflow-hidden">
          <img
            src={product.images?.ai || product.images?.raw || '/images/cobalt-vase.webp'}
            alt={translateTerm(product.title, lang)}
            loading="lazy"
            decoding="async"
            width={400}
            height={300}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = '/images/cobalt-vase.webp';
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>

        <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
          <div>
            <p className="text-xs font-medium text-terracotta">
              {translateTerm(product.craft, lang)} • {translateTerm(product.state, lang)}
            </p>
            <h3 className="font-serif text-lg font-semibold text-ink mt-1 line-clamp-1">
              {translateTerm(product.title, lang)}
            </h3>
            {maker && (
              <p className="text-xs text-muted mt-1">
                {byLabel} {translateTerm(maker.displayName, lang)}
              </p>
            )}
          </div>

          <div className="pt-2 border-t border-sand flex items-center justify-between">
            <span className="text-base font-bold text-ink">
              ₹{product.price.total.toLocaleString('en-IN')}
            </span>
            <span className="text-xs font-medium text-forest">
              {verifiedLabel}
            </span>
          </div>
        </div>
      </Link>
      </SpotlightCard>
    </motion.div>
  );
}

export default memo(ProductCard);
