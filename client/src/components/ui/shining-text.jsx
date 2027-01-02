import { motion } from 'motion/react';

/**
 * ShiningText — animated shimmer text adapted from 21st.dev (@preetsuthar17)
 * for MyCraft's warm cream/terracotta AI Studio theme.
 */
export function ShiningText({
  text,
  className = '',
  variant = 'terracotta',
}) {
  const gradientClass =
    variant === 'light'
      ? 'bg-[linear-gradient(110deg,rgba(255,255,255,0.65),35%,#ffffff,50%,rgba(255,255,255,0.65),75%,rgba(255,255,255,0.65))]'
      : 'bg-[linear-gradient(110deg,#7B341E,35%,#E0A526,50%,#C05621,70%,#7B341E)]';

  return (
    <motion.span
      className={`inline-block bg-[length:200%_100%] bg-clip-text font-medium text-transparent ${gradientClass} ${className}`}
      initial={{ backgroundPosition: '200% 0' }}
      animate={{ backgroundPosition: '-200% 0' }}
      transition={{
        repeat: Infinity,
        duration: 2,
        ease: 'linear',
      }}
    >
      {text}
    </motion.span>
  );
}

export default ShiningText;
