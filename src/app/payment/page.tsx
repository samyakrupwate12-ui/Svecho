import React, { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { BrandLogo } from '@/components/BrandLogo';
import { PaymentClient } from './PaymentClient';
import { createClient } from '@/lib/supabase/server';
import { resolvePlan } from '@/lib/plans';
import type { PlanId } from '@/lib/plans';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Checkout — Svecho',
  description: 'Complete your Svecho Premium purchase.',
  robots: { index: false },
};

interface PaymentPageProps {
  searchParams: Promise<{ plan?: string }>;
}

export default async function PaymentPage({ searchParams }: PaymentPageProps) {
  // Require authentication — redirect to login preserving selected plan
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const params = await searchParams;
  const rawPlan = params.plan;

  if (!user) {
    const redirectPath = rawPlan ? `/payment?plan=${rawPlan}` : '/payment';
    redirect(`/login?redirectTo=${encodeURIComponent(redirectPath)}`);
  }

  // Resolve plan from query string (or default to 'yearly')
  const resolvedPlan = rawPlan ? resolvePlan(rawPlan) : null;
  const initialPlanId: PlanId | null = resolvedPlan ? (resolvedPlan.id as PlanId) : null;

  return (
    <main className="w-full max-w-md mx-auto px-4 py-8 sm:py-12">
      {/* Header */}
      <header className="flex items-center justify-between pb-6 border-b border-neutral-200/80 mb-8">
        <BrandLogo size="md" href="/" />
        <Link
          href="/pricing"
          className="text-xs font-semibold text-neutral-600 hover:text-neutral-900 bg-neutral-100 hover:bg-neutral-200/80 px-3 py-1.5 rounded-full border border-neutral-200 transition-colors"
        >
          ← All plans
        </Link>
      </header>

      {/* Page title */}
      <div className="mb-6 space-y-1">
        <h1 className="text-2xl font-black text-neutral-900 tracking-tight">Upgrade to Premium</h1>
        <p className="text-sm text-neutral-600">
          One-time payment · No automatic renewals
        </p>
      </div>

      <Suspense fallback={<div className="text-sm text-neutral-400">Loading…</div>}>
        <PaymentClient initialPlanId={initialPlanId} />
      </Suspense>
    </main>
  );
}
