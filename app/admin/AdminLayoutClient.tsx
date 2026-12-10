'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Users,
  ExternalLink, 
  LogOut, 
  Menu, 
  X,
  ShieldCheck,
  Receipt,
  Camera,
  Ruler,
  Mail,
  Calendar,
  Bell,
  Sun,
  Moon,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { useTheme } from '@/lib/theme/ThemeContext';

interface AdminNotifications {
  counts: {
    ordersPending: number;
    bookingsPending: number;
    inquiriesCount: number;
    total: number;
  };
  recentOrders: any[];
  recentBookings: any[];
  recentInquiries: any[];
}

interface AdminLayoutClientProps {
  children: React.ReactNode;
}

export function AdminLayoutClient({ children }: AdminLayoutClientProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<AdminNotifications | null>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (pathname === '/admin/login') return;
    let active = true;
    const loadNotifs = async () => {
      try {
        const res = await fetch('/api/admin/notifications', { cache: 'no-store' });
        const data = await res.json();
        if (active && data.success) {
          setNotifications(data);
        }
      } catch {
        // silent fail
      }
    };
    loadNotifs();
    const interval = setInterval(loadNotifs, 45000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // If on login page, just render children without admin navigation chrome
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
      router.push('/admin/login');
      router.refresh();
    } catch (err) {
      console.error('Logout error:', err);
      router.push('/admin/login');
    }
  };

  const navLinks = [
    {
      name: 'Overview',
      href: '/admin',
      icon: LayoutDashboard,
      active: pathname === '/admin',
    },
    {
      name: 'Orders & Revenue',
      href: '/admin/orders',
      icon: Receipt,
      active: pathname.startsWith('/admin/orders'),
      badge: notifications?.counts.ordersPending || 0,
    },
    {
      name: 'Clients & Measurements',
      href: '/admin/clients',
      icon: Ruler,
      active: pathname.startsWith('/admin/clients'),
      badge: 0,
    },
    {
      name: 'Fittings & Calendar',
      href: '/admin/appointments',
      icon: Calendar,
      active: pathname.startsWith('/admin/appointments'),
      badge: notifications?.counts.bookingsPending || 0,
    },
    {
      name: 'Shop (Shirts & Accessories)',
      href: '/admin/products',
      icon: ShoppingBag,
      active: pathname.startsWith('/admin/products'),
      badge: 0,
    },
    {
      name: 'Lookbook & Gallery',
      href: '/admin/lookbook',
      icon: Camera,
      active: pathname.startsWith('/admin/lookbook'),
      badge: 0,
    },
    {
      name: 'Communications',
      href: '/admin/communications',
      icon: Mail,
      active: pathname.startsWith('/admin/communications'),
      badge: notifications?.counts.inquiriesCount || 0,
    },
    {
      name: 'Atelier Team',
      href: '/admin/team',
      icon: Users,
      active: pathname.startsWith('/admin/team'),
      badge: 0,
    },
  ];

  return (
    <div className="h-screen w-full bg-slate-50 dark:bg-[#0B101D] flex overflow-hidden transition-colors duration-200">
      {/* 1. Permanent Desktop Sidebar (Fixed height, never scrolls with the page) */}
      <aside className="hidden lg:flex flex-col justify-between w-64 flex-shrink-0 bg-brand-navy text-white h-screen border-r border-white/10 z-20 overflow-y-auto">
        <div>
          {/* Brand Header */}
          <div className="p-5 border-b border-white/10 flex items-center space-x-3">
            <div className="relative w-9 h-9 flex-shrink-0">
              <Image
                src="/images/logo-emblem.png"
                alt="Modern Man Kenya"
                fill
                className="object-contain"
              />
            </div>
            <div>
              <h2 className="font-serif font-bold text-sm text-white tracking-wide">
                MODERN MAN
              </h2>
              <p className="text-[10px] text-brand-gold uppercase tracking-luxury font-semibold">
                Atelier Control
              </p>
            </div>
          </div>

          {/* Nav Items */}
          <nav className="p-4 space-y-1.5">
            <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider px-3 mb-2">
              Management
            </div>

            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded text-xs font-semibold uppercase tracking-wider transition-colors ${
                    item.active
                      ? 'bg-brand-gold text-brand-navy shadow-md font-bold'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span className="flex items-center space-x-3 min-w-0">
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{item.name}</span>
                  </span>
                  {item.badge && item.badge > 0 ? (
                    <span
                      className={`ml-2 px-1.5 py-0.5 rounded-full text-[10px] font-extrabold leading-none ${
                        item.active
                          ? 'bg-brand-navy text-brand-gold'
                          : 'bg-brand-gold text-brand-navy'
                      }`}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}

            <div className="pt-4 mt-4 border-t border-white/10 text-[10px] uppercase font-bold text-slate-400 tracking-wider px-3 mb-2">
              Storefront
            </div>

            <Link
              href="/ready-to-wear"
              target="_blank"
              className="flex items-center justify-between px-3.5 py-2.5 rounded text-xs font-medium text-slate-300 hover:bg-white/5 hover:text-white transition-colors"
            >
              <span className="flex items-center space-x-3">
                <ShoppingBag className="w-4 h-4 text-brand-gold flex-shrink-0" />
                <span>Live Ready to Wear</span>
              </span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            </Link>
          </nav>
        </div>

        {/* Footer info & Logout */}
        <div className="p-4 border-t border-white/10 bg-black/20">
          <div className="flex items-center space-x-3 mb-3 px-2">
            <div className="w-8 h-8 rounded-full bg-brand-gold/20 border border-brand-gold/40 flex items-center justify-center font-bold text-brand-gold text-xs">
              MM
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">Modern Man Admin</p>
              <p className="text-[10px] text-slate-400 truncate">Nairobi Atelier</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full py-2 px-3 rounded bg-white/5 hover:bg-red-900/30 text-slate-300 hover:text-red-300 text-xs font-semibold transition-colors flex items-center justify-center space-x-2 border border-white/10"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{loggingOut ? 'Signing out...' : 'Sign Out'}</span>
          </button>
        </div>
      </aside>

      {/* 2. Slide-out Mobile/Tablet Drawer (with true dark backdrop) */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={() => setMobileNavOpen(false)}
          />

          {/* Drawer Panel */}
          <aside className="relative z-10 w-72 max-w-[85vw] bg-brand-navy text-white flex flex-col justify-between min-h-full border-r border-white/10 shadow-2xl p-0 animate-in slide-in-from-left duration-200">
            <div>
              {/* Drawer Header */}
              <div className="p-5 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="relative w-8 h-8 flex-shrink-0">
                    <Image
                      src="/images/logo-emblem.png"
                      alt="Modern Man Kenya"
                      fill
                      className="object-contain"
                    />
                  </div>
                  <div>
                    <h2 className="font-serif font-bold text-sm text-white tracking-wide">
                      MODERN MAN
                    </h2>
                    <p className="text-[10px] text-brand-gold uppercase tracking-luxury font-semibold">
                      Atelier Control
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setMobileNavOpen(false)}
                  className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Nav Items */}
              <nav className="p-4 space-y-1.5">
                <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider px-3 mb-2">
                  Navigation
                </div>

                {navLinks.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setMobileNavOpen(false)}
                      className={`flex items-center space-x-3 px-3.5 py-2.5 rounded text-xs font-semibold uppercase tracking-wider transition-colors ${
                        item.active
                          ? 'bg-brand-gold text-brand-navy shadow-md font-bold'
                          : 'text-slate-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4 flex-shrink-0" />
                      <span>{item.name}</span>
                    </Link>
                  );
                })}

                <div className="pt-4 mt-4 border-t border-white/10 text-[10px] uppercase font-bold text-slate-400 tracking-wider px-3 mb-2">
                  Storefront
                </div>

                <Link
                  href="/ready-to-wear"
                  target="_blank"
                  onClick={() => setMobileNavOpen(false)}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded text-xs font-medium text-slate-300 hover:bg-white/5 hover:text-white transition-colors"
                >
                  <span className="flex items-center space-x-3">
                    <ShoppingBag className="w-4 h-4 text-brand-gold flex-shrink-0" />
                    <span>Live Ready to Wear</span>
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                </Link>
              </nav>
            </div>

            {/* Drawer Sign Out */}
            <div className="p-4 border-t border-white/10 bg-black/20">
              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="w-full py-2.5 px-3 rounded bg-white/5 hover:bg-red-900/30 text-slate-300 hover:text-red-300 text-xs font-semibold transition-colors flex items-center justify-center space-x-2 border border-white/10"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{loggingOut ? 'Signing out...' : 'Sign Out'}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* 3. Main Content Column (Locked h-screen, only main scrolls internally) */}
      <div className="flex-1 flex flex-col h-screen min-w-0 max-w-full overflow-hidden">
        {/* Top Control Bar (Permanently fixed at top) */}
        <header className="flex-shrink-0 bg-brand-navy text-white px-4 sm:px-6 py-3 flex items-center justify-between border-b border-white/10 z-10 shadow-sm w-full">
          <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
            {/* Hamburger Button on small screens */}
            <button
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-1.5 rounded hover:bg-white/10 text-brand-gold transition-colors flex-shrink-0"
              aria-label="Open navigation drawer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2">
              <span className="font-serif font-bold text-xs sm:text-sm tracking-wide text-white">
                MODERN MAN ATELIER
              </span>
              <span className="hidden sm:inline-block text-[10px] text-brand-gold uppercase tracking-luxury font-semibold pl-2 border-l border-white/20">
                Administration Portal
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Notification Bell Dropdown */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 hover:text-brand-gold border border-white/10 transition-colors cursor-pointer"
                title="Atelier Notifications & Communications"
                aria-label="Atelier Notifications"
              >
                <Bell className="w-4 h-4" />
                {(notifications?.counts.total || 0) > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-brand-gold text-brand-navy text-[10px] font-extrabold flex items-center justify-center shadow">
                    {notifications?.counts.total}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-[#131A2C] text-slate-900 dark:text-slate-100 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden z-50">
                  <div className="px-4 py-3 bg-brand-navy text-white flex items-center justify-between border-b border-brand-gold/30">
                    <span className="text-xs font-bold uppercase tracking-wider text-brand-gold">
                      Atelier Live Activity
                    </span>
                    <span className="text-[10px] text-slate-300">
                      {notifications?.counts.ordersPending || 0} orders • {notifications?.counts.bookingsPending || 0} fittings • {notifications?.counts.inquiriesCount || 0} msgs
                    </span>
                  </div>

                  <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                    {(notifications?.recentOrders || []).slice(0, 3).map((ord: any) => (
                      <Link
                        key={ord.id}
                        href="/admin/orders"
                        onClick={() => setNotifOpen(false)}
                        className="flex items-center justify-between px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                      >
                        <div className="min-w-0 pr-2">
                          <div className="font-bold text-brand-navy dark:text-white flex items-center space-x-1.5">
                            {ord.payment_status === 'paid' ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                            ) : (
                              <Clock className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                            )}
                            <span className="truncate">#{ord.order_number} • {ord.customer_name}</span>
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            KES {Number(ord.total_amount_kes || 0).toLocaleString()} • {ord.payment_status}
                          </div>
                        </div>
                        <span className="text-[10px] font-bold uppercase text-brand-gold flex-shrink-0">
                          Order →
                        </span>
                      </Link>
                    ))}

                    {(notifications?.recentBookings || []).slice(0, 2).map((bk: any) => (
                      <Link
                        key={bk.id}
                        href="/admin/appointments"
                        onClick={() => setNotifOpen(false)}
                        className="flex items-center justify-between px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                      >
                        <div className="min-w-0 pr-2">
                          <div className="font-bold text-brand-navy dark:text-white truncate">
                            📅 {bk.client_name} ({bk.fitting_type})
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {bk.appointment_date_iso} at {bk.time_slot}
                          </div>
                        </div>
                        <span className="text-[10px] font-bold uppercase text-blue-600 dark:text-blue-400 flex-shrink-0">
                          Fitting →
                        </span>
                      </Link>
                    ))}

                    {(notifications?.recentInquiries || []).slice(0, 3).map((inq: any) => (
                      <Link
                        key={inq.id}
                        href="/admin/communications"
                        onClick={() => setNotifOpen(false)}
                        className="flex items-center justify-between px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                      >
                        <div className="min-w-0 pr-2">
                          <div className="font-bold text-brand-navy dark:text-white truncate">
                            ✉️ {inq.full_name || inq.email}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {inq.message || inq.inquiry_type || 'Client inquiry'}
                          </div>
                        </div>
                        <span className="text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-400 flex-shrink-0">
                          Reply →
                        </span>
                      </Link>
                    ))}

                    {(!notifications ||
                      (notifications.recentOrders.length === 0 &&
                        notifications.recentBookings.length === 0 &&
                        notifications.recentInquiries.length === 0)) && (
                      <div className="px-4 py-6 text-center text-slate-400">
                        No recent notifications
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Light / Dark Mode Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 hover:text-brand-gold border border-white/10 transition-colors cursor-pointer"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle Light or Dark Mode"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-brand-gold" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            <Link
              href="/ready-to-wear"
              target="_blank"
              className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded bg-white/5 hover:bg-white/10 text-brand-gold text-xs font-semibold border border-brand-gold/30 transition-colors"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>View Store</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </Link>

            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="px-3 py-1.5 rounded bg-white/5 hover:bg-red-950/40 text-slate-300 hover:text-red-300 text-xs font-semibold border border-white/10 transition-colors flex items-center space-x-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 min-w-0 max-w-full overflow-x-hidden overflow-y-auto bg-slate-50 dark:bg-[#0B101D] text-slate-900 dark:text-slate-100 transition-colors duration-200">
          {children}
        </main>
      </div>
    </div>
  );
}
