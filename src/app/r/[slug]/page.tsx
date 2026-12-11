import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Customer Review Companion",
  robots: { index: false, follow: true },
};

import React, { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { CustomerReviewClient } from '@/components/CustomerReviewClient';
import { getPublicBusinessProfileBySlug } from '@/lib/business/actions';

export const instant = false;

export function generateStaticParams() {
  return [
    { slug: 'sai-furniture' },
  ];
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function CustomerReviewPage({ params }: PageProps) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug;

  const business = await getPublicBusinessProfileBySlug(slug);

  if (!business) {
    notFound();
  }

  return (
    <Suspense
      fallback={
        <div className="w-full max-w-md mx-auto px-4 py-16 text-center text-neutral-400 animate-pulse">
          Loading review companion...
        </div>
      }
    >
      <CustomerReviewClient key={business.slug} business={business} />
    </Suspense>
  );
}

