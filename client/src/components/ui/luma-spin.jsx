/**
 * LumaSpin — interlocking dual rounded-ring loader adapted from 21st.dev (@theritikk)
 * for MyCraft's JS + Vite + Tailwind terracotta theme.
 * Keyframes live in client/src/index.css (.animate-luma-spin / .animate-luma-delay).
 */
export function LumaSpin({
  className = '',
  colorClass = 'shadow-terracotta',
  label = 'Loading',
}) {
  return (
    <div
      role="status"
      aria-label={label}
      className={`relative w-[65px] aspect-square shrink-0 ${className}`}
    >
      <span
        className={`absolute rounded-[50px] animate-luma-spin shadow-[inset_0_0_0_3px] ${colorClass}`}
      />
      <span
        className={`absolute rounded-[50px] animate-luma-spin animate-luma-delay shadow-[inset_0_0_0_3px] ${colorClass}`}
      />
      <span className="sr-only">{label}</span>
    </div>
  );
}

// Compatibility export matching the 21st.dev snippet
export const Component = LumaSpin;
export default LumaSpin;
