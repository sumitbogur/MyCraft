import { motion } from 'motion/react';
import { useAuthLang } from '../../../context/AuthLangContext';

const DUST_DOTS = [
  { top: '18%', left: '12%', delay: '0s', size: 'w-1.5 h-1.5' },
  { top: '28%', left: '82%', delay: '1.4s', size: 'w-2 h-2' },
  { top: '55%', left: '22%', delay: '2.6s', size: 'w-1 h-1' },
  { top: '68%', left: '74%', delay: '0.8s', size: 'w-1.5 h-1.5' },
  { top: '42%', left: '90%', delay: '3.2s', size: 'w-1 h-1' },
];

/**
 * Section 1: Hero with loose cotton thread curl, paper grain, and CSS dust particles.
 */
function AboutHero({ reducedMotion }) {
  const { t } = useAuthLang();

  return (
    <section className="relative overflow-hidden py-20 sm:py-28 px-4 sm:px-6 border-b border-sand">
      {/* Subtle floating dust particles (CSS only) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {DUST_DOTS.map((dot, idx) => (
          <span
            key={idx}
            className={`dust-particle absolute rounded-full bg-turmeric/40 ${dot.size}`}
            style={{ top: dot.top, left: dot.left, animationDelay: dot.delay }}
          />
        ))}
      </div>

      <div className="relative z-20 max-w-4xl mx-auto text-center space-y-6">
        <span className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-madder-red bg-white/80 px-4 py-1.5 rounded-full border border-sand">
          {t.aboutHeroEyebrow}
        </span>

        {/* Loose-end thread curling around the headline */}
        <div className="relative inline-block">
          <svg
            aria-hidden="true"
            viewBox="0 0 600 120"
            className="pointer-events-none hidden sm:block absolute -inset-x-8 -top-6 w-[calc(100%+4rem)] h-28 opacity-45"
          >
            <motion.path
              d="M 20 85 C 90 10, 180 110, 290 35 C 390 -10, 480 95, 580 28"
              fill="none"
              stroke="#B5472E"
              strokeWidth="2"
              strokeLinecap="round"
              initial={reducedMotion ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: reducedMotion ? 0 : 1.4, ease: 'easeOut' }}
            />
          </svg>

          <h1 className="relative font-serif text-4xl sm:text-6xl font-bold text-charcoal leading-[1.25] tracking-tight">
            {t.aboutHeroTitle}
          </h1>
        </div>

        <p className="text-base sm:text-lg text-muted max-w-2xl mx-auto leading-relaxed">
          {t.aboutHeroSub}
        </p>

        <p className="text-xs font-medium text-madder-red/80 pt-4">
          ↓ {t.aboutScrollHint}
        </p>
      </div>
    </section>
  );
}

export default AboutHero;
