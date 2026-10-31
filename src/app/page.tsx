import React from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';
import {
  Store,
  LayoutDashboard,
  Sparkles,
  ArrowRight,
  UserPlus,
  LogIn,
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-8 sm:py-12">
      {/* Top Header */}
      <header className="flex items-center justify-between pb-6 border-b border-neutral-200/80 mb-8">
        <BrandLogo size="lg" href="/" />
        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="text-xs font-semibold text-neutral-700 hover:text-neutral-900 px-3 py-1.5 rounded-full hover:bg-neutral-100 transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            className="text-xs font-bold text-neutral-900 bg-lime-400 hover:bg-lime-500 px-3.5 py-1.5 rounded-full transition-colors"
          >
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <div className="space-y-4 mb-8 text-center sm:text-left">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-lime-50 border border-lime-200 rounded-full text-xs font-semibold text-lime-800">
          <Sparkles className="w-3.5 h-3.5 text-lime-600" />
          <span>In-Store Review Companion</span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-black text-neutral-900 tracking-tight leading-tight">
          Turn genuine customer visits into{' '}
          <span className="text-lime-600 doodle-underline">honest reviews.</span>
        </h1>

        <p className="text-base sm:text-lg text-neutral-600 leading-relaxed max-w-xl">
          Svecho empowers business owners to generate in-store review QR codes, customize contextual prompts, and assist customers in articulating their authentic experiences.
        </p>
      </div>

      {/* Owner Portal Cards */}
      <div className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-widest text-neutral-400">
          Owner Portal
        </h2>

        {/* Owner Sign In / Register */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link
            href="/login"
            className="group p-4 bg-white hover:bg-neutral-50 rounded-2xl border border-neutral-200 hover:border-neutral-300 transition-all shadow-2xs flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-lime-50 border border-lime-100 flex items-center justify-center text-lime-700 group-hover:scale-105 transition-transform">
                <LogIn className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-neutral-900 group-hover:text-lime-700 transition-colors">
                  Owner Sign In
                </h3>
                <span className="text-xs text-neutral-500">Access your business account</span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-neutral-900 group-hover:translate-x-1 transition-all" />
          </Link>

          <Link
            href="/signup"
            className="group p-4 bg-white hover:bg-lime-50/30 rounded-2xl border border-neutral-200 hover:border-lime-300 transition-all shadow-2xs flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-neutral-900 flex items-center justify-center text-lime-400 group-hover:scale-105 transition-transform">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-neutral-900 group-hover:text-lime-700 transition-colors">
                  Owner Sign Up
                </h3>
                <span className="text-xs text-neutral-500">Create a new business profile</span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-neutral-900 group-hover:translate-x-1 transition-all" />
          </Link>
        </div>

        {/* Business Dashboard */}
        <Link
          href="/dashboard"
          className="group block p-5 sm:p-6 bg-white hover:bg-neutral-50 rounded-3xl border border-neutral-200 hover:border-neutral-300 transition-all shadow-xs hover:shadow-md"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-neutral-100 border border-neutral-200 flex items-center justify-center text-neutral-800 shrink-0 group-hover:scale-105 transition-transform">
                <LayoutDashboard className="w-6 h-6 text-neutral-700" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-neutral-900 group-hover:text-neutral-700 transition-colors">
                  Business Dashboard
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600">
                  Owner analytics, real activity counts, store QR code download, map location, and profile management.
                </p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-neutral-400 group-hover:text-neutral-900 group-hover:translate-x-1 transition-all shrink-0 mt-2" />
          </div>
        </Link>

        {/* Business Setup */}
        <Link
          href="/setup"
          className="group block p-5 sm:p-6 bg-white hover:bg-neutral-50 rounded-3xl border border-neutral-200 hover:border-neutral-300 transition-all shadow-xs hover:shadow-md"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-neutral-100 border border-neutral-200 flex items-center justify-center text-neutral-800 shrink-0 group-hover:scale-105 transition-transform">
                <Store className="w-6 h-6 text-neutral-700" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-neutral-900 group-hover:text-neutral-700 transition-colors">
                  Business Profile Setup
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600">
                  Configure business details, category, products offered, review keywords, and verified Google Review link.
                </p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-neutral-400 group-hover:text-neutral-900 group-hover:translate-x-1 transition-all shrink-0 mt-2" />
          </div>
        </Link>
      </div>
    </div>
  );
}
