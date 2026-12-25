import { publicPageMetadata } from '@/lib/seo';

export const metadata = publicPageMetadata("Privacy Policy", "Learn how Svecho handles business account information, customer review drafts, data storage and privacy requests.", "/privacy");

import React from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';
import { Shield, Lock, Database, Cpu, Cookie, UserX, ExternalLink } from 'lucide-react';


export default function PrivacyPage() {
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
          <Shield className="w-3.5 h-3.5 text-lime-700" />
          <span>Privacy &amp; Data Handling</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-neutral-900 tracking-tight leading-tight">
          Privacy Policy
        </h1>
        <p className="text-xs text-neutral-500">
          Svecho is a venture of Svest. Contact:{' '}
          <a href="mailto:samyak@svest.in" className="text-neutral-700 underline font-medium hover:text-lime-700">
            samyak@svest.in
          </a>
        </p>
        <p className="text-xs text-neutral-500 italic">
          No physical business address or registered legal entity details have been supplied. All privacy, data access, and deletion inquiries are handled directly via email at samyak@svest.in.
        </p>
      </div>

      {/* Content Container */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-neutral-200/90 shadow-2xs space-y-8 text-neutral-700 text-sm leading-relaxed">
        {/* Section 1 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-neutral-900 tracking-tight flex items-center gap-2">
            <Lock className="w-4 h-4 text-neutral-700" />
            <span>1. Business Owner Information</span>
          </h2>
          <p>
            When a business owner creates an account or manages a store profile on Svecho, we collect and store:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
            <li><strong>Account Credentials:</strong> Email address and encrypted password hash, managed through Supabase Authentication.</li>
            <li><strong>Business Profile Data:</strong> Business name, unique store slug, category, subcategory, products/services list, domain keywords, city, street address (if supplied), and verified HTTPS Google Review link.</li>
            <li><strong>Usage Counters:</strong> Counters tracking the number of AI drafts created, in-flight draft reservations, trial quota allowances, and review link interactions.</li>
          </ul>
        </section>

        {/* Section 2 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-neutral-900 tracking-tight flex items-center gap-2">
            <Database className="w-4 h-4 text-neutral-700" />
            <span>2. Customer Review Drafts &amp; Usage Information</span>
          </h2>
          <p>
            When you use a business&rsquo;s public review page to generate a draft, we collect the information needed to process your request and operate the service. This includes:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
            <li>Your selected star rating, product or service, and preferred language.</li>
            <li>The generated draft, or information about an unsuccessful generation request.</li>
            <li>The date and time of the request and the business it relates to.</li>
            <li>Technical identifiers used to recognize repeat requests, manage usage limits, and help prevent misuse.</li>
          </ul>
          <p>
            We also use a pseudonymous identifier derived from your IP address to support usage limits and misuse prevention. This identifier is not anonymous. Raw IP addresses are not stored in our draft records.
          </p>
        </section>

        {/* Section 3 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-neutral-900 tracking-tight flex items-center gap-2">
            <Cpu className="w-4 h-4 text-neutral-700" />
            <span>3. Keywords, Notes &amp; Free-Text Input Processing</span>
          </h2>
          <p>
            When requesting a review draft, the customer&apos;s selected keyword chips and typed experience notes are processed in server memory and transmitted securely to our AI inference processor (Groq) to construct the draft.
          </p>
          <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200/80 space-y-2 text-xs text-neutral-800">
            <p className="font-bold">Important Clarifications on Note Content:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>While customer keywords and raw experience notes are not stored in separate plaintext database fields in our tables, <strong>the resulting generated review draft is stored in the database and may incorporate information supplied in those notes</strong>.</li>
              <li>The review form does not ask visitors for personal identity details (such as names, phone numbers, or email addresses). However, free-text note fields can contain personal information if entered by the visitor.</li>
            </ul>
          </div>
        </section>

        {/* Section 4 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-neutral-900 tracking-tight">
            4. Purposes of Data Processing
          </h2>
          <p>We process the data described above exclusively for:</p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
            <li><strong>Draft Generation:</strong> Producing natural, authentic review suggestions matching customer sentiment and language choice.</li>
            <li><strong>Quota Management:</strong> Enforcing trial draft allowances per business profile.</li>
            <li><strong>Duplicate Request Prevention:</strong> Returning the cached draft for identical retries without re-consuming quota.</li>
            <li><strong>Abuse Prevention &amp; Rate Limiting:</strong> Protecting infrastructure from automated spamming and denial-of-service attempts via pseudonymous IP hashes.</li>
          </ul>
        </section>

        {/* Section 5 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-neutral-900 tracking-tight">
            5. Third-Party Service Providers &amp; Processors
          </h2>
          <p>
            Svecho utilizes select cloud infrastructure partners to provide the service:
          </p>
          <div className="space-y-2.5 text-xs sm:text-sm">
            <div className="p-3.5 rounded-2xl border border-neutral-200 bg-neutral-50/60">
              <div className="flex items-center justify-between">
                <span className="font-bold text-neutral-900">Groq, Inc.</span>
                <a
                  href="https://groq.com/privacy-policy/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-lime-700 hover:text-lime-800 font-semibold"
                >
                  Privacy Policy <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <p className="text-xs text-neutral-600 mt-1">
                Processes structured visit prompts (rating, language, product, notes, keywords, business context) to generate review drafts via server-side API requests.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl border border-neutral-200 bg-neutral-50/60">
              <div className="flex items-center justify-between">
                <span className="font-bold text-neutral-900">Supabase, Inc.</span>
                <a
                  href="https://supabase.com/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-lime-700 hover:text-lime-800 font-semibold"
                >
                  Privacy Policy <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <p className="text-xs text-neutral-600 mt-1">
                Provides PostgreSQL database storage with Row Level Security (RLS) and handles owner authentication services.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl border border-neutral-200 bg-neutral-50/60">
              <div className="flex items-center justify-between">
                <span className="font-bold text-neutral-900">Vercel, Inc.</span>
                <a
                  href="https://vercel.com/legal/privacy-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-lime-700 hover:text-lime-800 font-semibold"
                >
                  Privacy Policy <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <p className="text-xs text-neutral-600 mt-1">
                Provides web application hosting, content delivery, and serverless compute infrastructure.
              </p>
            </div>
          </div>
        </section>

        {/* Section 6 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-neutral-900 tracking-tight">
            6. Distinction Between Svecho and Google
          </h2>
          <p>
            Svecho is an independent drafting companion. Svecho does not post to Google. When a customer copies review text and opens Google, any submission is made directly on Google&apos;s platform under Google&apos;s Terms of Service and Privacy Policy.
          </p>
          <p className="text-xs text-neutral-600 font-medium">
            Requesting deletion of records in Svecho does not and cannot delete or modify reviews previously published on Google.
          </p>
        </section>

        {/* Section 7 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-neutral-900 tracking-tight flex items-center gap-2">
            <Cookie className="w-4 h-4 text-neutral-700" />
            <span>7. Cookies, Analytics &amp; Infrastructure Logs</span>
          </h2>
          <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
            <li><strong>Authentication Cookies:</strong> Necessary session cookies are utilized via Supabase SSR exclusively for authenticating business owners across protected owner dashboard and profile setup routes. Customers browsing public review pages do not receive authentication cookies.</li>
            <li><strong>Marketing Analytics:</strong> No third-party marketing, behavioral advertising, or tracking analytics tools (such as Google Analytics or Meta Pixel) were identified in the current application codebase. Deployment-level analytics (e.g. Vercel Web Analytics, if enabled on hosting) are managed separately.</li>
            <li><strong>Infrastructure Logs:</strong> While Svecho does not log customer reviews in application logs, we cannot guarantee zero infrastructure logging. Cloud hosting and edge routing providers (such as Vercel and Supabase) may record standard HTTP access logs (such as request paths, IP addresses, and user-agents) for security and routing purposes.</li>
          </ul>
        </section>

        {/* Section 8 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-neutral-900 tracking-tight flex items-center gap-2">
            <UserX className="w-4 h-4 text-neutral-700" />
            <span>8. Data Retention &amp; Account Deletion</span>
          </h2>
          <p>
            <strong>No Self-Service Deletion:</strong> There is currently no self-service account deletion control in the Svecho web interface.
          </p>
          <p>
            <strong>Deletion Requests:</strong> Business owners may request deletion of their account and associated data by emailing{' '}
            <a href="mailto:samyak@svest.in" className="text-neutral-900 font-bold underline hover:text-lime-700">
              samyak@svest.in
            </a>
            , subject to appropriate identity verification.
          </p>
          <p>
            Upon manual account deletion, database foreign-key cascading automatically purges:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm">
            <li>The owner&apos;s authentication record and email.</li>
            <li>The business profile and configuration details.</li>
            <li>All associated draft reservation records and stored draft texts for that business.</li>
          </ul>
          <p className="text-xs text-neutral-600">
            Please note that we do not promise immediate erasure from encrypted database backups or third-party service provider logs, which follow their respective retention and purge schedules. Formal automated data retention and cleanup schedules have not yet been formalized.
          </p>
        </section>

        {/* Section 9 */}
        <section className="space-y-3 pt-2 border-t border-neutral-200/70">
          <h2 className="text-base font-bold text-neutral-900 tracking-tight">
            9. Privacy Contact
          </h2>
          <p className="text-xs sm:text-sm">
            For any questions, concerns, or requests regarding this Privacy Policy or your data, please contact:
          </p>
          <p className="text-xs sm:text-sm font-semibold text-neutral-900">
            Support &amp; Privacy: <a href="mailto:samyak@svest.in" className="underline hover:text-lime-700">samyak@svest.in</a>
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold">Gym registrations and membership records</h2>
          <p>Participating gyms collect names, mobile numbers, plan preferences, start dates and optional WhatsApp permission. The gym owner manages registration, membership dates, payment records and reminder history in Supabase. Public registration pages show the gym name and available plans. Gym records are kept separate from review drafting.</p>
          <p>Owners can export member records and open a WhatsApp draft with a member’s number and message. WhatsApp receives this information when the draft opens. Owners confirm payments manually. Contact the gym to opt out, correct your details or request deletion. Archiving a member retains their history.</p>
          <p>The gym demo saves edits in this browser. Use fictional details only and reset the demo to remove your changes.</p>
        </section>
      </div>
    </main>
  );
}


