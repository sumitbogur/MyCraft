import { Suspense, lazy, useRef } from 'react';
import { motion, useReducedMotion, useScroll } from 'motion/react';
import { useAuthLang } from '../context/AuthLangContext';
import ThreadOverlay from '../components/about/ThreadOverlay';
import { LumaSpin } from '../components/ui/luma-spin';
import AboutHero from '../components/about/AboutHero';
import OurStorySection from '../components/about/OurStorySection';

// Lazy-load below-the-fold sections for performance
const CraftMapSection = lazy(() => import('../components/about/CraftMapSection'));
const FairShareSection = lazy(() => import('../components/about/FairShareSection'));
const HowItWorksSection = lazy(() => import('../components/about/HowItWorksSection'));
const ValuesSection = lazy(() => import('../components/about/ValuesSection'));
const ClosingCtaSection = lazy(() => import('../components/about/ClosingCtaSection'));

function About() {
  const containerRef = useRef(null);
  const { lang } = useAuthLang();
  const reducedMotion = Boolean(useReducedMotion());

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  return (
    <div
      ref={containerRef}
      className="relative bg-paper-cream paper-grain text-charcoal overflow-x-hidden"
    >
      {/* Continuous scroll-linked cotton thread */}
      <ThreadOverlay scrollYProgress={scrollYProgress} reducedMotion={reducedMotion} />

      {/* Re-weave micro-interaction when switching EN / KN / HI */}
      <motion.div
        key={lang}
        initial={reducedMotion ? false : { opacity: 0.45 }}
        animate={{ opacity: 1 }}
        transition={{ duration: reducedMotion ? 0 : 0.35, ease: 'easeOut' }}
      >
        <AboutHero reducedMotion={reducedMotion} />
        <OurStorySection scrollYProgress={scrollYProgress} reducedMotion={reducedMotion} />

        <Suspense
          fallback={
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-xs text-muted">
              <LumaSpin />
              <span>Loading...</span>
            </div>
          }
        >
          <CraftMapSection reducedMotion={reducedMotion} />
          <FairShareSection reducedMotion={reducedMotion} />
          <HowItWorksSection reducedMotion={reducedMotion} />
          <ValuesSection />
          <ClosingCtaSection />
        </Suspense>
      </motion.div>
    </div>
  );
}

export default About;
