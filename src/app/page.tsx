import React from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';
import {
  Store,
  LayoutDashboard,
  MessageSquareHeart,
  QrCode,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  ExternalLink,
  MapPin,
  CheckCircle2,
  Info
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-8 sm:py-12">
      {/* Top Header */}
      <header className="flex items-center justify-between pb-6 border-b border-neutral-200/80 mb-8">
        <BrandLogo size="lg" href="/" />
        <span className="text-xs font-bold text-lime-800 bg-lime-100 px-3 py-1 rounded-full border border-lime-200">
          Phase 1 Prototype
        </span>
      </header>

      {/* Hero Section */}
      <div className="space-y-4 mb-10 text-center sm:text-left">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-lime-50 border border-lime-200 rounded-full text-xs font-semibold text-lime-800">
          <Sparkles className="w-3.5 h-3.5 text-lime-600" />
          <span>Mobile-First Customer Review Companion</span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-black text-neutral-900 tracking-tight leading-tight">
          Turn genuine customer visits into{' '}
          <span className="text-lime-600 doodle-underline">honest reviews.</span>
        </h1>

        <p className="text-base sm:text-lg text-neutral-600 leading-relaxed max-w-xl">
          Svecho empowers customers to articulate their authentic in-store experience with intelligent drafting assistance, while keeping full control in their hands.
        </p>
      </div>

      {/* Prototype Notice */}
      <div className="p-4 sm:p-5 rounded-3xl bg-amber-50/80 border border-amber-200/80 mb-8 flex items-start gap-3.5 text-xs text-amber-900">
        <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h2 className="font-bold text-amber-950 text-sm">Phase 1 Demo Prototype Notice</h2>
          <p className="text-amber-800 leading-relaxed">
            This build runs entirely on the frontend with browser-local storage (<code className="bg-amber-100 px-1 py-0.5 rounded font-mono text-[11px]">localStorage</code>). No real API keys, Supabase backend, Gemini calls, or payment gateways are connected. AI generation is scheduled for Phase 2.
          </p>
        </div>
      </div>

      {/* Quick Launch Cards */}
      <div className="space-y-4 mb-10">
        <h2 className="text-xs font-bold uppercase tracking-widest text-neutral-400">
          Explore Phase 1 Pages
        </h2>

        {/* 1. Customer Review Page */}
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
                    Customer Review Page
                  </h3>
                  <span className="text-[11px] font-mono text-neutral-400">/r/sai-furniture</span>
                </div>
                <p className="text-xs sm:text-sm text-neutral-600">
                  Matches Mockup 1: 1-5 star ratings, Marathi/Hindi/English drafts, genuine sentiment preservation, and separate Google Maps posting.
                </p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-neutral-400 group-hover:text-lime-600 group-hover:translate-x-1 transition-all shrink-0 mt-2" />
          </div>
        </Link>

        {/* 2. Business Dashboard */}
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
                </div>
                <p className="text-xs sm:text-sm text-neutral-600">
                  Matches Mockup 2: Demo analytics metrics, illustrative map preview, in-store QR code generator, and 3-generation trial display.
                </p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-neutral-400 group-hover:text-neutral-900 group-hover:translate-x-1 transition-all shrink-0 mt-2" />
          </div>
        </Link>

        {/* 3. Business Setup */}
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
                    Business Setup
                  </h3>
                  <span className="text-[11px] font-mono text-neutral-400">/setup</span>
                </div>
                <p className="text-xs sm:text-sm text-neutral-600">
                  Configure business name, dependent categories & subcategories, products, keyword tags, city, and verified Google Review HTTPS link.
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
          Core Ethical Principles
        </h3>
        <ul className="space-y-2.5 text-xs text-neutral-600">
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-lime-600 shrink-0 mt-0.5" />
            <span>
              <strong>Zero Review Gating:</strong> Google Review link is fully accessible for 1-star reviews as it is for 5-star reviews.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-lime-600 shrink-0 mt-0.5" />
            <span>
              <strong>No Hallucinations:</strong> The draft assistance respects customer sentiment and never invents purchases, services, or fake praise.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-lime-600 shrink-0 mt-0.5" />
            <span>
              <strong>Customer Autonomy:</strong> Customers can draft manually without AI, edit drafts freely, and post reviews themselves directly to Google.
            </span>
          </li>
        </ul>
      </div>
    </div>
  );
}
