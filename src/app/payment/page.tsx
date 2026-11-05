import React, { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { BrandLogo } from '@/components/BrandLogo';
import { PaymentClient } from './PaymentClient';
import { createClient } from '@/lib/supabase/server';
import { resolvePlan } from '@/lib/plans';
import type { PlanId } from '@/lib/plans';
import type { Metadata } from 'next';
import { Loader2 } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Checkout — Svecho',
  description: 'Complete your Svecho Premium purchase.',
  robots: { index: false },
};

interface PaymentPageProps {
  searchParams: Promise<{ plan?: string }>;
}

async function PaymentContent({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  // Ensure authentication and searchParams resolution only run at request time
  await connection();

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

  return <PaymentClient initialPlanId={initialPlanId} />;
}

export default function PaymentPage({ searchParams }: PaymentPageProps) {
  return (
    <main className="w-full max-w-md mx-auto px-4 py-8 sm:py-12">
      {/* Static Header Shell */}
      <header className="flex items-center justify-between pb-6 border-b border-neutral-200/80 mb-8">
        <BrandLogo size="md" href="/" />
        <Link
          href="/pricing"
          className="text-xs font-semibold text-neutral-600 hover:text-neutral-900 bg-neutral-100 hover:bg-neutral-200/80 px-3 py-1.5 rounded-full border border-neutral-200 transition-colors"
        >
          ← All plans
        </Link>
      </header>

      {/* Static Page Title Shell */}
      <div className="mb-6 space-y-1">
        <h1 className="text-2xl font-black text-neutral-900 tracking-tight">Upgrade to Premium</h1>
        <p className="text-sm text-neutral-600">
          One-time payment · No automatic renewals
        </p>
      </div>

      {/* Dynamic Request-time Content wrapped in Suspense */}
      <Suspense
        fallback={
          <div className="w-full py-16 flex flex-col items-center justify-center gap-2 text-neutral-400">
            <Loader2 className="w-6 h-6 animate-spin text-lime-600" />
            <span className="text-xs font-medium">Preparing checkout…</span>
          </div>
        }
      >
        <PaymentContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
