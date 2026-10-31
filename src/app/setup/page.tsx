import React, { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getOwnerBusinessProfile } from '@/lib/business/actions';
import { SetupFormClient } from './SetupFormClient';
import { DEFAULT_BUSINESS, BusinessProfile } from '@/types/business';

export const instant = false;

export default async function BusinessSetupPage() {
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
      <Suspense
        fallback={
          <div className="w-full max-w-xl mx-auto px-4 py-16 text-center text-xs text-neutral-400">
            Loading setup...
          </div>
        }
      >
        <SetupFormClient
          initialProfile={profile || fallbackForOwner}
          isDemoFallback={false}
        />
      </Suspense>
    );
  }

  // Local demo fallback if running without Supabase env vars configured
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-xl mx-auto px-4 py-16 text-center text-xs text-neutral-400">
          Loading setup...
        </div>
      }
    >
      <SetupFormClient
        initialProfile={DEFAULT_BUSINESS}
        isDemoFallback={true}
      />
    </Suspense>
  );
}
