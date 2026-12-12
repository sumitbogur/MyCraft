import { useState } from 'react';

/**
 * Interactive Raw vs AI-Cleaned photo comparison slider.
 * Lets buyers verify the original phone photo alongside the studio-cleaned image.
 */
function RawVsAiSlider({ rawSrc, aiSrc, alt }) {
  const [position, setPosition] = useState(50);

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden border border-sand bg-cream select-none">
        {/* Base layer: AI-cleaned studio photo */}
        <img
          src={aiSrc}
          alt={`${alt} (AI cleaned)`}
          className="w-full h-full object-cover"
        />

        {/* Top clipped layer: Raw phone photo */}
        <img
          src={rawSrc}
          alt={`${alt} (Raw photo)`}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        />

        {/* Vertical divider line */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-white shadow-md pointer-events-none"
          style={{ left: `${position}%` }}
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white border-2 border-terracotta shadow flex items-center justify-center text-xs font-bold text-terracotta">
            ↔
          </div>
        </div>
      </div>

      {/* Range control */}
      <div className="flex items-center gap-3 text-xs text-muted">
        <span className="font-medium text-ink">Raw Photo</span>
        <input
          type="range"
          min="0"
          max="100"
          value={position}
          onChange={(e) => setPosition(Number(e.target.value))}
          aria-label="Compare raw photo and AI-cleaned photo"
          className="flex-1 accent-terracotta cursor-pointer"
        />
        <span className="font-medium text-forest">AI Cleaned</span>
      </div>
    </div>
  );
}

export default RawVsAiSlider;
