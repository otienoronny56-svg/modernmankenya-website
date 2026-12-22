import React from 'react';
import type { Metadata } from 'next';
import { FestiveSeasonBanner } from '@/components/home/FestiveSeasonBanner';
import { FestiveProgrammeModal } from '@/components/home/FestiveProgrammeModal';
import { ChristmasVibesOverlay } from '@/components/home/ChristmasVibesOverlay';
import { HeroSection } from '@/components/home/HeroSection';
import { NeedleThreadTransition } from '@/components/canvas/NeedleThreadTransition';
import { ScissorsCutTransition } from '@/components/canvas/ScissorsCutTransition';
import { MeasuringTapeTransition } from '@/components/canvas/MeasuringTapeTransition';
import { ChalkSeamTransition } from '@/components/canvas/ChalkSeamTransition';
import { WhatWeCreateSection } from '@/components/home/WhatWeCreateSection';
import { OccasionsSection } from '@/components/home/OccasionsSection';
import { ReadyToWearSection } from '@/components/home/ReadyToWearSection';
import { TheExperienceSection } from '@/components/home/TheExperienceSection';
import { CraftsmanshipSection } from '@/components/home/CraftsmanshipSection';
import { WhyModernManSection } from '@/components/home/WhyModernManSection';
import { MadeToMeasureOccasionSection } from '@/components/home/MadeToMeasureOccasionSection';
import { AtelierInvitation } from '@/components/home/AtelierInvitation';

export const metadata: Metadata = {
  title: {
    absolute: 'Modern Man Kenya | Custom Tailoring & Made to Measure Menswear Nairobi',
  },
  description:
    'Where Fit Meets Character. Opulence • Simplicity • Class. Premier custom tailoring and made-to-measure menswear crafted in Nairobi, Kenya with canvas construction and millimetric precision.',
  alternates: {
    canonical: 'https://www.modernmanke.com',
  },
  openGraph: {
    title: 'Modern Man Kenya | Where Fit Meets Character',
    description:
      'Premier made-to-measure menswear and custom tailoring in Nairobi. Opulence • Simplicity • Class.',
    url: 'https://www.modernmanke.com',
    siteName: 'Modern Man Kenya',
    locale: 'en_KE',
    type: 'website',
  },
};

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white dark:bg-[#12131A] text-brand-slate dark:text-slate-100 transition-colors duration-200">
      {/* Subtle Luxury Snowfall & Champagne Gold Dust */}
      <ChristmasVibesOverlay />

      {/* Once-per-session Festive Programme Entry Notice */}
      <FestiveProgrammeModal />

      {/* Festive Season & New Year Atelier Top Strip */}
      <FestiveSeasonBanner />

      {/* 1. Hero: Where Fit Meets Character */}
      <HeroSection />

      {/* Transition 1: Golden Needle & Basting Thread */}
      <NeedleThreadTransition />

      {/* 2. What We Make: Clean Category Cards */}
      <WhatWeCreateSection />

      {/* Transition 2: Tailor's Shears / Scissors Cut */}
      <ScissorsCutTransition />

      {/* 3. Occasions: Suits for Every Event */}
      <OccasionsSection />

      {/* Transition 3: Tailor's Tape Measure */}
      <MeasuringTapeTransition />

      {/* 4. The Gallery: Custom Showcase */}
      <ReadyToWearSection />

      {/* Transition 4: Tailor's Chalk Line Guide */}
      <ChalkSeamTransition />

      {/* 5. How We Tailor Your Suit: 5 Simple Steps */}
      <TheExperienceSection />

      {/* Transition 5: Golden Needle & Basting Thread */}
      <NeedleThreadTransition />

      {/* 6. How We Build Your Suit: Craftsmanship & Canvas */}
      <CraftsmanshipSection />

      {/* Transition 6: Tailor's Shears Cut */}
      <ScissorsCutTransition />

      {/* 7. Why Modern Man Kenya: 4 Key Reasons */}
      <WhyModernManSection />

      {/* Transition 7: Measuring Tape Precision */}
      <MeasuringTapeTransition />

      {/* 8. Made to Measure: Tailor Your Fit for Any Occasion */}
      <MadeToMeasureOccasionSection />

      {/* 9. Nairobi Atelier Consultation & Contact */}
      <AtelierInvitation />
    </main>
  );
}
