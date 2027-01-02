import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'motion/react';
import { useAuthLang } from '../../../context/AuthLangContext';

const SAMPLE_PRICE = {
  total: 1000,
  artisanShare: 700,
  material: 150,
  packaging: 70,
  platformFee: 80,
};

function useCountUp(target, active, reducedMotion) {
  const [val, setVal] = useState(reducedMotion ? target : 0);

  useEffect(() => {
    if (!active) return;
    if (reducedMotion) {
      setVal(target);
      return;
    }

    let frame = 0;
    const totalFrames = 28;
    const timer = setInterval(() => {
      frame += 1;
      setVal(Math.round((target * frame) / totalFrames));
      if (frame >= totalFrames) clearInterval(timer);
    }, 24);

    return () => clearInterval(timer);
  }, [target, active, reducedMotion]);

  return val;
}

/**
 * Section 4: Animated Rupee Coin splitting into Fair Share segments (artisanShare, material, packaging, platformFee).
 */
function FairShareSection({ reducedMotion }) {
  const { t } = useAuthLang();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  const artisanVal = useCountUp(SAMPLE_PRICE.artisanShare, inView, reducedMotion);
  const materialVal = useCountUp(SAMPLE_PRICE.material, inView, reducedMotion);
  const packagingVal = useCountUp(SAMPLE_PRICE.packaging, inView, reducedMotion);
  const platformVal = useCountUp(SAMPLE_PRICE.platformFee, inView, reducedMotion);

  const segments = [
    { label: t.aboutFairArtisan, value: artisanVal, pct: 70, color: 'bg-madder-red' },
    { label: t.aboutFairMaterial, value: materialVal, pct: 15, color: 'bg-indigo-dye' },
    { label: t.aboutFairPackaging, value: packagingVal, pct: 7, color: 'bg-turmeric' },
    { label: t.aboutFairPlatform, value: platformVal, pct: 8, color: 'bg-sand' },
  ];

  return (
    <section ref={ref} className="relative z-20 max-w-5xl mx-auto px-4 sm:px-6 py-16">
      <div className="bg-white/90 border border-sand rounded-3xl p-6 sm:p-10 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-semibold uppercase tracking-widest text-madder-red">
            {t.aboutFairEyebrow}
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal leading-[1.3]">
            {t.aboutFairTitle}
          </h2>
          <p className="text-sm text-muted">{t.aboutFairSub}</p>
        </div>

        {/* Animated Rupee Coin + Split Bar */}
        <div className="flex flex-col items-center gap-6">
          <motion.div
            initial={reducedMotion ? false : { scale: 0.85, rotate: -12 }}
            animate={inView ? { scale: 1, rotate: 0 } : undefined}
            transition={{ duration: reducedMotion ? 0 : 0.6, type: 'spring' }}
            className="w-24 h-24 rounded-full bg-turmeric/20 border-4 border-turmeric flex items-center justify-center shadow-sm"
            aria-label="Rupee coin"
          >
            <span className="font-serif text-3xl font-bold text-charcoal">
              ₹{SAMPLE_PRICE.total}
            </span>
          </motion.div>

          {/* Split progress bar */}
          <div className="w-full h-5 rounded-full overflow-hidden flex bg-paper-cream border border-sand">
            {segments.map((seg) => (
              <motion.div
                key={seg.label}
                className={seg.color}
                initial={reducedMotion ? { width: `${seg.pct}%` } : { width: '0%' }}
                animate={inView ? { width: `${seg.pct}%` } : undefined}
                transition={{ duration: reducedMotion ? 0 : 0.85, ease: 'easeOut' }}
                title={`${seg.label}: ₹${seg.value}`}
              />
            ))}
          </div>

          {/* 4 Breakdown Cards */}
          <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-4">
            {segments.map((seg) => (
              <div
                key={seg.label}
                className="p-4 rounded-2xl bg-paper-cream border border-sand text-center space-y-1"
              >
                <span className={`inline-block w-3 h-3 rounded-full ${seg.color}`} />
                <p className="font-serif text-2xl font-bold text-charcoal">
                  ₹{seg.value}
                </p>
                <p className="text-xs font-medium text-muted">
                  {seg.label} ({seg.pct}%)
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default FairShareSection;
