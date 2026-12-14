import { useEffect, useRef, useState } from 'react';

/**
 * Desktop-only custom spool/needle cursor with a fading terracotta thread trail.
 * Uses direct DOM transforms + requestAnimationFrame (zero React re-renders on mousemove).
 * Automatically disabled on touch devices, mobile viewports, and reduced-motion.
 */
function SpoolCursor({ reducedMotion }) {
  const [enabled, setEnabled] = useState(false);
  const badgeRef = useRef(null);
  const polylineRef = useRef(null);

  useEffect(() => {
    if (reducedMotion) return;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const isDesktop = window.innerWidth >= 768;
    if (!isFinePointer || !isDesktop) return;

    setEnabled(true);

    let rafId = 0;
    let latestX = -100;
    let latestY = -100;
    let points = [];

    const render = () => {
      rafId = 0;
      if (badgeRef.current) {
        badgeRef.current.style.transform = `translate3d(${latestX}px, ${latestY}px, 0) translate(-50%, -50%)`;
      }
      const cutoff = Date.now() - 320;
      points = points.filter((p) => p.t > cutoff);
      if (polylineRef.current) {
        polylineRef.current.setAttribute(
          'points',
          points.length > 1 ? points.map((p) => `${p.x},${p.y}`).join(' ') : ''
        );
      }
    };

    const onMove = (e) => {
      latestX = e.clientX;
      latestY = e.clientY;
      points.push({ x: latestX, y: latestY, t: Date.now() });
      if (points.length > 14) points.shift();
      if (!rafId) rafId = requestAnimationFrame(render);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
    >
      <svg className="w-full h-full">
        <polyline
          ref={polylineRef}
          fill="none"
          stroke="#B5472E"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity="0.45"
          points=""
        />
      </svg>

      <div
        ref={badgeRef}
        className="fixed top-0 left-0 w-5 h-5 flex items-center justify-center will-change-transform"
        style={{ transform: 'translate3d(-100px, -100px, 0)' }}
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4 text-madder-red">
          <circle cx="12" cy="12" r="4" fill="#B5472E" />
          <circle
            cx="12"
            cy="12"
            r="7.5"
            fill="none"
            stroke="#B5472E"
            strokeWidth="1.5"
            strokeDasharray="3 2"
          />
        </svg>
      </div>
    </div>
  );
}

export default SpoolCursor;
