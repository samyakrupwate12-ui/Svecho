import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Business Setup",
  robots: { index: false, follow: true },
};

import React, { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { getOwnerBusinessProfile } from '@/lib/business/actions';
import { SetupFormClient } from './SetupFormClient';
import { DEFAULT_BUSINESS, BusinessProfile } from '@/types/business';
import { Loader2 } from 'lucide-react';

function SetupLoadingSkeleton() {
  return (
    <div className="w-full max-w-xl mx-auto px-4 py-16 text-center text-xs text-neutral-400">
      <div className="flex flex-col items-center gap-2">
        <Loader2 className="w-6 h-6 animate-spin text-lime-600" />
        <span>Loading setup…</span>
      </div>
    </div>
  );
}

async function SetupContent() {
  // Ensure server-side authentication runs at request time
  await connection();

  const isSupabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://your-project-ref.supabase.co'
  );

  if (isSupabaseConfigured) {
    // Verify the session and load the owner's profile in one server-side pass.
    const { profile, userId } = await getOwnerBusinessProfile();

    if (!userId) {
      redirect('/login?redirectTo=/setup');
    }

    const fallbackForOwner: BusinessProfile = {
      ...DEFAULT_BUSINESS,
      id: `biz-${userId}`,
      ownerId: userId,
      name: '',
      slug: '',
      city: '',
      address: '',
      googleReviewUrl: '',
      productsServices: [],
      keywords: [],
    };

    return (
      <SetupFormClient
        initialProfile={profile || fallbackForOwner}
        isDemoFallback={false}
      />
    );
  }

  // Local demo fallback if running without Supabase env vars configured
  return (
    <SetupFormClient
      initialProfile={DEFAULT_BUSINESS}
      isDemoFallback={true}
    />
  );
}

export default function BusinessSetupPage() {
  return (
    <Suspense fallback={<SetupLoadingSkeleton />}>
      <SetupContent />
    </Suspense>
  );
}

