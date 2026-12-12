import { motion, useTransform } from 'motion/react';

/**
 * Continuous hand-drawn cotton thread running down the About Us page.
 * - Desktop: curved SVG path with knot loops that draws as you scroll.
 * - Mobile: simplified straight vertical line.
 * - Reduced motion: static full thread.
 */
function ThreadOverlay({ scrollYProgress, reducedMotion }) {
  const pathLength = useTransform(scrollYProgress, [0, 0.96], [0.03, 1]);
  const mobileScaleY = useTransform(scrollYProgress, [0, 0.96], [0.05, 1]);

  return (
    <>
      {/* Desktop curved cotton thread */}
      <div
        aria-hidden="true"
        className="hidden md:block pointer-events-none fixed inset-0 z-10 overflow-hidden"
      >
        <svg
          viewBox="0 0 1200 1000"
          preserveAspectRatio="none"
          className="w-full h-full opacity-35"
        >
          {/* Base faint guide thread */}
          <path
            d="M 140 0 C 320 140, 80 280, 220 420 C 340 540, 960 560, 1020 690 C 1070 800, 320 840, 600 1000"
            fill="none"
            stroke="#B5472E"
            strokeWidth="1.5"
            strokeDasharray="4 6"
            opacity="0.35"
          />
          {/* Animated scroll-drawn thread */}
          <motion.path
            d="M 140 0 C 320 140, 80 280, 220 420 C 340 540, 960 560, 1020 690 C 1070 800, 320 840, 600 1000"
            fill="none"
            stroke="#B5472E"
            strokeWidth="2.5"
            strokeLinecap="round"
            style={{ pathLength: reducedMotion ? 1 : pathLength }}
          />
        </svg>
      </div>

      {/* Mobile simplified straight vertical thread */}
      <div
        aria-hidden="true"
        className="md:hidden pointer-events-none fixed left-3 top-20 bottom-4 w-[2px] z-10 bg-madder-red/15"
      >
        <motion.div
          className="w-full h-full bg-madder-red/50 origin-top"
          style={{ scaleY: reducedMotion ? 1 : mobileScaleY }}
        />
      </div>
    </>
  );
}

export default ThreadOverlay;
