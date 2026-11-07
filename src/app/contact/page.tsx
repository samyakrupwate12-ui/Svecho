import { publicPageMetadata } from '@/lib/seo';

export const metadata = publicPageMetadata("Contact & Support", "Contact the Svecho team for help with business setup, QR review codes, subscriptions, privacy questions or technical support.", "/contact");

import React from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';
import { Mail, HelpCircle, ShieldCheck, Lock } from 'lucide-react';


export default function ContactPage() {
  return (
    <main className="w-full max-w-2xl mx-auto px-4 py-8 sm:py-12">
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
          <Mail className="w-3.5 h-3.5 text-lime-700" />
          <span>Support &amp; Inquiries</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-neutral-900 tracking-tight leading-tight">
          Contact Us
        </h1>
        <p className="text-sm text-neutral-600 leading-relaxed">
          Svecho is a venture of Svest. All platform support, privacy requests, and security disclosures are handled directly via email.
        </p>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-neutral-200/90 shadow-2xs space-y-6">
        {/* Direct Email Pill */}
        <div className="p-5 rounded-2xl bg-lime-50/70 border border-lime-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-lime-900">
              Direct Contact Email
            </span>
            <p className="text-sm text-neutral-700">
              For general support, feedback, account inquiries, and privacy requests:
            </p>
          </div>
          <a
            href="mailto:samyak@svest.in"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold rounded-xl transition-all shadow-xs shrink-0"
          >
            <Mail className="w-3.5 h-3.5 text-lime-400" />
            <span>samyak@svest.in</span>
          </a>
        </div>

        {/* Areas of Inquiry */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <div className="p-4 rounded-2xl border border-neutral-200/80 bg-neutral-50/60 space-y-1.5">
            <div className="w-8 h-8 rounded-xl bg-white border border-neutral-200 flex items-center justify-center text-neutral-800">
              <HelpCircle className="w-4 h-4 text-lime-700" />
            </div>
            <h3 className="text-xs font-bold text-neutral-900">General Support</h3>
            <p className="text-[11px] text-neutral-600 leading-relaxed">
              Help with store setup, QR code generation, prompt categories, and account access.
            </p>
          </div>

          <div className="p-4 rounded-2xl border border-neutral-200/80 bg-neutral-50/60 space-y-1.5">
            <div className="w-8 h-8 rounded-xl bg-white border border-neutral-200 flex items-center justify-center text-neutral-800">
              <Lock className="w-4 h-4 text-lime-700" />
            </div>
            <h3 className="text-xs font-bold text-neutral-900">Privacy &amp; Data</h3>
            <p className="text-[11px] text-neutral-600 leading-relaxed">
              Data inquiries, identity-verified record deletion requests, and data handling questions.
            </p>
          </div>

          <div className="p-4 rounded-2xl border border-neutral-200/80 bg-neutral-50/60 space-y-1.5">
            <div className="w-8 h-8 rounded-xl bg-white border border-neutral-200 flex items-center justify-center text-neutral-800">
              <ShieldCheck className="w-4 h-4 text-lime-700" />
            </div>
            <h3 className="text-xs font-bold text-neutral-900">Security Reports</h3>
            <p className="text-[11px] text-neutral-600 leading-relaxed">
              Responsible vulnerability reports, abuse reports, or security disclosures.
            </p>
          </div>
        </div>

        {/* Operating Details Note */}
        <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200/70 text-xs text-neutral-600 space-y-1">
          <p className="font-semibold text-neutral-800">Notice on Contact Information:</p>
          <p>
            Svecho is operated as a venture of Svest. All correspondence is managed electronically via <a href="mailto:samyak@svest.in" className="underline font-medium text-neutral-800 hover:text-lime-700">samyak@svest.in</a>. No public physical office address or telephone support line is maintained at this time.
          </p>
        </div>
      </div>
    </main>
  );
}


