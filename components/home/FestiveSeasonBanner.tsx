'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Gift, ArrowRight, X } from 'lucide-react';

export const FestiveSeasonBanner: React.FC = () => {
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    try {
      const isDismissed = sessionStorage.getItem('mmk_festive_banner_dismissed');
      if (!isDismissed) {
        setDismissed(false);
      }
    } catch {
      setDismissed(false);
    }
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem('mmk_festive_banner_dismissed', 'true');
    } catch {
      // Ignore sessionStorage errors
    }
  };

  if (dismissed) {
    return null;
  }

  return (
    <aside
      aria-label="Festive Season & New Year Atelier"
      className="relative z-30 bg-gradient-to-r from-[#080d1d] via-[#0F1733] to-[#080d1d] text-white border-b border-brand-gold/40 shadow-md"
    >
      {/* Subtle Champagne Gold Accent Line */}
      <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-brand-gold to-transparent opacity-85" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-3.5">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-3 lg:gap-6">
          {/* Left: Festive Badge & Message */}
          <div className="flex items-center space-x-3 text-center lg:text-left">
            <div className="hidden sm:flex flex-shrink-0 w-9 h-9 rounded-full bg-brand-gold/15 border border-brand-gold/35 items-center justify-center text-brand-gold">
              <Gift className="w-4 h-4" />
            </div>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
              <span className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-[10px] sm:text-xs font-extrabold uppercase tracking-widest bg-brand-gold/15 text-brand-gold border border-brand-gold/40">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-gold inline-block" />
                <span>Festive Season &amp; New Year Atelier</span>
              </span>
              <span className="text-xs sm:text-sm text-slate-200 font-light">
                Complimentary Same-Day Nairobi Delivery on Luxury Gifts, Timepieces, Fragrances &amp; Official Shirts.
              </span>
            </div>
          </div>

          {/* Right: CTAs + Dismiss */}
          <div className="flex items-center space-x-2.5 flex-shrink-0">
            <Link
              href="/ready-to-wear"
              className="px-3.5 py-1.5 rounded-md bg-brand-gold hover:bg-brand-gold-light text-brand-navy font-bold text-xs uppercase tracking-wider transition-all shadow-sm inline-flex items-center space-x-1.5"
            >
              <span>Shop Holiday Gifts</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <Link
              href="/services/gift-vouchers"
              className="px-3.5 py-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold text-xs uppercase tracking-wider transition-all"
            >
              Gift Vouchers
            </Link>

            <button
              type="button"
              onClick={handleDismiss}
              className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Dismiss festive banner"
              title="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
