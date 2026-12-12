import { useEffect, useState } from 'react';

/**
 * Desktop-only custom spool/needle cursor with a fading terracotta thread trail.
 * Automatically disabled on touch devices, mobile viewports, and reduced-motion.
 */
function SpoolCursor({ reducedMotion }) {
  const [enabled, setEnabled] = useState(false);
  const [points, setPoints] = useState([]);
  const [pos, setPos] = useState({ x: -100, y: -100 });

  useEffect(() => {
    if (reducedMotion) return;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const isDesktop = window.innerWidth >= 768;
    if (!isFinePointer || !isDesktop) return;

    setEnabled(true);

    const onMove = (e) => {
      const next = { x: e.clientX, y: e.clientY, t: Date.now() };
      setPos(next);
      setPoints((prev) => [...prev.slice(-14), next]);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    const cleanup = setInterval(() => {
      const cutoff = Date.now() - 350;
      setPoints((prev) => prev.filter((p) => p.t > cutoff));
    }, 80);

    return () => {
      window.removeEventListener('mousemove', onMove);
      clearInterval(cleanup);
    };
  }, [reducedMotion]);

  if (!enabled) return null;

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
    >
      {/* Fading thread trail */}
      {points.length > 1 && (
        <svg className="w-full h-full">
          <polyline
            fill="none"
            stroke="#B5472E"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity="0.45"
            points={polylinePoints}
          />
        </svg>
      )}

      {/* Small spool/needle badge */}
      <div
        className="fixed -translate-x-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center"
        style={{ left: pos.x, top: pos.y }}
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4 text-madder-red drop-shadow-sm">
          <circle cx="12" cy="12" r="4" fill="#B5472E" />
          <circle cx="12" cy="12" r="7.5" fill="none" stroke="#B5472E" strokeWidth="1.5" strokeDasharray="3 2" />
        </svg>
      </div>
    </div>
  );
}

export default SpoolCursor;
