import React, { Suspense } from 'react';
import { CustomerReviewClient } from '@/components/CustomerReviewClient';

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

  return (
    <Suspense
      fallback={
        <div className="w-full max-w-md mx-auto px-4 py-16 text-center text-neutral-400 animate-pulse">
          Loading review companion...
        </div>
      }
    >
      <CustomerReviewClient slug={slug} />
    </Suspense>
  );
}
