import { motion, useReducedMotion } from 'motion/react';
import InteractiveHoverButton from './interactive-hover-button';

/**
 * AnimatedMarqueeHero adapted for MyCraft's JS + Tailwind + motion/react setup.
 * Displays a faded-in headline, CTA, and an infinite rotated-card image marquee.
 */
export function AnimatedMarqueeHero({
  tagline,
  title,
  description,
  ctaText,
  ctaTo = '/shop',
  images = [],
  className = '',
}) {
  const reduceMotion = useReducedMotion();
  const FADE_IN_VARIANTS = {
    hidden: { opacity: 0, y: 10 },
    show: {
      opacity: 1,
      y: 0,
      transition: { type: 'spring', stiffness: 100, damping: 20 },
    },
  };

  // Duplicate images for a seamless continuous marquee loop
  const duplicatedImages = [...images, ...images];

  return (
    <section
      className={`relative w-full min-h-[480px] sm:min-h-[580px] md:min-h-[650px] overflow-hidden bg-sand/35 border-y border-sand flex flex-col items-center justify-start pt-8 sm:pt-14 md:pt-16 pb-48 sm:pb-60 md:pb-72 text-center px-4 ${className}`}
    >
      <div className="z-10 flex flex-col items-center max-w-3xl mx-auto">
        {/* Tagline */}
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          variants={FADE_IN_VARIANTS}
          className="mb-4 inline-block rounded-full border border-sand bg-white/90 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-terracotta"
        >
          {tagline}
        </motion.div>

        {/* Main Title */}
        <motion.h2
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.08 } },
          }}
          className="font-serif text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-ink leading-tight"
        >
          {typeof title === 'string'
            ? title.split(' ').map((word, i) => (
                <motion.span
                  key={i}
                  variants={FADE_IN_VARIANTS}
                  className="inline-block"
                >
                  {word}&nbsp;
                </motion.span>
              ))
            : title}
        </motion.h2>

        {/* Description */}
        <motion.p
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          variants={FADE_IN_VARIANTS}
          transition={{ delay: 0.25 }}
          className="mt-4 max-w-xl text-sm sm:text-base text-muted leading-relaxed"
        >
          {description}
        </motion.p>

        {/* Call to Action Button */}
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          variants={FADE_IN_VARIANTS}
          transition={{ delay: 0.35 }}
          className="mt-6"
        >
          <InteractiveHoverButton to={ctaTo} text={ctaText} className="shadow-sm" />
        </motion.div>
      </div>

      {/* Animated Image Marquee */}
      <div className="absolute bottom-4 left-0 w-full h-40 sm:h-52 md:h-64 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
        <motion.div
          className="flex gap-3.5 sm:gap-5 w-max will-change-transform"
          animate={
            reduceMotion
              ? undefined
              : {
                  x: ['0%', '-50%'],
                  transition: {
                    ease: 'linear',
                    duration: 35,
                    repeat: Infinity,
                  },
                }
          }
        >
          {duplicatedImages.map((src, index) => (
            <div
              key={index}
              className="relative aspect-[3/4] h-36 sm:h-44 md:h-56 flex-shrink-0"
              style={{
                transform: `rotate(${index % 2 === 0 ? -2 : 4}deg)`,
              }}
            >
              <img
                src={src}
                alt={`Indian heritage artisan ${index + 1}`}
                loading="lazy"
                decoding="async"
                width={168}
                height={224}
                className="w-full h-full object-cover rounded-2xl shadow-sm border-2 border-white"
              />
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

export default AnimatedMarqueeHero;
