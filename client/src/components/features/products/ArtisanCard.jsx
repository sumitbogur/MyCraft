import { Link } from 'react-router-dom';
import { useAuthLang } from '../../../context/AuthLangContext';
import { translateTerm } from '../../../i18n/catalogTranslations';

/**
 * Format generation ordinal properly in English (1st, 2nd, 3rd, 4th...),
 * Kannada, and Hindi.
 */
export function formatGeneration(n, lang = 'en') {
  const num = Number(n) || 1;
  if (lang === 'kn') return `${num}ನೇ ತಲೆಮಾರು`;
  if (lang === 'hi') {
    const hiSpecial = { 1: 'पहली', 2: 'दूसरी', 3: 'तीसरी', 4: 'चौथी', 6: 'छठी' };
    return `${hiSpecial[num] || `${num}वीं`} पीढ़ी`;
  }
  const mod100 = num % 100;
  let suffix = 'th';
  if (mod100 < 11 || mod100 > 13) {
    if (num % 10 === 1) suffix = 'st';
    else if (num % 10 === 2) suffix = 'nd';
    else if (num % 10 === 3) suffix = 'rd';
  }
  return `${num}${suffix} Gen`;
}

/**
 * Reusable card for displaying an artisan profile summary.
 * Keeps avatar circle clean and shows location as normal text under the name.
 */
function ArtisanCard({ artisan }) {
  const { lang } = useAuthLang();
  const artisanId = artisan._id || artisan.id;

  const viewLabel =
    lang === 'kn'
      ? 'ಕಥೆ ಮತ್ತು ಕಲೆ ನೋಡಿ →'
      : lang === 'hi'
      ? 'कहानी और शिल्प देखें →'
      : 'View Story & Crafts →';

  return (
    <Link
      to={`/artisan/${artisanId}`}
      className="bg-white border border-sand rounded-2xl p-5 hover:shadow-md transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2 flex flex-col items-center text-center space-y-3 h-full"
    >
      <img
        src={artisan.avatar}
        alt={translateTerm(artisan.displayName, lang)}
        loading="lazy"
        decoding="async"
        width={80}
        height={80}
        className="w-20 h-20 rounded-full object-cover border-2 border-sand shrink-0"
      />
      <div className="space-y-0.5">
        <h3 className="font-serif text-lg font-semibold text-ink">
          {translateTerm(artisan.displayName, lang)}
        </h3>
        <p className="text-xs text-muted">
          {translateTerm(artisan.city, lang)}, {translateTerm(artisan.state, lang)}
        </p>
        <p className="text-xs font-medium text-terracotta pt-0.5">
          {translateTerm(artisan.craft, lang)} • {formatGeneration(artisan.generations, lang)}
        </p>
      </div>
      <p className="text-xs text-muted line-clamp-2 flex-1">{artisan.bio}</p>
      <span className="text-xs font-semibold text-indigo pt-1">
        {viewLabel}
      </span>
    </Link>
  );
}

export default ArtisanCard;
