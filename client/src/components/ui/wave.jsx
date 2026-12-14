/**
 * Wave — five bars rising and falling in a wave.
 * Ported from loadsv (Svelte) by Pedro Lunet, MIT licensed,
 * adapted for MyCraft's JS + terracotta theme.
 */
export default function Wave({
  size = 24,
  color = '#C05621',
  duration,
  playState,
  className = '',
  style,
  ...rest
}) {
  return (
    <span
      aria-hidden="true"
      {...rest}
      className={['lsv', 'lsv-wave', className].filter(Boolean).join(' ')}
      style={{
        ...style,
        '--lsv-size': `${size}px`,
        '--_duration':
          duration === undefined
            ? 'var(--lsv-duration, 1000ms)'
            : `${duration}ms`,
        '--_play-state': playState ?? 'var(--lsv-play-state, running)',
        color,
      }}
    >
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} style={{ '--i': i }} />
      ))}
    </span>
  );
}
