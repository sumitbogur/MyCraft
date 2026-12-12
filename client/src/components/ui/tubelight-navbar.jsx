import React from 'react';
import { motion } from 'motion/react';
import { Link, useLocation } from 'react-router-dom';

function cn(...inputs) {
  return inputs.filter(Boolean).join(' ');
}

export function TubelightNavBar({ items, className, layoutId = 'tubelight-lamp' }) {
  const location = useLocation();

  return (
    <div className={cn('relative z-10', className)}>
      <div className="flex items-center gap-1 sm:gap-2 bg-white/95 border border-sand backdrop-blur-lg py-1 px-1.5 rounded-full shadow-md md:shadow-sm">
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
                'relative cursor-pointer text-sm font-semibold px-3.5 md:px-4 lg:px-5 py-2 rounded-full transition-colors min-w-[44px] flex items-center justify-center',
                'text-charcoal/80 hover:text-terracotta',
                isActive && 'bg-sand/65 text-terracotta'
              )}
            >
              <span className="hidden md:inline whitespace-nowrap">{item.name}</span>
              <span className="md:hidden flex items-center justify-center">
                <Icon size={18} strokeWidth={2.2} />
              </span>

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
                    <div className="absolute w-12 h-6 bg-terracotta/25 rounded-full blur-md -top-2 -left-2" />
                    <div className="absolute w-8 h-6 bg-terracotta/25 rounded-full blur-md -top-1" />
                    <div className="absolute w-4 h-4 bg-terracotta/25 rounded-full blur-sm top-0 left-2" />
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
