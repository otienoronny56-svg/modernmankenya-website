'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { X, Clock, Calendar, MapPin, Phone, ArrowRight } from 'lucide-react';

const STORAGE_KEY = 'mmk_festive_programme_2026_seen';

const PROGRAMME_ROWS = [
  {
    dates: '24th Dec',
    status: 'Open till 12:00 PM',
    tone: 'amber' as const,
  },
  {
    dates: '25th, 26th, 27th & 28th Dec',
    status: 'Closed',
    tone: 'closed' as const,
  },
  {
    dates: '29th, 30th & 31st Dec',
    status: 'Open',
    tone: 'open' as const,
  },
];

export const FestiveProgrammeModal: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Auto-expire after December 31, 2026
    const now = new Date();
    const expiry = new Date('2027-01-01T00:00:00+03:00');
    if (now >= expiry) return;

    try {
      if (sessionStorage.getItem(STORAGE_KEY)) return;
    } catch {
      // Ignore storage access restrictions
    }

    const timer = window.setTimeout(() => {
      setIsOpen(true);
    }, 900);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const handleClose = () => {
    setIsOpen(false);
    try {
      sessionStorage.setItem(STORAGE_KEY, 'true');
    } catch {
      // Ignore storage access restrictions
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="festive-programme-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={handleClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-3xl overflow-hidden bg-gradient-to-b from-[#091233] via-[#0B1640] to-[#070E28] text-white border border-brand-gold/60 shadow-2xl"
      >
        {/* Top gold accent bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-brand-gold via-amber-200 to-brand-gold" />

        {/* Close button */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close Festive Hours Notice"
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-slate-200 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="p-6 sm:p-7 space-y-5">
          {/* Header with Emblem */}
          <div className="flex flex-col items-center text-center space-y-2.5">
            <div className="w-14 h-14 rounded-2xl bg-white p-1.5 shadow-lg ring-2 ring-brand-gold/70 flex items-center justify-center">
              <Image
                src="/images/logo-emblem.png"
                alt="Modern Man Kenya"
                width={48}
                height={48}
                className="object-contain"
              />
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-gold/15 border border-brand-gold/40 text-brand-gold text-[10px] font-bold uppercase tracking-widest">
              <Clock className="w-3 h-3" />
              <span>Atelier Holiday Hours</span>
            </div>

            <h2
              id="festive-programme-title"
              className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-white"
            >
              Festive Programme
            </h2>
            <p className="text-xs text-slate-300 max-w-xs leading-relaxed">
              Plan your Nairobi Atelier visit &amp; fittings around our holiday schedule below.
            </p>
          </div>

          {/* 3 Schedule Pills matching graphic */}
          <div className="space-y-2.5">
            {PROGRAMME_ROWS.map((row) => (
              <div
                key={row.dates}
                className="flex items-center justify-between rounded-2xl overflow-hidden border border-brand-gold/40 bg-white/5 shadow-sm"
              >
                <div className="px-4 py-3 bg-gradient-to-r from-[#A68428] to-[#C5A059] text-[#0A1128] font-bold text-xs sm:text-sm flex-1">
                  {row.dates}
                </div>
                <div
                  className={`px-4 py-3 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-center min-w-[145px] ${
                    row.tone === 'closed'
                      ? 'bg-rose-50 text-rose-700'
                      : row.tone === 'amber'
                      ? 'bg-amber-50 text-[#0A1128]'
                      : 'bg-emerald-50 text-emerald-800'
                  }`}
                >
                  {row.status}
                </div>
              </div>
            ))}
          </div>

          {/* Reassurance & Location */}
          <div className="rounded-2xl bg-white/5 border border-white/10 px-4 py-3 space-y-1.5 text-[11px] text-slate-300">
            <p className="text-brand-gold font-semibold text-center">
              Online orders &amp; Gift Certificates remain active 24/7.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-slate-300">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3 h-3 text-brand-gold" />
                Trust Mansion, 1st Flr, Tubman Rd
              </span>
              <span className="inline-flex items-center gap-1">
                <Phone className="w-3 h-3 text-brand-gold" />
                +254 718 923 082
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 py-3 px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold uppercase tracking-wider text-white transition-colors cursor-pointer"
            >
              Got It, Continue
            </button>
            <Link
              href="/book-appointment"
              onClick={handleClose}
              className="flex-1 py-3 px-4 rounded-xl bg-brand-gold hover:bg-amber-400 text-[#0A1128] text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors shadow-lg"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Book Open Dates</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
