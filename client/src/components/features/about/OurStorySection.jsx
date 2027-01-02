import { motion, useTransform } from 'motion/react';
import { useAuthLang } from '../../../context/AuthLangContext';

/**
 * Section 2: Our Story with line-by-line ink-bleed reveal and animated potter's wheel SVG.
 */
function OurStorySection({ scrollYProgress, reducedMotion }) {
  const { t } = useAuthLang();
  const parallaxY = useTransform(scrollYProgress, [0.1, 0.4], [-16, 16]);

  return (
    <section className="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
      <div className="grid gap-12 lg:grid-cols-2 items-center">
        {/* Left: Story lines */}
        <div className="space-y-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-madder-red">
              {t.aboutStoryEyebrow}
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal mt-1 leading-[1.3]">
              {t.aboutStoryTitle}
            </h2>
          </div>

          <div className="space-y-4">
            {(t.aboutStoryLines || []).map((line, idx) => (
              <motion.p
                key={idx}
                initial={
                  reducedMotion
                    ? false
                    : { opacity: 0, filter: 'blur(4px)' }
                }
                whileInView={{ opacity: 1, filter: 'blur(0px)' }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{
                  duration: reducedMotion ? 0 : 0.65,
                  delay: reducedMotion ? 0 : idx * 0.15,
                }}
                className="font-serif text-lg sm:text-xl text-charcoal/90 leading-relaxed border-l-2 border-madder-red/40 pl-4"
              >
                {line}
              </motion.p>
            ))}
          </div>
        </div>

        {/* Right: Hand-drawn inline SVG of a potter's wheel & clay vessel */}
        <motion.div
          style={reducedMotion ? undefined : { y: parallaxY }}
          className="bg-white/80 border border-sand rounded-3xl p-6 sm:p-8 flex items-center justify-center"
        >
          <svg
            viewBox="0 0 360 300"
            role="img"
            aria-label="Hand-drawn illustration of an artisan potter's wheel and clay vessel"
            className="w-full max-w-sm h-auto"
          >
            {/* Courtyard ground line */}
            <path
              d="M 30 258 Q 180 250 330 258"
              fill="none"
              stroke="#B5472E"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* Spinning wheel base */}
            <ellipse
              cx="180"
              cy="226"
              rx="105"
              ry="16"
              fill="#EFE6D8"
              stroke="#2A2522"
              strokeWidth="2"
            />
            <motion.g
              animate={reducedMotion ? undefined : { rotate: 360 }}
              transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: '180px 226px' }}
            >
              <line x1="110" y1="226" x2="250" y2="226" stroke="#B5472E" strokeWidth="1.5" strokeDasharray="5 4" />
            </motion.g>
            <rect x="168" y="240" width="24" height="18" rx="3" fill="#2A2522" opacity="0.85" />

            {/* Hand-thrown clay vessel */}
            <path
              d="M 145 100 L 215 100 L 208 124 C 242 152, 238 200, 210 222 L 150 222 C 122 200, 118 152, 152 124 Z"
              fill="#B5472E"
              fillOpacity="0.14"
              stroke="#B5472E"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Decorative hand-painted band */}
            <path
              d="M 136 168 Q 180 180 224 168"
              fill="none"
              stroke="#2B3A67"
              strokeWidth="2"
              strokeDasharray="6 4"
            />
            <circle cx="180" cy="150" r="10" fill="none" stroke="#E0A526" strokeWidth="2" />

            {/* Thread looping around the vessel */}
            <path
              d="M 75 185 C 110 170, 125 205, 145 190"
              fill="none"
              stroke="#B5472E"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
          </svg>
        </motion.div>
      </div>
    </section>
  );
}

export default OurStorySection;
