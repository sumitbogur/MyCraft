import React, { createContext, useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';

function cn(...inputs) {
  return inputs.filter(Boolean).join(' ');
}

const SidebarContext = createContext(undefined);

export function useSidebar() {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error('useSidebar must be used within a SidebarProvider');
  }
  return context;
}

export function SidebarProvider({
  children,
  open: openProp,
  setOpen: setOpenProp,
  animate = true,
}) {
  const [openState, setOpenState] = useState(false);

  const open = openProp !== undefined ? openProp : openState;
  const setOpen = setOpenProp !== undefined ? setOpenProp : setOpenState;

  return (
    <SidebarContext.Provider value={{ open, setOpen, animate }}>
      {children}
    </SidebarContext.Provider>
  );
}

export function Sidebar({ children, open, setOpen, animate }) {
  return (
    <SidebarProvider open={open} setOpen={setOpen} animate={animate}>
      {children}
    </SidebarProvider>
  );
}

export function SidebarBody(props) {
  return (
    <>
      <DesktopSidebar {...props} />
      <MobileSidebar {...props} />
    </>
  );
}

/**
 * Desktop collapsible rail: stays mounted showing icons at 68px width,
 * expands smoothly on hover to 256px to reveal labels.
 */
export function DesktopSidebar({ className, children, ...props }) {
  const { open, setOpen, animate } = useSidebar();

  return (
    <motion.aside
      className={cn(
        'hidden md:flex md:flex-col shrink-0 rounded-2xl border border-sand bg-white px-2.5 py-4 shadow-sm h-fit sticky top-24 overflow-hidden',
        className
      )}
      initial={false}
      animate={{
        width: animate ? (open ? 256 : 68) : 256,
      }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      {...props}
    >
      {children}
    </motion.aside>
  );
}

/**
 * Mobile drawer header bar (menu toggle -> full-screen slide-in sidebar).
 */
export function MobileSidebar({ className, children, title = 'Menu' }) {
  const { open, setOpen } = useSidebar();

  return (
    <div className="md:hidden w-full">
      <div className="flex items-center justify-between rounded-2xl border border-sand bg-white px-3.5 py-2.5 shadow-sm">
        <span className="font-serif text-sm font-bold text-ink">{title}</span>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-sand bg-cream text-ink hover:border-terracotta transition"
        >
          <Menu className="h-4 w-4" />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ x: '-100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '-100%', opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'fixed inset-0 z-[100] flex flex-col justify-between bg-white p-6 overflow-y-auto',
              className
            )}
            data-lenis-prevent
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="absolute right-5 top-5 z-50 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-sand bg-cream text-ink"
            >
              <X className="h-4 w-4" />
            </button>
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Shared icon+label item for both router links and tab buttons.
 * Icons always remain visible when the desktop rail is collapsed.
 */
export function SidebarItem({
  label,
  icon,
  active = false,
  to,
  onClick,
  danger = false,
  className = '',
}) {
  const { open, setOpen, animate } = useSidebar();

  const classes = cn(
    'group/sidebar relative flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta',
    open || !animate ? 'justify-start' : 'md:justify-center',
    danger
      ? 'text-red-700 hover:bg-red-50'
      : active
      ? 'bg-terracotta text-white shadow-sm'
      : 'text-ink hover:bg-cream hover:text-terracotta',
    className
  );

  const inner = (
    <>
      <span className="flex h-5 w-5 shrink-0 items-center justify-center">
        {icon}
      </span>
      <span
        className={cn(
          'truncate transition-opacity duration-150',
          animate && !open ? 'md:hidden md:opacity-0' : 'inline-block opacity-100'
        )}
      >
        {label}
      </span>
    </>
  );

  if (to) {
    return (
      <Link
        to={to}
        title={label}
        aria-label={label}
        onClick={() => {
          // Only close full-screen mobile drawer; desktop rail stays mounted with icons
          if (typeof window !== 'undefined' && window.innerWidth < 768) {
            setOpen(false);
          }
          onClick?.();
        }}
        className={classes}
      >
        {inner}
      </Link>
    );
  }

  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={() => {
        if (typeof window !== 'undefined' && window.innerWidth < 768) {
          setOpen(false);
        }
        onClick?.();
      }}
      className={classes}
    >
      {inner}
    </button>
  );
}

// Compatibility alias matching the 21st.dev snippet
export function SidebarLink({ link, className, active = false }) {
  return (
    <SidebarItem
      to={link.href}
      label={link.label}
      icon={link.icon}
      active={active}
      className={className}
    />
  );
}
