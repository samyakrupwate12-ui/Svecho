import React from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';
import { Store, ArrowLeft, Home, HelpCircle } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="w-full max-w-md mx-auto px-4 py-16 sm:py-24 text-center">
      {/* Brand Header */}
      <div className="flex justify-center mb-8">
        <BrandLogo size="lg" href="/" />
      </div>

      <div className="bg-white rounded-3xl p-8 sm:p-10 border border-neutral-200/90 shadow-2xs space-y-6">
        <div className="w-16 h-16 rounded-3xl bg-lime-50 border border-lime-200 flex items-center justify-center text-lime-700 mx-auto">
          <Store className="w-8 h-8 text-neutral-800" />
        </div>

        <div className="space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-widest text-neutral-400">
            404 — Page Not Found
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-neutral-900 tracking-tight leading-tight">
            Business profile <span className="text-lime-600 doodle-underline">not found.</span>
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed max-w-xs mx-auto">
            We couldn&apos;t find a business matching this review address. The link may have changed, been mistyped, or hasn&apos;t been configured yet.
          </p>
        </div>

        <div className="pt-2 space-y-3">
          <Link
            href="/"
            className="w-full py-3.5 px-4 bg-neutral-900 hover:bg-neutral-800 text-white font-extrabold text-xs sm:text-sm rounded-2xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Home className="w-4 h-4 text-lime-400" />
            <span>Return to Svecho Home</span>
          </Link>

          <Link
            href="/login"
            className="w-full py-2.5 px-4 bg-neutral-100 hover:bg-neutral-200/80 text-neutral-800 font-bold text-xs rounded-xl border border-neutral-200/70 transition-colors flex items-center justify-center gap-1.5"
          >
            <span>Are you a business owner? Sign In</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
