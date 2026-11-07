import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Create an Account",
  robots: { index: false, follow: true },
};

import React, { Suspense } from 'react';
import Link from 'next/link';
import { SignupFormClient } from './SignupFormClient';
import { BrandLogo } from '@/components/BrandLogo';
import { Sparkles, ShieldCheck } from 'lucide-react';

export const instant = false;

export default function SignupPage() {
  return (
    <main className="w-full max-w-md mx-auto px-4 py-8 sm:py-12">
      {/* Header */}
      <header className="flex items-center justify-between pb-6">
        <BrandLogo size="md" href="/" />
        <Link
          href="/login"
          className="text-xs font-bold text-neutral-600 hover:text-neutral-900 bg-neutral-100 hover:bg-neutral-200/80 px-3 py-1.5 rounded-full border border-neutral-200 transition-colors"
        >
          Sign In &rarr;
        </Link>
      </header>

      {/* Hero */}
      <div className="mt-2 mb-6">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-lime-100/70 border border-lime-200/80 rounded-full text-[11px] font-bold text-lime-800 mb-2.5">
          <Sparkles className="w-3.5 h-3.5 text-lime-700" />
          <span>New Business Owner Registration</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight leading-tight">
          Claim your store on <span className="text-lime-600 doodle-underline">Svecho.</span>
        </h1>
        <p className="text-xs sm:text-sm text-neutral-600 mt-2 leading-relaxed">
          Create an owner account to generate your in-store QR code, customize review prompts, and safely isolate your business profile.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="bg-white rounded-3xl p-6 border border-neutral-200 shadow-2xs text-center text-xs text-neutral-400 py-12">
            Loading signup...
          </div>
        }
      >
        <SignupFormClient />
      </Suspense>

      {/* Footer Info */}
      <div className="mt-6 text-center text-xs text-neutral-500">
        <p>
          Already have an account?{' '}
          <Link href="/login" className="font-bold text-neutral-900 underline underline-offset-2 hover:text-lime-700">
            Sign in here
          </Link>
        </p>
      </div>
    </main>
  );
}

