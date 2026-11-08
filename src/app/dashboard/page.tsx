import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Business Dashboard",
  robots: { index: false, follow: true },
};

import React, { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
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
    // This helper verifies the session and loads the profile in one server-side pass.
    const { profile, userEmail, userId } = await getOwnerBusinessProfile();

    if (!userId) {
      redirect('/login?redirectTo=/dashboard');
    }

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

