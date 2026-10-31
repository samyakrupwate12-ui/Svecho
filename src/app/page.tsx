import React from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';
import {
  Store,
  LayoutDashboard,
  MessageSquareHeart,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  UserPlus,
  LogIn,
  CheckCircle2,
  Info,
  Database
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
          <span className="text-xs font-bold text-lime-800 bg-lime-100 px-3 py-1 rounded-full border border-lime-200">
            Phase 2A
          </span>
        </div>
      </header>

      {/* Hero Section */}
      <div className="space-y-4 mb-8 text-center sm:text-left">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-lime-50 border border-lime-200 rounded-full text-xs font-semibold text-lime-800">
          <Sparkles className="w-3.5 h-3.5 text-lime-600" />
          <span>Authenticated & Database-Backed Review Companion</span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-black text-neutral-900 tracking-tight leading-tight">
          Turn genuine customer visits into{' '}
          <span className="text-lime-600 doodle-underline">honest reviews.</span>
        </h1>

        <p className="text-base sm:text-lg text-neutral-600 leading-relaxed max-w-xl">
          Svecho empowers business owners to generate in-store review QR codes, customize contextual prompts, and assist customers in articulating their authentic experiences.
        </p>
      </div>

      {/* Phase 2A Architecture Banner */}
      <div className="p-4 sm:p-5 rounded-3xl bg-lime-50/70 border border-lime-200/80 mb-8 flex items-start gap-3.5 text-xs text-lime-950">
        <Database className="w-5 h-5 text-lime-700 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h2 className="font-bold text-lime-950 text-sm">Phase 2A: Authentication & Persistent Profiles</h2>
          <p className="text-lime-800 leading-relaxed">
            Owners authenticate securely with Supabase SSR session cookies. Business records are stored in PostgreSQL with strict Row Level Security (RLS). Visitors can view public review pages from any device without authentication.
          </p>
        </div>
      </div>

      {/* Quick Launch Cards */}
      <div className="space-y-4 mb-10">
        <h2 className="text-xs font-bold uppercase tracking-widest text-neutral-400">
          Explore Svecho Endpoints
        </h2>

        {/* 1. Owner Sign In / Register */}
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
                <span className="text-[11px] font-mono text-neutral-400">/login</span>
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
                <span className="text-[11px] font-mono text-neutral-400">/signup</span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-neutral-900 group-hover:translate-x-1 transition-all" />
          </Link>
        </div>

        {/* 2. Customer Review Page */}
        <Link
          href="/r/sai-furniture"
          className="group block p-5 sm:p-6 bg-white hover:bg-lime-50/30 rounded-3xl border border-neutral-200 hover:border-lime-400 transition-all shadow-xs hover:shadow-md"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-lime-100 border border-lime-200 flex items-center justify-center text-lime-800 shrink-0 group-hover:scale-105 transition-transform">
                <MessageSquareHeart className="w-6 h-6 text-lime-700" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-neutral-900 group-hover:text-lime-700 transition-colors">
                    Public Customer Review Page
                  </h3>
                  <span className="text-[11px] font-mono text-neutral-400">/r/sai-furniture</span>
                </div>
                <p className="text-xs sm:text-sm text-neutral-600">
                  Visitor experience: star ratings, products chips, Marathi/Hindi/English sample drafts, and direct Google Review redirect. No login required.
                </p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-neutral-400 group-hover:text-lime-600 group-hover:translate-x-1 transition-all shrink-0 mt-2" />
          </div>
        </Link>

        {/* 3. Business Dashboard */}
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
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-neutral-900 group-hover:text-neutral-700 transition-colors">
                    Business Dashboard
                  </h3>
                  <span className="text-[11px] font-mono text-neutral-400">/dashboard</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-lime-800 bg-lime-100 px-2 py-0.5 rounded-full">
                    Protected
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-neutral-600">
                  Owner analytics, real activity counts, store QR code download, map location, and profile drawer with logout.
                </p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-neutral-400 group-hover:text-neutral-900 group-hover:translate-x-1 transition-all shrink-0 mt-2" />
          </div>
        </Link>

        {/* 4. Business Setup */}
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
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-neutral-900 group-hover:text-neutral-700 transition-colors">
                    Business Profile Setup
                  </h3>
                  <span className="text-[11px] font-mono text-neutral-400">/setup</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-lime-800 bg-lime-100 px-2 py-0.5 rounded-full">
                    Protected
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-neutral-600">
                  Database persistence: configure business name, dependent categories, products offered, keywords, and verified Google Review HTTPS link.
                </p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-neutral-400 group-hover:text-neutral-900 group-hover:translate-x-1 transition-all shrink-0 mt-2" />
          </div>
        </Link>
      </div>

      {/* Core Principles Section */}
      <div className="p-6 bg-white rounded-3xl border border-neutral-200/90 shadow-2xs space-y-4">
        <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wider">
          Security & Privacy Architecture
        </h3>
        <ul className="space-y-2.5 text-xs text-neutral-600">
          <li className="flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-lime-600 shrink-0 mt-0.5" />
            <span>
              <strong>Owner Isolation & RLS:</strong> Business profiles are secured by PostgreSQL Row Level Security. Owners can only view and update their own records.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-lime-600 shrink-0 mt-0.5" />
            <span>
              <strong>Sanitized Public Endpoints:</strong> Visitors accessing <code className="bg-neutral-100 px-1 py-0.5 rounded font-mono text-[11px]">/r/[slug]</code> only receive public business presentation fields. Account credentials, owner IDs, and analytics are never exposed.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-lime-600 shrink-0 mt-0.5" />
            <span>
              <strong>Zero Review Gating:</strong> Google Review links remain directly open to all customers with any rating from 1 to 5 stars.
            </span>
          </li>
        </ul>
      </div>
    </div>
  );
}
