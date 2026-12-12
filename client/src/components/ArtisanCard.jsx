import { Link } from 'react-router-dom';
import { useAuthLang } from '../context/AuthLangContext';
import { translateTerm } from '../i18n/catalogTranslations';

/**
 * Reusable card for displaying an artisan profile summary.
 */
function ArtisanCard({ artisan }) {
  const { lang } = useAuthLang();
  const artisanId = artisan._id || artisan.id;

  const genLabel =
    lang === 'kn' ? 'ನೇ ತಲೆಮಾರು' : lang === 'hi' ? 'वीं पीढ़ी' : 'th Gen';
  const viewLabel =
    lang === 'kn'
      ? 'ಕಥೆ ಮತ್ತು ಕಲೆ ನೋಡಿ →'
      : lang === 'hi'
      ? 'कहानी और शिल्प देखें →'
      : 'View Story & Crafts →';

  return (
    <Link
      to={`/artisan/${artisanId}`}
      className="bg-white border border-sand rounded-2xl p-5 hover:shadow-md transition flex flex-col items-center text-center space-y-3"
    >
      <img
        src={artisan.avatar}
        alt={translateTerm(artisan.displayName, lang)}
        className="w-20 h-20 rounded-full object-cover border-2 border-sand"
      />
      <div>
        <h3 className="font-serif text-lg font-semibold text-ink">
          {translateTerm(artisan.displayName, lang)}
        </h3>
        <p className="text-xs font-medium text-terracotta mt-0.5">
          {translateTerm(artisan.craft, lang)}
        </p>
        <p className="text-xs text-muted mt-0.5">
          {translateTerm(artisan.city, lang)}, {translateTerm(artisan.state, lang)} •{' '}
          {artisan.generations}
          {genLabel}
        </p>
      </div>
      <p className="text-xs text-muted line-clamp-2">{artisan.bio}</p>
      <span className="text-xs font-semibold text-indigo pt-1">
        {viewLabel}
      </span>
    </Link>
  );
}

export default ArtisanCard;
