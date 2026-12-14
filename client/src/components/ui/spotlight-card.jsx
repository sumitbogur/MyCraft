import * as React from 'react';

function cn(...inputs) {
  return inputs.filter(Boolean).join(' ');
}

/**
 * A surface with a soft spotlight that follows the pointer.
 * Uses CSS variables + requestAnimationFrame (zero React state updates)
 * and disables pointer tracking on touch devices or reduced-motion.
 */
export function SpotlightCard({
  color = 'rgba(192, 86, 33, 0.14)',
  size = 320,
  intensity = 1,
  alwaysOn = false,
  className,
  children,
  style,
  onPointerMove,
  onPointerEnter,
  onPointerLeave,
  ...props
}) {
  const cardRef = React.useRef(null);
  const glowRef = React.useRef(null);
  const rafRef = React.useRef(0);
  const coordsRef = React.useRef({ x: 0, y: 0 });

  React.useEffect(() => {
    const glow = glowRef.current;
    const card = cardRef.current;
    if (!glow || !card) return;

    if (alwaysOn) {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--sx', `${rect.width / 2}px`);
      card.style.setProperty('--sy', `${rect.height / 2}px`);
      glow.style.opacity = String(intensity);
    }

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [alwaysOn, intensity]);

  const scheduleUpdate = (clientX, clientY) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    coordsRef.current.x = clientX - rect.left;
    coordsRef.current.y = clientY - rect.top;

    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0;
        if (!cardRef.current) return;
        cardRef.current.style.setProperty('--sx', `${coordsRef.current.x}px`);
        cardRef.current.style.setProperty('--sy', `${coordsRef.current.y}px`);
      });
    }
  };

  return (
    <div
      ref={cardRef}
      data-slot="spotlight-card"
      className={cn(
        'relative isolate overflow-hidden rounded-2xl border border-sand bg-white text-ink',
        className
      )}
      style={{
        '--sx': '50%',
        '--sy': '50%',
        ...style,
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        if (event.pointerType === 'touch') return;
        scheduleUpdate(event.clientX, event.clientY);
      }}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (event.pointerType === 'touch') return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        scheduleUpdate(event.clientX, event.clientY);
        if (glowRef.current) glowRef.current.style.opacity = String(intensity);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        if (alwaysOn) return;
        if (glowRef.current) glowRef.current.style.opacity = '0';
      }}
      {...props}
    >
      <span
        ref={glowRef}
        aria-hidden="true"
        data-slot="spotlight-card-glow"
        className="pointer-events-none absolute -inset-px z-0 rounded-[inherit] transition-opacity duration-200"
        style={{
          opacity: alwaysOn ? intensity : 0,
          background: `radial-gradient(${size}px circle at var(--sx) var(--sy), ${color}, transparent 68%)`,
        }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 rounded-[inherit] bg-[linear-gradient(180deg,rgba(255,255,255,0.05),transparent_42%)]"
      />
      <div className="relative z-10 h-full flex flex-col">{children}</div>
    </div>
  );
}

export default SpotlightCard;
