import { publicPageMetadata } from '@/lib/seo';

export const metadata = publicPageMetadata("Terms & Conditions", "Read Svecho terms covering subscriptions, owner responsibilities, acceptable use and the limitations of AI-assisted review drafting.", "/terms");

import React from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';
import { FileText, ShieldAlert, Sparkles, Scale, ExternalLink } from 'lucide-react';


export default function TermsPage() {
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
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-neutral-100 border border-neutral-200 rounded-full text-xs font-semibold text-neutral-700">
          <FileText className="w-3.5 h-3.5 text-neutral-600" />
          <span>Terms of Service</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-neutral-900 tracking-tight leading-tight">
          Terms & Conditions
        </h1>
        <p className="text-xs text-neutral-500">
          Svecho is a venture of Svest. Contact:{' '}
          <a href="mailto:samyak@svest.in" className="text-neutral-700 underline font-medium hover:text-lime-700">
            samyak@svest.in
          </a>
        </p>
      </div>

      {/* Content Container */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-neutral-200/90 shadow-2xs space-y-8 text-neutral-700 text-sm leading-relaxed">
        {/* Section 1 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-neutral-900 tracking-tight flex items-center gap-2">
            <span>1. Description of the Service</span>
          </h2>
          <p>
            Svecho is an in-store review companion designed to assist business owners and customers. The platform provides business owners with customizable contextual prompts, QR codes, and a public review page where customers can articulate their genuine in-store experiences into drafts in their preferred language (English, Hindi, or Marathi).
          </p>
          <p>
            By accessing or using Svecho—whether as a business owner managing an account or as a visiting customer drafting feedback—you agree to be bound by these Terms &amp; Conditions.
          </p>
        </section>

        {/* Section 2 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-neutral-900 tracking-tight">
            2. Business Owner Accounts &amp; Responsibilities
          </h2>
          <p>
            Store owners registering on Svecho are responsible for:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
            <li>Providing accurate, lawful business profile details (name, category, offerings, and location).</li>
            <li>Supplying a genuine, verified HTTPS Google Review or Google Maps destination URL.</li>
            <li>Maintaining the confidentiality of account login credentials.</li>
            <li>All activities, profile updates, and settings configured under their account.</li>
          </ul>
        </section>

        {/* Section 3 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-neutral-900 tracking-tight flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-600" />
            <span>3. Acceptable Use &amp; Review Integrity</span>
          </h2>
          <p>
            Svecho is committed to authentic consumer transparency. Both store owners and visiting customers agree to adhere strictly to the following standards:
          </p>
          <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/80 space-y-2 text-xs text-amber-950">
            <p className="font-bold">Strict Prohibitions:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>No Fabricated Reviews:</strong> Generating or submitting fake reviews, synthetic interactions, or feedback for visits that never occurred is strictly prohibited.</li>
              <li><strong>No Impersonation:</strong> Impersonating another person, business, employee, or customer is prohibited.</li>
              <li><strong>No Incentivized Reviews:</strong> Offering discounts, financial compensation, free goods, or gifts in exchange for reviews is strictly prohibited.</li>
              <li><strong>No Review Gating:</strong> Business owners may not selectively filter or gate customers. Svecho guarantees equal, unfiltered access to the direct Google Review link for all ratings from 1 to 5 stars.</li>
            </ul>
          </div>
          <p className="text-xs text-neutral-600">
            Customers must provide firsthand, genuine visit details and must review, verify, and edit drafts before choosing to publish them to any platform.
          </p>
        </section>

        {/* Section 4 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-neutral-900 tracking-tight flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-lime-600" />
            <span>4. AI Draft Limitations &amp; Customer Autonomy</span>
          </h2>
          <p>
            Drafts created through Svecho are generated by automated artificial intelligence models to assist with language phrasing, grammar, and articulation.
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
            <li><strong>Drafts are Suggestions Only:</strong> AI drafts may not capture every nuance of a visit and may require editing, additions, or corrections.</li>
            <li><strong>No Automatic Posting:</strong> Svecho never automatically posts, publishes, or submits reviews to Google or any other service.</li>
            <li><strong>Customer Responsibility:</strong> The visiting customer retains sole control and responsibility for reviewing, editing, copying, and deciding whether to post content on Google or any external platform.</li>
          </ul>
        </section>

        {/* Section 5 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-neutral-900 tracking-tight flex items-center gap-2">
            <Scale className="w-4 h-4 text-neutral-700" />
            <span>5. Independence from Google</span>
          </h2>
          <p>
            Svecho is an independent tool and is not affiliated with, sponsored by, endorsed by, or partnered with Google LLC, Google Maps, or Alphabet Inc.
          </p>
          <p className="text-xs text-neutral-600">
            Svecho provides a direct link redirect to Google Review endpoints as configured by business owners. Svecho cannot guarantee review publication, retention, search visibility, search rankings, or review counts on Google.
          </p>
        </section>

        {/* Section 6 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-neutral-900 tracking-tight">
            6. Service Availability &amp; Modifications
          </h2>
          <p>
            Svecho is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis. While we strive for reliable uptime, service interruptions, database maintenance, API rate limits, or third-party AI provider outages may occur without advance notice.
          </p>
          <p>
            Svecho reserves the right to modify, adjust trial quotas, or update features to maintain platform health and security.
          </p>
        </section>

        {/* Section 7 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-neutral-900 tracking-tight">
            7. Account Suspension &amp; Abuse Prevention
          </h2>
          <p>
            We reserve the right to suspend, restrict, or deactivate business profiles or owner accounts that engage in review manipulation, spamming, abuse of generation endpoints, or violation of these Terms.
          </p>
        </section>

        {/* Section 8 */}
        <section className="space-y-3 pt-2 border-t border-neutral-200/70">
          <h2 className="text-base font-bold text-neutral-900 tracking-tight">
            8. Questions &amp; Inquiries
          </h2>
          <p className="text-xs sm:text-sm">
            For questions regarding these Terms &amp; Conditions, please contact us by email at{' '}
            <a href="mailto:samyak@svest.in" className="text-neutral-900 font-bold underline hover:text-lime-700">
              samyak@svest.in
            </a>.
          </p>
        </section>
      </div>
    </main>
  );
}


