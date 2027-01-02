import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';

function cn(...inputs) {
  return inputs.filter(Boolean).join(' ');
}

/**
 * Reusable OrderConfirmationCard adapted from 21st.dev (@kavikatiyar)
 * for MyCraft's JS + Tailwind cream/terracotta/forest theme.
 */
export function OrderConfirmationCard({
  orderId,
  paymentMethod,
  dateTime,
  totalAmount,
  onGoToAccount,
  title = 'Your order has been successfully submitted',
  buttonText = 'Go to my account',
  labels = {
    orderId: 'Order ID',
    paymentMethod: 'Payment Method',
    dateTime: 'Date & Time',
    total: 'Total',
  },
  icon = <CheckCircle2 className="h-12 w-12 text-forest" />,
  className,
}) {
  const details = [
    { label: labels.orderId || 'Order ID', value: orderId },
    { label: labels.paymentMethod || 'Payment Method', value: paymentMethod },
    { label: labels.dateTime || 'Date & Time', value: dateTime },
    { label: labels.total || 'Total', value: totalAmount, isBold: true },
  ];

  const containerVariants = {
    hidden: { opacity: 0, scale: 0.96 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.35,
        ease: [0.22, 1, 0.36, 1],
        staggerChildren: 0.08,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 14 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: 'spring', stiffness: 160, damping: 20 },
    },
  };

  return (
    <AnimatePresence>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        aria-live="polite"
        className={cn(
          'w-full max-w-md rounded-3xl border border-sand bg-white text-ink shadow-sm p-6 sm:p-8',
          className
        )}
      >
        <div className="flex flex-col items-center space-y-5 text-center">
          <motion.div variants={itemVariants}>{icon}</motion.div>

          <motion.h2
            variants={itemVariants}
            className="font-serif text-2xl font-bold text-ink leading-snug"
          >
            {title}
          </motion.h2>

          <motion.div variants={itemVariants} className="w-full space-y-3.5 pt-2">
            {details.map((item, index) => (
              <div
                key={item.label}
                className={cn(
                  'flex items-center justify-between gap-4 border-b border-sand pb-3.5 text-sm text-muted',
                  index === details.length - 1 && 'border-none pb-0',
                  item.isBold && 'font-bold text-ink'
                )}
              >
                <span className="shrink-0">{item.label}</span>
                <span className={cn('text-right truncate', item.isBold && 'text-lg')}>
                  {item.value}
                </span>
              </div>
            ))}
          </motion.div>

          <motion.div variants={itemVariants} className="w-full pt-2">
            <button
              type="button"
              onClick={onGoToAccount}
              className="w-full py-3 px-6 rounded-full bg-terracotta text-white text-sm font-semibold hover:opacity-90 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2"
            >
              {buttonText}
            </button>
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

export default OrderConfirmationCard;
