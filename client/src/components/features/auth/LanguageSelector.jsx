import { motion } from 'motion/react';
import { Globe } from 'lucide-react';
import { useAuthLang } from '../../../context/AuthLangContext';

const LANGS = [
  { code: 'en', label: 'EN' },
  { code: 'kn', label: 'ಕನ್ನಡ' },
  { code: 'hi', label: 'हिन्दी' },
];

/**
 * Modernized English / Kannada / Hindi language toggle with shared layoutId pill.
 */
function LanguageSelector({ id = 'navbar' }) {
  const { lang, setLang } = useAuthLang();

  return (
    <div
      className="inline-flex items-center gap-0.5 bg-sand/45 border border-sand p-0.5 rounded-full shadow-sm"
      role="group"
      aria-label="Language selector"
    >
      <span className="hidden md:inline-flex items-center justify-center pl-2 pr-1 text-muted">
        <Globe className="w-3.5 h-3.5" aria-hidden="true" />
      </span>

      {LANGS.map((item) => {
        const isActive = lang === item.code;

        return (
          <button
            key={item.code}
            type="button"
            onClick={() => setLang(item.code)}
            aria-pressed={isActive}
            className={`relative cursor-pointer text-[10px] sm:text-xs font-semibold px-2 sm:px-2.5 py-1 rounded-full transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta ${
              isActive ? 'text-white' : 'text-ink/75 hover:text-terracotta'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={`modern-lang-pill-${id}`}
                className="absolute inset-0 rounded-full bg-terracotta shadow-sm"
                transition={{ type: 'spring', stiffness: 360, damping: 30 }}
              />
            )}
            <span className="relative z-10">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default LanguageSelector;
