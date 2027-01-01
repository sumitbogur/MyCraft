import React from 'react';
import { motion } from 'motion/react';
import { Link, useLocation } from 'react-router-dom';

function cn(...inputs) {
  return inputs.filter(Boolean).join(' ');
}

export function TubelightNavBar({ items, className, layoutId = 'tubelight-lamp', isDock = false }) {
  const location = useLocation();

  return (
    <div className={cn('relative z-10 max-w-full', className)}>
      <div className="flex items-center gap-0.5 sm:gap-1.5 bg-white/95 border border-sand py-1 px-1.5 rounded-full shadow-sm overflow-x-auto no-scrollbar max-w-full">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.url === '/'
              ? location.pathname === '/'
              : location.pathname === item.url || location.pathname.startsWith(`${item.url}/`);

          return (
            <Link
              key={item.url}
              to={item.url}
              title={item.name}
              aria-label={item.name}
              className={cn(
                'relative cursor-pointer font-semibold rounded-full transition-colors min-w-[40px] sm:min-w-[44px] min-h-[40px] flex items-center justify-center gap-1.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta',
                isDock
                  ? 'text-xs px-3 sm:px-4 py-2'
                  : 'text-xs xl:text-sm px-3 xl:px-4 py-2',
                'text-charcoal/80 hover:text-terracotta',
                isActive && 'bg-sand/65 text-terracotta'
              )}
            >
              {isDock ? (
                <>
                  <Icon size={18} strokeWidth={2.2} className="shrink-0" />
                  <span className="hidden sm:inline whitespace-nowrap">{item.name}</span>
                </>
              ) : (
                <span className="whitespace-nowrap">{item.name}</span>
              )}

              {isActive && (
                <motion.div
                  layoutId={layoutId}
                  className="absolute inset-0 w-full bg-terracotta/10 rounded-full -z-10"
                  initial={false}
                  transition={{
                    type: 'spring',
                    stiffness: 300,
                    damping: 30,
                  }}
                >
                  <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-8 h-1 bg-terracotta rounded-t-full">
                    <div className="absolute w-10 h-3 bg-terracotta/20 rounded-full -top-1 -left-1" />
                  </div>
                </motion.div>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default TubelightNavBar;
