import { useAuthLang } from '../../../context/AuthLangContext';
import InteractiveHoverButton from '../../ui/interactive-hover-button';

/**
 * Section 7: Closing CTA where the thread ties into a bow/knot.
 */
function ClosingCtaSection() {
  const { t } = useAuthLang();

  return (
    <section className="relative z-20 max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center space-y-6">
      {/* Hand-drawn thread knot / bow */}
      <svg
        aria-hidden="true"
        viewBox="0 0 120 70"
        className="w-24 h-14 mx-auto text-madder-red"
      >
        <path
          d="M 10 35 C 25 10, 50 15, 60 35 C 70 15, 95 10, 110 35 C 95 60, 70 55, 60 35 C 50 55, 25 60, 10 35 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="60" cy="35" r="5" fill="#B5472E" />
      </svg>

      <h2 className="font-serif text-3xl sm:text-5xl font-bold text-charcoal leading-[1.25]">
        {t.aboutCtaTitle}
      </h2>
      <p className="text-sm sm:text-base text-muted max-w-xl mx-auto leading-relaxed">
        {t.aboutCtaSub}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
        <InteractiveHoverButton to="/shop" text={t.aboutCtaExplore} />
        <InteractiveHoverButton to="/craft-stories" text={t.aboutCtaArtisans} />
      </div>
    </section>
  );
}

export default ClosingCtaSection;
