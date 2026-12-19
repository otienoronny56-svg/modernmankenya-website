'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { 
  ShoppingBag, 
  Search, 
  Menu, 
  X, 
  ChevronDown, 
  Calendar,
  Sparkles,
  MapPin,
  Phone,
  User,
  LogOut,
  Sun,
  Moon
} from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { useAuth } from '@/lib/auth/AuthContext';
import { useTheme } from '@/lib/theme/ThemeContext';
import { CountryCurrencySelector } from './CountryCurrencySelector';

interface HeaderProps {
  onOpenSearch?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSearch }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSectionOpen, setMobileSectionOpen] = useState<string | null>(null);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const pathname = usePathname();
  const { toggleCart, getTotalCount } = useCartStore();
  const { user, profile, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setActiveDropdown(null);
  }, [pathname]);

  const totalCartCount = mounted ? getTotalCount() : 0;

  const occasionLinks = [
    { name: 'All Occasions', href: '/occasions' },
    { name: 'Executive Wear', href: '/occasions/executive-wear' },
    { name: 'Black Tie & Wedding', href: '/occasions/black-tie-wedding' },
    { name: 'African Wear', href: '/occasions/african-wear' },
    { name: 'Smart Casual & Blazers', href: '/gallery?category=smart-casual' },
    { name: 'Shirts & Accessories Shop', href: '/ready-to-wear?category=accessories' },
    { name: 'Kaftans & Agbada', href: '/gallery?category=kaftan-agbada' },
    { name: 'Modern Woman', href: '/gallery?category=modern-women' },
    { name: 'Modern Kids', href: '/gallery?category=modern-kids' },
  ];

  return (
    <>
      {/* Main Luxury Header - Thinner, Minimalist & Subtle Grey-White Tone */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          isScrolled
            ? 'bg-[#f4f4f5]/95 dark:bg-[#0c101c]/95 backdrop-blur-md shadow-sm py-1.5 sm:py-2 border-b border-slate-300/80 dark:border-slate-800'
            : 'bg-[#f7f7f8] dark:bg-[#0c101c] py-2 sm:py-2.5 border-b border-slate-200 dark:border-slate-800'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          
          {/* Brand Logo - Full Luxury Emblem & Wordmark */}
          <Link
            href="/"
            className="flex items-center group flex-shrink-0 transition-transform duration-200 hover:opacity-95 py-1"
            aria-label="Modern Man Kenya Home"
          >
            <div className="relative h-12 w-16 sm:h-14 sm:w-20 md:h-16 md:w-24 flex-shrink-0 transition-transform duration-300 group-hover:scale-105">
              {/* Festive Santa Hat Perched on the Brand Emblem */}
              <svg
                viewBox="0 0 64 48"
                aria-hidden="true"
                className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 -rotate-12 w-7 h-5 sm:w-8 sm:h-6 md:w-9 md:h-7 z-10 drop-shadow-sm"
              >
                {/* Crimson Velvet Cap */}
                <path
                  d="M12 34 C14 14, 30 6, 48 12 C42 15, 38 22, 39 34 Z"
                  fill="#B91C1C"
                />
                {/* Subtle Highlight */}
                <path
                  d="M17 31 C19 18, 29 11, 41 13 C34 15, 28 21, 27 31 Z"
                  fill="#DC2626"
                  opacity="0.7"
                />
                {/* Cream Fur Brim */}
                <rect x="8" y="31" width="35" height="9" rx="4.5" fill="#FFFDF7" stroke="#E2E8F0" strokeWidth="1" />
                {/* Fluffy Pom-Pom */}
                <circle cx="50" cy="14" r="5.5" fill="#FFFDF7" stroke="#C5A059" strokeWidth="1.2" />
              </svg>
              <Image
                src="/images/logo-full.png"
                alt="Modern Man Kenya - Opulence • Simplicity • Class"
                fill
                sizes="(max-width: 640px) 64px, 96px"
                className="object-contain"
                priority
              />
            </div>
          </Link>

          {/* Desktop Navigation Links - Ultra-Clean, Minimal & Spacious */}
          <nav className="hidden lg:flex items-center space-x-8 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200">
            
            {/* Gallery Direct Link */}
            <Link
              href="/gallery"
              className={`py-2 transition-colors font-medium text-xs sm:text-sm ${
                pathname === '/gallery' 
                  ? 'text-brand-navy dark:text-brand-gold font-semibold' 
                  : 'text-slate-700 dark:text-slate-200 hover:text-brand-gold dark:hover:text-brand-gold'
              }`}
            >
              Gallery
            </Link>

            {/* The Craft Direct Link */}
            <Link
              href="/the-craft"
              className="py-2 text-slate-700 dark:text-slate-200 hover:text-brand-navy dark:hover:text-brand-gold transition-colors font-medium text-xs sm:text-sm"
            >
              The Craft
            </Link>

            {/* Occasions Dropdown */}
            <div
              className="relative py-2 group"
              onMouseEnter={() => setActiveDropdown('occasions')}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <button 
                className={`flex items-center space-x-1.5 transition-all duration-200 font-medium ${
                  activeDropdown === 'occasions' 
                    ? 'text-brand-navy dark:text-brand-gold font-semibold' 
                    : 'text-slate-700 dark:text-slate-200 hover:text-brand-gold'
                }`}
              >
                <span>Occasions</span>
                <ChevronDown className={`w-3.5 h-3.5 text-brand-gold transition-transform duration-300 ${
                  activeDropdown === 'occasions' ? 'rotate-180 text-brand-navy dark:text-brand-gold' : ''
                }`} />
              </button>

              {activeDropdown === 'occasions' && (
                <div className="absolute top-full left-0 w-64 pt-2 z-50">
                  <div className="rounded-xl shadow-2xl border p-2.5 transform origin-top transition-all duration-200 animate-in fade-in zoom-in-95 slide-in-from-top-2 bg-white dark:bg-[#121622] text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700/80 shadow-black/25">
                    <div className="px-3 py-2 mb-1.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 rounded-lg flex items-center justify-between">
                      <span className="text-[10px] uppercase tracking-[0.18em] font-extrabold text-amber-800 dark:text-brand-gold">Curated Dress Codes</span>
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-600 dark:bg-brand-gold animate-pulse" />
                    </div>
                    <div className="space-y-0.5">
                      {occasionLinks.map((item) => (
                        <Link
                          key={item.name}
                          href={item.href}
                          onClick={() => setActiveDropdown(null)}
                          className="group/item flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold transition-all duration-150 text-slate-800 dark:text-slate-200 hover:text-brand-navy dark:hover:text-brand-gold hover:bg-slate-100 dark:hover:bg-slate-800/80"
                        >
                          <span className="group-hover/item:translate-x-1 transition-transform duration-150">
                            {item.name}
                          </span>
                          <span className="opacity-0 group-hover/item:opacity-100 text-amber-600 dark:text-brand-gold transition-opacity duration-150 text-xs font-bold">
                            →
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* About Direct Link */}
            <Link
              href="/about"
              className="py-2 text-slate-700 dark:text-slate-200 hover:text-brand-navy dark:hover:text-brand-gold transition-colors font-medium text-xs sm:text-sm"
            >
              About
            </Link>
          </nav>

          {/* Right Action Icons, Currency Selector & Compact Appointment CTA */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            
            {/* Search Trigger */}
            <button
              onClick={onOpenSearch}
              className="p-1.5 text-slate-600 hover:text-brand-navy dark:text-slate-300 dark:hover:text-brand-gold transition-colors"
              aria-label="Search"
            >
              <Search className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
            </button>

            {/* Cart Trigger */}
            <button
              onClick={() => toggleCart(true)}
              className="relative p-1.5 text-slate-600 hover:text-brand-navy dark:text-slate-300 dark:hover:text-brand-gold transition-colors"
              aria-label="View Cart"
            >
              <ShoppingBag className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
              {totalCartCount > 0 && (
                <span className="absolute 0 top-0 right-0 w-4 h-4 bg-brand-gold text-brand-navy text-[9px] font-bold rounded-full flex items-center justify-center shadow">
                  {totalCartCount}
                </span>
              )}
            </button>

            {/* Theme Toggle (Light / Dark Mode) */}
            <button
              onClick={toggleTheme}
              className="p-1.5 text-slate-600 hover:text-brand-gold dark:text-slate-300 dark:hover:text-brand-gold transition-colors focus:outline-none"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle Light and Dark Mode"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-brand-gold" />
              ) : (
                <Moon className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-slate-600 hover:text-brand-navy" />
              )}
            </button>

            {/* Country & Currency Selector */}
            <div className="hidden md:flex items-center pl-2 border-l border-slate-200 dark:border-stone-800">
              <CountryCurrencySelector theme={theme} />
            </div>

            {/* Clear, Visible Log In / Sign In Button (Top Right) */}
            {user ? (
              <div className="flex items-center space-x-1 sm:space-x-2 pl-1.5 sm:pl-2 border-l border-slate-200 dark:border-stone-800">
                <Link
                  href="/account"
                  className="inline-flex items-center space-x-1 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-bold text-brand-navy bg-brand-gold/15 hover:bg-brand-navy hover:text-brand-gold transition-all border border-brand-gold/40 shadow-xs group"
                  title="Client Dashboard & Measurements"
                >
                  <User className="w-3.5 h-3.5 text-brand-navy group-hover:text-brand-gold transition-colors" />
                  <span className="hidden sm:inline truncate max-w-[100px] sm:max-w-[120px]">
                    {profile?.fullName?.split(' ')[0] || 'Dashboard'}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={signOut}
                  className="hidden sm:flex px-2 py-1 text-xs text-stone-500 hover:text-red-600 transition-colors cursor-pointer font-medium hover:underline items-center space-x-1"
                  title="Sign Out"
                >
                  <LogOut className="w-3.5 h-3.5 text-stone-400" />
                  <span className="hidden xl:inline">Log Out</span>
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center space-x-1 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-bold text-brand-navy dark:text-brand-gold bg-stone-100 dark:bg-slate-800/80 hover:bg-brand-navy hover:text-brand-gold dark:hover:bg-brand-gold dark:hover:text-brand-navy transition-all border border-stone-200 dark:border-slate-700 shadow-xs hover:border-brand-gold/40"
                title="Log In / Sign In"
              >
                <User className="w-3.5 h-3.5 text-brand-gold" />
                <span className="hidden sm:inline">Log In</span>
              </Link>
            )}

            {/* Sleek, Compact Appointment CTA Button */}
            <Link
              href="/book-appointment"
              className="hidden sm:inline-flex items-center space-x-1 px-3 py-1.5 rounded-full border border-brand-gold bg-brand-gold/10 hover:bg-brand-gold hover:text-brand-navy text-brand-navy dark:text-brand-gold font-semibold uppercase tracking-wider text-[10px] transition-all"
            >
              <Calendar className="w-3 h-3 text-brand-gold hover:text-brand-navy" />
              <span>Book Appointment</span>
            </Link>

            {/* Mobile Hamburger Menu */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-1.5 text-slate-700 dark:text-slate-300 hover:text-brand-navy dark:hover:text-brand-gold transition-colors"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 text-brand-gold" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121727] px-4 pt-3 pb-6 space-y-3 shadow-xl animate-in slide-in-from-top-2 duration-200">
            
            {/* Country Selector in Mobile */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Select Region &amp; Currency:</span>
              <CountryCurrencySelector theme={theme} />
            </div>

            {/* Appearance / Theme Selector in Mobile */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Appearance:</span>
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-brand-navy dark:text-brand-gold border border-slate-200 dark:border-slate-700 transition-colors"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-brand-gold" />
                    <span>Light Mode</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-slate-700" />
                    <span>Dark Mode</span>
                  </>
                )}
              </button>
            </div>

            {/* Gallery Direct Link */}
            <Link
              href="/gallery"
              className="block py-2 text-sm font-semibold text-brand-navy dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 hover:text-brand-gold dark:hover:text-brand-gold"
            >
              Gallery
            </Link>

            {/* The Craft Direct Link */}
            <Link
              href="/the-craft"
              className="block py-2 text-sm font-semibold text-brand-navy dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 hover:text-brand-gold dark:hover:text-brand-gold"
            >
              The Craft
            </Link>

            {/* Accordion: Occasions */}
            <div className="border-b border-slate-100 dark:border-slate-800 pb-2">
              <button
                onClick={() => setMobileSectionOpen(mobileSectionOpen === 'occasions' ? null : 'occasions')}
                className="w-full flex items-center justify-between py-2 text-left font-semibold text-sm text-brand-navy dark:text-slate-100"
              >
                <span>Occasions</span>
                <ChevronDown className={`w-4 h-4 text-brand-gold transition-transform duration-200 ${mobileSectionOpen === 'occasions' ? 'rotate-180' : ''}`} />
              </button>

              {mobileSectionOpen === 'occasions' && (
                <div className="pl-3 py-1 space-y-1.5 border-l-2 border-brand-gold/40">
                  {occasionLinks.map((item) => (
                    <Link
                      key={item.name}
                      href={item.href}
                      className="block py-1 text-xs text-slate-600 dark:text-slate-300 hover:text-brand-gold dark:hover:text-brand-gold"
                    >
                      {item.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              href="/about"
              className="block py-2 text-sm font-semibold text-brand-navy dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 hover:text-brand-gold"
            >
              About
            </Link>

            <Link
              href="/reviews"
              className="block py-2 text-sm font-semibold text-brand-navy dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 hover:text-brand-gold"
            >
              Client Reviews
            </Link>

            <Link
              href="/journal"
              className="block py-2 text-sm font-semibold text-brand-navy dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 hover:text-brand-gold"
            >
              The Journal
            </Link>

            {/* Mobile Account Section */}
            <div className="border-b border-slate-100 dark:border-slate-800 py-2.5">
              {user ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-brand-navy dark:text-slate-200">
                    <span>Hi, {profile?.fullName || user.email}</span>
                    <button
                      type="button"
                      onClick={signOut}
                      className="text-stone-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 text-xs flex items-center space-x-1 cursor-pointer font-medium"
                    >
                      <LogOut className="w-3.5 h-3.5 text-stone-400 dark:text-slate-400" />
                      <span>Log Out</span>
                    </button>
                  </div>
                  <Link
                    href="/account"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center space-x-2 w-full py-2 px-3 rounded-lg bg-brand-navy dark:bg-slate-800 text-brand-gold text-xs font-bold hover:bg-slate-900 dark:hover:bg-slate-700 transition-colors shadow-xs"
                  >
                    <User className="w-3.5 h-3.5 text-brand-gold" />
                    <span>Client Dashboard & Measurements</span>
                  </Link>
                </div>
              ) : (
                <div className="flex items-center justify-between text-xs font-semibold">
                  <Link
                    href="/login"
                    className="flex items-center space-x-1.5 text-brand-navy dark:text-slate-200 hover:text-brand-gold py-1"
                  >
                    <User className="w-4 h-4 text-brand-gold" />
                    <span>Log In</span>
                  </Link>
                  <Link
                    href="/login?mode=signup"
                    className="text-brand-gold hover:underline py-1"
                  >
                    Join / Register &rarr;
                  </Link>
                </div>
              )}
            </div>

            <div className="pt-2">
              <Link
                href="/book-appointment"
                className="w-full flex items-center justify-center space-x-2 py-2.5 rounded bg-brand-gold text-brand-navy font-bold uppercase tracking-wider text-xs shadow-sm"
              >
                <Calendar className="w-4 h-4" />
                <span>Book Appointment</span>
              </Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
};
