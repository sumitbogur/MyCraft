import { useAuthLang } from '../../../context/AuthLangContext';

function PatternBackdrop({ pattern }) {
  if (pattern === 'warli') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 120 120"
        className="pointer-events-none absolute right-2 bottom-2 w-24 h-24 text-madder-red opacity-15 group-hover:opacity-25 group-hover:translate-x-1 transition duration-300"
      >
        <polygon points="60,20 45,50 75,50" fill="none" stroke="currentColor" strokeWidth="2" />
        <polygon points="60,80 45,50 75,50" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="60" cy="14" r="6" fill="currentColor" />
      </svg>
    );
  }
  if (pattern === 'madhubani') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 120 120"
        className="pointer-events-none absolute right-2 bottom-2 w-24 h-24 text-turmeric opacity-20 group-hover:opacity-35 group-hover:rotate-6 transition duration-300"
      >
        <circle cx="60" cy="60" r="34" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3" />
        <circle cx="60" cy="60" r="18" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="60" cy="60" r="5" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      className="pointer-events-none absolute right-2 bottom-2 w-24 h-24 text-indigo-dye opacity-15 group-hover:opacity-25 group-hover:-translate-y-1 transition duration-300"
    >
      <path d="M20 60 Q60 20 100 60 Q60 100 20 60 Z" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="60" cy="60" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

/**
 * Section 6: 3 Value tiles with traditional Warli, Madhubani, and Bidri-inlay SVG backdrops.
 */
function ValuesSection() {
  const { t } = useAuthLang();

  return (
    <section className="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 py-16">
      <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
        <span className="text-xs font-semibold uppercase tracking-widest text-madder-red">
          {t.aboutValuesEyebrow}
        </span>
        <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal leading-[1.3]">
          {t.aboutValuesTitle}
        </h2>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {(t.aboutValues || []).map((val) => (
          <div
            key={val.title}
            tabIndex={0}
            className="group relative overflow-hidden bg-white/90 border border-sand hover:border-madder-red/50 rounded-2xl p-7 space-y-2 transition focus:outline-none focus:ring-2 focus:ring-madder-red/40"
          >
            <PatternBackdrop pattern={val.pattern} />
            <h3 className="relative z-10 font-serif text-2xl font-bold text-charcoal">
              {val.title}
            </h3>
            <p className="relative z-10 text-sm text-muted leading-relaxed">
              {val.desc}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default ValuesSection;
