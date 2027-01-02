import { motion } from 'motion/react';
import { useAuthLang } from '../../../context/AuthLangContext';

/**
 * Section 5: 4-step workflow cards with a running-stitch dashed border reveal.
 */
function HowItWorksSection({ reducedMotion }) {
  const { t } = useAuthLang();

  return (
    <section className="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 py-16">
      <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
        <span className="text-xs font-semibold uppercase tracking-widest text-madder-red">
          {t.aboutHowEyebrow}
        </span>
        <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal leading-[1.3]">
          {t.aboutHowTitle}
        </h2>
        <p className="text-sm font-semibold text-indigo-dye">{t.aboutHowNote}</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {(t.aboutHowSteps || []).map((item, idx) => (
          <motion.article
            key={item.step}
            initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{
              duration: reducedMotion ? 0 : 0.45,
              delay: reducedMotion ? 0 : idx * 0.1,
            }}
            className="bg-white/90 rounded-2xl p-6 border-2 border-dashed border-madder-red/45 hover:border-madder-red transition space-y-2"
          >
            <span className="inline-block text-xs font-bold tracking-widest text-madder-red bg-paper-cream px-2.5 py-0.5 rounded-full border border-sand">
              {item.step}
            </span>
            <h3 className="font-serif text-xl font-bold text-charcoal leading-snug">
              {item.title}
            </h3>
            <p className="text-xs sm:text-sm text-muted leading-relaxed">
              {item.desc}
            </p>
          </motion.article>
        ))}
      </div>
    </section>
  );
}

export default HowItWorksSection;
