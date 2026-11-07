import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Business Setup",
  robots: { index: false, follow: true },
};

import React, { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { createClient } from '@/lib/supabase/server';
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
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    // Server-side auth check: strictly enforce authenticated access
    if (!user) {
      redirect('/login?redirectTo=/setup');
    }

    // Load owner's business profile from the database
    const { profile } = await getOwnerBusinessProfile();

    const fallbackForOwner: BusinessProfile = {
      ...DEFAULT_BUSINESS,
      id: `biz-${user.id}`,
      ownerId: user.id,
      name: (user.user_metadata?.business_name as string) || '',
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

