import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Home, ShoppingBag, BookOpen, Info, LayoutDashboard, Sparkles, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAuthLang } from '../context/AuthLangContext';
import LanguageSelector from './auth/LanguageSelector';
import { InteractiveHoverButton } from './ui/interactive-hover-button';
import { TubelightNavBar } from './ui/tubelight-navbar';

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
  } else if (user?.role === 'buyer') {
    navItems.push({ name: t.navDashboard, url: '/buyer/dashboard', icon: LayoutDashboard });
  } else if (user?.role === 'admin') {
    navItems.push({ name: t.navAdmin, url: '/admin', icon: Shield });
  }

  return (
    <>
      <header className="sticky top-0 z-50 bg-cream/95 border-b border-sand">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-3">
          {/* Left: Brand Logo & Tagline */}
          <Link to="/" className="flex items-center gap-2.5 sm:gap-3 shrink-0 group">
            <img
              src="/images/mycraft-logo.webp"
              alt="MyCraft Logo"
              width={56}
              height={56}
              decoding="async"
              className="w-11 h-11 sm:w-14 sm:h-14 rounded-full object-cover border border-sand shadow-sm transition-transform duration-300 group-hover:scale-105"
            />
            <div className="hidden sm:flex flex-col">
              <span className="font-display text-2xl font-bold text-ink tracking-tight leading-none">
                MyCraft
              </span>
              <span className="text-[11px] uppercase tracking-[0.14em] text-terracotta font-semibold mt-0.5">
                {t.brandTagline}
              </span>
            </div>
          </Link>

          {/* Center (Desktop): Tubelight Pill Navigation */}
          <nav aria-label="Main navigation" className="hidden md:flex items-center justify-center">
            <TubelightNavBar items={navItems} layoutId="tubelight-lamp-desktop" />
          </nav>

          {/* Right: Language Selector & Auth Action */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <LanguageSelector />
            {user ? (
              <InteractiveHoverButton
                text={t.navLogout}
                onClick={handleLogout}
                className="border-sand bg-white text-charcoal text-xs sm:text-sm w-20 sm:w-28"
              />
            ) : (
              <InteractiveHoverButton
                text={t.navLogin}
                onClick={() => navigate('/auth/role-selection')}
                className="border-terracotta/40 bg-white text-terracotta text-xs sm:text-sm w-20 sm:w-28"
              />
            )}
          </div>
        </div>
      </header>

      {/* Bottom Dock (Mobile): Tubelight Pill Navigation */}
      <nav aria-label="Mobile navigation" className="md:hidden fixed bottom-3 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-1rem)]">
        <TubelightNavBar items={navItems} layoutId="tubelight-lamp-mobile" />
      </nav>
    </>
  );
}
