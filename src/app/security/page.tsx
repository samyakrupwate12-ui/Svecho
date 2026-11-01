import React from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';
import { ShieldCheck, Lock, Eye, KeyRound, CheckCircle2, UserCheck, AlertTriangle } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Security & Responsible Use — Svecho',
  description: 'Verified security practices, data isolation, and responsible review standards on Svecho.',
};

export default function SecurityPage() {
  return (
    <main className="w-full max-w-3xl mx-auto px-4 py-8 sm:py-12">
      {/* Top Header */}
      <header className="flex items-center justify-between pb-6 border-b border-neutral-200/80 mb-8">
        <BrandLogo size="md" href="/" />
        <Link
          href="/"
          className="text-xs font-semibold text-neutral-600 hover:text-neutral-900 bg-neutral-100 hover:bg-neutral-200/80 px-3 py-1.5 rounded-full border border-neutral-200 transition-colors"
        >
          &larr; Back to Home
        </Link>
      </header>

      {/* Hero */}
      <div className="space-y-3 mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-lime-50 border border-lime-200 rounded-full text-xs font-semibold text-lime-800">
          <ShieldCheck className="w-3.5 h-3.5 text-lime-700" />
          <span>Trust &amp; Technical Safeguards</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-neutral-900 tracking-tight leading-tight">
          Security &amp; Responsible Use
        </h1>
        <p className="text-sm text-neutral-600 leading-relaxed max-w-xl">
          Svecho is built with practical security safeguards and strict review-integrity principles. We do not claim absolute security or formal certifications; instead, we implement verified technical controls.
        </p>
      </div>

      <div className="space-y-6">
        {/* Verified Technical Controls Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-neutral-200/90 shadow-2xs space-y-6">
          <h2 className="text-lg font-bold text-neutral-900 tracking-tight flex items-center gap-2">
            <Lock className="w-4 h-4 text-neutral-800" />
            <span>Verified Technical Controls</span>
          </h2>

          <div className="space-y-4 text-xs sm:text-sm text-neutral-600">
            <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200/80 space-y-1.5">
              <h3 className="font-bold text-neutral-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-lime-600 shrink-0" />
                <span>PostgreSQL Row Level Security (RLS)</span>
              </h3>
              <p className="leading-relaxed">
                Owner profiles and business configurations are protected by database-level Row Level Security policies. Each business owner can only query and modify their own records.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200/80 space-y-1.5">
              <h3 className="font-bold text-neutral-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-lime-600 shrink-0" />
                <span>Sanitized Public Endpoints</span>
              </h3>
              <p className="leading-relaxed">
                Visitors accessing public review pages (<code>/r/[slug]</code>) only receive public presentation fields (business name, category, products, keywords, city, and Google link). Owner IDs, credentials, and internal usage statistics are never selected or returned.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200/80 space-y-1.5">
              <h3 className="font-bold text-neutral-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-lime-600 shrink-0" />
                <span>Salted IP Hashing for Rate Limiting</span>
              </h3>
              <p className="leading-relaxed">
                To prevent automated quota exhaustion and denial-of-service attacks, incoming drafting requests are rate-limited using a salted SHA-256 hash of the visitor&apos;s IP address. Raw visitor IP addresses are not stored in database records.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200/80 space-y-1.5">
              <h3 className="font-bold text-neutral-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-lime-600 shrink-0" />
                <span>Encrypted Transport &amp; Authentication</span>
              </h3>
              <p className="leading-relaxed">
                All web traffic and Google Review destination links require HTTPS. Business owner session tokens are managed via secure Supabase SSR authentication cookies.
              </p>
            </div>
          </div>
        </div>

        {/* Responsible Review Standards Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-neutral-200/90 shadow-2xs space-y-6">
          <h2 className="text-lg font-bold text-neutral-900 tracking-tight flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-neutral-800" />
            <span>Responsible Review Standards</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200/80 space-y-1.5">
              <span className="font-bold text-neutral-900 block">Genuine Articulation</span>
              <p className="text-neutral-600 leading-relaxed">
                AI prompts are instructed strictly to reflect the customer&apos;s own stated sentiment without sugarcoating, apologies, or synthetic praise.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200/80 space-y-1.5">
              <span className="font-bold text-neutral-900 block">Customer in Control</span>
              <p className="text-neutral-600 leading-relaxed">
                Svecho never automatically posts to Google. Customers review, edit, and decide whether to copy and post their feedback.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200/80 space-y-1.5">
              <span className="font-bold text-neutral-900 block">Zero Review Gating</span>
              <p className="text-neutral-600 leading-relaxed">
                Every rating from 1 to 5 stars has identical, unrestricted access to the direct Google Review link at all times.
              </p>
            </div>
          </div>
        </div>

        {/* Responsible Disclosure & Security Reports */}
        <div className="p-6 bg-white rounded-3xl border border-neutral-200/90 shadow-2xs space-y-3">
          <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wider flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-lime-700" />
            <span>Responsible Disclosure</span>
          </h3>
          <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
            If you discover a vulnerability or security concern on Svecho, please disclose it responsibly by emailing{' '}
            <a href="mailto:samyak@svest.in" className="font-bold text-neutral-900 underline hover:text-lime-700">
              samyak@svest.in
            </a>
            . We appreciate constructive security feedback.
          </p>
        </div>
      </div>
    </main>
  );
}

