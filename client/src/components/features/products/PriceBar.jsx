import { SpotlightCard } from '../../ui/spotlight-card';

/**
 * Stacked horizontal bar showing transparent price breakdown:
 * Artisan Share, Material, Packaging, and Platform Fee.
 */
function PriceBar({ price }) {
  const { total, artisanShare, material, packaging, platformFee } = price;

  const segments = [
    { label: 'Artisan Share', value: artisanShare, color: 'bg-forest' },
    { label: 'Materials', value: material, color: 'bg-terracotta' },
    { label: 'Packaging', value: packaging, color: 'bg-indigo' },
    { label: 'Platform Fee', value: platformFee, color: 'bg-sand' },
  ];

  return (
    <SpotlightCard
      color="rgba(192, 86, 33, 0.14)"
      size={300}
      className="shadow-sm hover:shadow-md transition"
    >
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-ink">
            Transparent Price Breakdown
          </h3>
          <span className="text-sm font-bold text-ink">
            ₹{total.toLocaleString('en-IN')}
          </span>
        </div>

        {/* Stacked bar */}
        <div className="h-3 w-full rounded-full overflow-hidden flex bg-cream">
          {segments.map((seg) => (
            <div
              key={seg.label}
              className={seg.color}
              style={{ width: `${(seg.value / total) * 100}%` }}
              title={`${seg.label}: ₹${seg.value}`}
            />
          ))}
        </div>

        {/* Legend */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          {segments.map((seg) => (
            <div key={seg.label} className="flex items-center gap-1.5">
              <span className={`w-2.5 h-2.5 rounded-full ${seg.color}`} />
              <span className="text-muted">
                {seg.label}: <strong className="text-ink">₹{seg.value}</strong>
              </span>
            </div>
          ))}
        </div>
      </div>
    </SpotlightCard>
  );
}

export default PriceBar;
