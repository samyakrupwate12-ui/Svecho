'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { slugify } from '@/lib/storage';

export interface AuthActionResult {
  error?: string;
  success?: boolean;
  message?: string;
}

function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://your-project-ref.supabase.co'
  );
}

export async function loginAction(
  prevState: AuthActionResult | null,
  formData: FormData
): Promise<AuthActionResult> {
  if (!isSupabaseConfigured()) {
    return {
      error: 'Supabase credentials are not configured. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in your .env.local file.',
    };
  }

  const email = (formData.get('email') as string)?.trim();
  const password = formData.get('password') as string;
  const redirectTo = (formData.get('redirectTo') as string) || '/dashboard';

  if (!email || !password) {
    return { error: 'Please provide both email and password.' };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/', 'layout');
  redirect(redirectTo);
}

export async function signupAction(
  prevState: AuthActionResult | null,
  formData: FormData
): Promise<AuthActionResult> {
  if (!isSupabaseConfigured()) {
    return {
      error: 'Supabase credentials are not configured. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in your .env.local file.',
    };
  }

  const email = (formData.get('email') as string)?.trim();
  const password = formData.get('password') as string;
  const businessName = (formData.get('businessName') as string)?.trim();

  if (!email || !password) {
    return { error: 'Email and password are required.' };
  }

  if (password.length < 6) {
    return { error: 'Password must be at least 6 characters.' };
  }

  if (!businessName) {
    return { error: 'Business name is required to initialize your profile.' };
  }

  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        business_name: businessName,
      },
    },
  });

  if (authError) {
    return { error: authError.message };
  }

  const user = authData.user;
  if (!user) {
    return {
      error: 'Could not create account. Please try again.',
    };
  }

  // If email confirmation is disabled or session is available, create initial business profile
  if (authData.session) {
    const baseSlug = slugify(businessName) || `biz-${Date.now()}`;
    const initialSlug = `${baseSlug}-${user.id.slice(0, 4)}`;

    const { error: profileError } = await supabase.from('businesses').insert({
      owner_id: user.id,
      name: businessName,
      slug: initialSlug,
      category: 'Retail',
      subcategory: 'General Retail',
      products_services: ['Customer service', 'Store purchases'],
      keywords: ['Quality service', 'Friendly staff'],
      city: 'Local Store',
      address: '',
      google_review_url: 'https://maps.google.com',
      drafts_created: 0,
      google_clicks: 0,
    });

    if (profileError && profileError.code !== '23505') {
      console.error('Failed to create initial business profile:', profileError);
    }

    revalidatePath('/', 'layout');
    redirect('/setup?new=1');
  }

  return {
    success: true,
    message: 'Account created! Please check your email inbox to confirm your account and log in.',
  };
}

export async function logoutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath('/', 'layout');
  redirect('/login');
}
