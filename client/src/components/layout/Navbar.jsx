import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Home, ShoppingBag, BookOpen, Info, LayoutDashboard, Sparkles, Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAuthLang } from '../../context/AuthLangContext';
import LanguageSelector from '../features/auth/LanguageSelector';
import ShoppingCartDrawer from '../features/cart/ShoppingCartDrawer';
import { InteractiveHoverButton } from '../ui/interactive-hover-button';
import { TubelightNavBar } from '../ui/tubelight-navbar';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { t } = useAuthLang();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItems = [
    { name: t.navHome, url: '/', icon: Home },
    { name: t.navShopOnly, url: '/shop', icon: ShoppingBag },
    { name: t.navShop, url: '/craft-stories', icon: BookOpen },
    { name: t.navAbout, url: '/about', icon: Info },
  ];

  if (user?.role === 'artisan') {
    navItems.push(
      { name: t.navDashboard, url: '/artisan/dashboard', icon: LayoutDashboard },
      { name: t.navStudio, url: '/studio', icon: Sparkles }
    );
  } else if (user?.role === 'customer') {
    navItems.push({ name: t.navDashboard, url: '/customer/dashboard', icon: LayoutDashboard });
  } else if (user?.role === 'admin') {
    navItems.push({ name: t.navAdmin, url: '/admin', icon: Shield });
  }

  return (
    <>
      <header className="sticky top-0 z-50 bg-cream/95 border-b border-sand">
        <div className="max-w-7xl mx-auto px-2.5 sm:px-5 lg:px-8 h-14 sm:h-18 lg:h-20 flex items-center justify-between gap-1.5 sm:gap-3">
          {/* Left: Brand Logo & Tagline */}
          <Link to="/" className="flex items-center gap-2 sm:gap-2.5 shrink-0 group min-w-0">
            <img
              src="/images/mycraft-logo.webp"
              alt="MyCraft Logo"
              width={56}
              height={56}
              decoding="async"
              className="w-9 h-9 sm:w-12 sm:h-12 lg:w-14 lg:h-14 rounded-full object-cover border border-sand shadow-sm transition-transform duration-300 group-hover:scale-105 shrink-0"
            />
            <div className="hidden sm:flex flex-col min-w-0">
              <span className="font-display text-xl lg:text-2xl font-bold text-ink tracking-tight leading-none truncate">
                MyCraft
              </span>
              <span className="hidden xl:block text-[11px] uppercase tracking-[0.14em] text-terracotta font-semibold mt-0.5 whitespace-nowrap">
                {t.brandTagline}
              </span>
            </div>
          </Link>

          {/* Center (Desktop lg+): Tubelight Pill Navigation */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center justify-center min-w-0">
            <TubelightNavBar items={navItems} layoutId="tubelight-lamp-desktop" />
          </nav>

          {/* Right: Cart Drawer, Language Selector & Auth Action */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <ShoppingCartDrawer />

            <LanguageSelector />
            {user ? (
              <InteractiveHoverButton
                text={t.navLogout}
                onClick={handleLogout}
                className="border-sand bg-white text-charcoal text-[11px] sm:text-xs lg:text-sm px-2.5 sm:px-4 py-1.5 sm:py-2 min-w-0 shrink-0"
              />
            ) : (
              <InteractiveHoverButton
                text={t.navLogin}
                onClick={() => navigate('/auth/role-selection')}
                className="border-terracotta/40 bg-white text-terracotta text-[11px] sm:text-xs lg:text-sm px-2.5 sm:px-4 py-1.5 sm:py-2 min-w-0 shrink-0"
              />
            )}
          </div>
        </div>
      </header>

      {/* Bottom Dock (Mobile & Tablet <lg): Tubelight Pill Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-1rem)]"
      >
        <TubelightNavBar items={navItems} layoutId="tubelight-lamp-mobile" isDock />
      </nav>
    </>
  );
}
