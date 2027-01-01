import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Home, ShoppingBag, BookOpen, Info, LayoutDashboard, Sparkles, Shield, ShoppingCart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAuthLang } from '../context/AuthLangContext';
import { useCart } from '../context/CartContext';
import LanguageSelector from './auth/LanguageSelector';
import { InteractiveHoverButton } from './ui/interactive-hover-button';
import { TubelightNavBar } from './ui/tubelight-navbar';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { t } = useAuthLang();
  const { cartCount } = useCart();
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
  } else if (user?.role === 'buyer') {
    navItems.push({ name: t.navDashboard, url: '/buyer/dashboard', icon: LayoutDashboard });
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

          {/* Right: Cart, Language Selector & Auth Action */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <Link
              to="/cart"
              aria-label="My Cart"
              title="My Cart"
              className="relative inline-flex items-center gap-1.5 p-2 sm:px-3 sm:py-1.5 rounded-full border border-sand bg-white text-ink hover:text-terracotta hover:border-terracotta/50 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2 shrink-0"
            >
              <ShoppingCart className="w-4 h-4 shrink-0" />
              <span className="hidden xl:inline text-xs font-semibold">Cart</span>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 xl:static min-w-[17px] h-[17px] px-1 rounded-full bg-terracotta text-white text-[10px] font-bold flex items-center justify-center leading-none">
                  {cartCount}
                </span>
              )}
            </Link>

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
