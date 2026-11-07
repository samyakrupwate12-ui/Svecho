import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Sign In",
  robots: { index: false, follow: true },
};

import React, { Suspense } from 'react';
import Link from 'next/link';
import { LoginFormClient } from './LoginFormClient';
import { BrandLogo } from '@/components/BrandLogo';
import { ShieldCheck } from 'lucide-react';

export const instant = false;

export default function LoginPage() {
  return (
    <main className="w-full max-w-md mx-auto px-4 py-8 sm:py-12">
      {/* Header */}
      <header className="flex items-center justify-between pb-6">
        <BrandLogo size="md" href="/" />
        <Link
          href="/signup"
          className="text-xs font-bold text-lime-700 hover:text-lime-800 bg-lime-50 hover:bg-lime-100/70 px-3 py-1.5 rounded-full border border-lime-200 transition-colors"
        >
          Create Account &rarr;
        </Link>
      </header>

      {/* Hero */}
      <div className="mt-2 mb-6">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-lime-100/70 border border-lime-200/80 rounded-full text-[11px] font-bold text-lime-800 mb-2.5">
          <ShieldCheck className="w-3.5 h-3.5 text-lime-700" />
          <span>Business Owner Portal</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight leading-tight">
          Welcome back to <span className="text-lime-600 doodle-underline">Svecho.</span>
        </h1>
        <p className="text-xs sm:text-sm text-neutral-600 mt-2 leading-relaxed">
          Sign in to manage your verified business profile, review prompts, and customer QR codes.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="bg-white rounded-3xl p-6 border border-neutral-200 shadow-2xs text-center text-xs text-neutral-400 py-12">
            Loading sign in...
          </div>
        }
      >
        <LoginFormClient />
      </Suspense>

      {/* Footer Info */}
      <div className="mt-6 text-center text-xs text-neutral-500">
        <p>
          Don&apos;t have an owner account yet?{' '}
          <Link href="/signup" className="font-bold text-neutral-900 underline underline-offset-2 hover:text-lime-700">
            Sign up your business
          </Link>
        </p>
      </div>
    </main>
  );
}

