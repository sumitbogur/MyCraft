/**
 * Large role-selection card matching the warm MyCraft aesthetic.
 * Supports 'terracotta' (Artisan) and 'neutral' (Customer) accent variants.
 */
function RoleCard({
  image,
  imageAlt,
  title,
  description,
  secondaryText,
  variant = 'neutral',
  onClick,
}) {
  const isAccent = variant === 'terracotta';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group w-full max-w-[480px] mx-auto text-left rounded-2xl overflow-hidden border transition-all duration-200 flex flex-col bg-white ${
        isAccent
          ? 'border-terracotta/50 hover:border-terracotta hover:shadow-md'
          : 'border-sand hover:border-muted/60 hover:shadow-md'
      }`}
    >
      {/* Large landscape photograph with subtle zoom on hover */}
      <div className="aspect-[16/10] w-full overflow-hidden bg-sand/40">
        <img
          src={image}
          alt={imageAlt}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>

      {/* Card body with circular arrow button on the right */}
      <div
        className={`p-5 sm:p-6 flex items-center justify-between gap-4 flex-1 ${
          isAccent ? 'bg-terracotta/[0.04]' : 'bg-white'
        }`}
      >
        <div className="space-y-1">
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-ink">
            {title}
          </h2>
          <p className="text-sm text-muted">{description}</p>
          <p
            className={`text-xs font-medium pt-0.5 ${
              isAccent ? 'text-terracotta' : 'text-muted'
            }`}
          >
            {secondaryText}
          </p>
        </div>

        <span
          aria-hidden="true"
          className={`w-11 h-11 rounded-full shrink-0 flex items-center justify-center border transition-all duration-200 ${
            isAccent
              ? 'bg-terracotta text-white border-terracotta group-hover:translate-x-1 group-hover:bg-terracotta-dark'
              : 'bg-cream text-ink border-sand group-hover:translate-x-1 group-hover:bg-ink group-hover:text-white group-hover:border-ink'
          }`}
        >
          →
        </span>
      </div>
    </button>
  );
}

export default RoleCard;
