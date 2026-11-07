import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Business Dashboard",
  robots: { index: false, follow: true },
};

import React, { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getOwnerBusinessProfile } from '@/lib/business/actions';
import { DashboardClient } from './DashboardClient';
import { DEFAULT_BUSINESS } from '@/types/business';
import { Loader2 } from 'lucide-react';

function DashboardLoadingSkeleton() {
  return (
    <div className="w-full min-h-screen flex items-center justify-center p-6 text-neutral-400">
      <div className="flex flex-col items-center gap-2">
        <Loader2 className="w-6 h-6 animate-spin text-lime-600" />
        <span className="text-xs font-medium">Loading dashboard…</span>
      </div>
    </div>
  );
}

async function DashboardContent() {
  // Ensure server-side authentication runs at request time
  await connection();

  const isSupabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://your-project-ref.supabase.co'
  );

  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    // Server-side auth check: strictly enforce authenticated access
    if (!user) {
      redirect('/login?redirectTo=/dashboard');
    }

    // Load owner's business profile with database RLS enforcement
    const { profile, userEmail } = await getOwnerBusinessProfile();

    // If owner has not created a business profile row yet, direct them to setup
    if (!profile) {
      redirect('/setup?new=1');
    }

    return (
      <DashboardClient
        initialProfile={profile}
        userEmail={userEmail}
        isDemoFallback={false}
      />
    );
  }

  // Graceful fallback when running in a local environment prior to setting Supabase env vars
  return (
    <DashboardClient
      initialProfile={DEFAULT_BUSINESS}
      userEmail="demo@svecho.local"
      isDemoFallback={true}
    />
  );
}

export default function BusinessDashboardPage() {
  return (
    <Suspense fallback={<DashboardLoadingSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}

