import React from 'react';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { OCCASIONS_DATA, ALL_OCCASIONS_LIST, OCCASION_SLUG_ALIASES, getOccasionBySlug } from '@/data/occasionsData';
import { OccasionPageClient } from '@/components/occasions/OccasionPageClient';

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  const primarySlugs = ALL_OCCASIONS_LIST.map((occ) => ({ slug: occ.slug }));
  const aliasSlugs = Object.keys(OCCASION_SLUG_ALIASES).map((slug) => ({ slug }));
  return [...primarySlugs, ...aliasSlugs];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const occasion = getOccasionBySlug(slug);

  if (!occasion) {
    return {
      title: 'Tailoring Occasions',
      description: 'Custom bespoke menswear tailored in Nairobi for every milestone occasion.',
    };
  }

  return {
    title: `${occasion.title} Tailoring in Nairobi`,
    description: `${occasion.title} bespoke tailoring in Nairobi by Modern Man Kenya. ${occasion.tagline} Book a private fitting at Trust Mansion, Tubman Rd.`,
    alternates: {
      canonical: `https://www.modernmanke.com/occasions/${occasion.slug}`,
    },
    openGraph: {
      title: `${occasion.title} | Modern Man Kenya`,
      description: occasion.tagline,
      url: `https://www.modernmanke.com/occasions/${occasion.slug}`,
      images: [{ url: occasion.heroImage }],
    },
  };
}

export default async function OccasionDynamicPage({ params }: PageProps) {
  const { slug } = await params;
  const occasion = getOccasionBySlug(slug);

  if (!occasion) {
    notFound();
  }

  return <OccasionPageClient data={occasion} />;
}
