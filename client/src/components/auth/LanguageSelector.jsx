import { motion } from 'motion/react';
import { useAuthLang } from '../../context/AuthLangContext';

const LANGS = [
  { code: 'en', label: 'EN' },
  { code: 'kn', label: 'ಕನ್ನಡ' },
  { code: 'hi', label: 'हिन्दी' },
];

/**
 * English / Kannada / Hindi language toggle with tubelight indicator,
 * preserved across the website.
 */
function LanguageSelector() {
  const { lang, setLang } = useAuthLang();

  return (
    <div
      className="inline-flex items-center gap-0.5 sm:gap-1 bg-white/85 border border-sand backdrop-blur-lg py-1 px-1 rounded-full shadow-sm"
      role="group"
      aria-label="Language selector"
    >
      {LANGS.map((item) => {
        const isActive = lang === item.code;

        return (
          <button
            key={item.code}
            type="button"
            onClick={() => setLang(item.code)}
            aria-pressed={isActive}
            className={`relative cursor-pointer text-xs sm:text-sm font-semibold px-2.5 sm:px-3 py-1.5 rounded-full transition-colors whitespace-nowrap ${
              isActive
                ? 'bg-sand/65 text-terracotta'
                : 'text-charcoal/80 hover:text-terracotta'
            }`}
          >
            <span className="relative z-10">{item.label}</span>

            {isActive && (
              <motion.div
                layoutId="tubelight-lang-lamp"
                className="absolute inset-0 w-full bg-terracotta/10 rounded-full -z-0"
                initial={false}
                transition={{
                  type: 'spring',
                  stiffness: 300,
                  damping: 30,
                }}
              >
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-6 h-1 bg-terracotta rounded-t-full">
                  <div className="absolute w-10 h-5 bg-terracotta/25 rounded-full blur-md -top-2 -left-2" />
                  <div className="absolute w-6 h-5 bg-terracotta/25 rounded-full blur-md -top-1" />
                  <div className="absolute w-3 h-3 bg-terracotta/25 rounded-full blur-sm top-0 left-1.5" />
                </div>
              </motion.div>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default LanguageSelector;
