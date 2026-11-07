import React from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';
import { Check, Zap, Star } from 'lucide-react';
import { PLAN_LIST } from '@/lib/plans';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Pricing — Svecho',
  description: 'Simple, one-time pricing for Svecho Premium. 1, 2 or 3 years of access with no automatic renewals. Choose your access period.',
  alternates: {
    canonical: 'https://svecho.in/pricing',
  },
};

export default function PricingPage() {
  return (
    <main className="w-full max-w-4xl mx-auto px-4 py-8 sm:py-12">
      {/* Header */}
      <header className="flex items-center justify-between pb-6 border-b border-neutral-200/80 mb-10">
        <BrandLogo size="md" href="/" />
        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="text-xs font-semibold text-neutral-600 hover:text-neutral-900 px-3 py-1.5 rounded-full hover:bg-neutral-100 transition-colors"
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

      {/* Hero */}
      <div className="text-center space-y-3 mb-12">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-lime-50 border border-lime-200 rounded-full text-xs font-semibold text-lime-800">
          <Zap className="w-3.5 h-3.5 text-lime-600" />
          <span>Premium Plans</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-neutral-900 tracking-tight leading-tight">
          Simple pricing for your business
        </h1>
        <p className="text-sm sm:text-base text-neutral-600 max-w-xl mx-auto leading-relaxed">
          Choose your access period. Pay once, with no automatic renewals.
        </p>
      </div>

      {/* Pricing cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10">
        {PLAN_LIST.map((plan) => {
          const isHighlighted = plan.id === 'two_years';
          return (
            <div
              key={plan.id}
              className={`
                relative rounded-3xl p-6 border flex flex-col
                ${isHighlighted
                  ? 'bg-neutral-900 border-neutral-800 shadow-xl ring-2 ring-lime-400'
                  : 'bg-white border-neutral-200 shadow-sm hover:border-neutral-300'}
                transition-all
              `}
            >
              {/* Badge */}
              {plan.badge && (
                <div
                  className={`
                    absolute -top-3 left-1/2 -translate-x-1/2
                    inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap
                    ${isHighlighted
                      ? 'bg-lime-400 text-neutral-900'
                      : 'bg-neutral-100 border border-neutral-200 text-neutral-700'}
                  `}
                >
                  <Star className="w-3 h-3" />
                  {plan.badge}
                </div>
              )}

              {/* Plan name & price */}
              <div className="mb-5 mt-2">
                <p className={`text-xs font-bold uppercase tracking-widest mb-1 ${isHighlighted ? 'text-lime-400' : 'text-neutral-500'}`}>
                  {plan.validityLabel}
                </p>
                <div className="flex items-baseline gap-1">
                  <span className={`text-4xl font-black tracking-tight ${isHighlighted ? 'text-white' : 'text-neutral-900'}`}>
                    {plan.priceDisplay}
                  </span>
                  <span className={`text-sm font-medium ${isHighlighted ? 'text-neutral-400' : 'text-neutral-500'}`}>
                    one-time
                  </span>
                </div>
              </div>

              {/* Features */}
              <ul className="space-y-2.5 mb-6 flex-1">
                {plan.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <Check
                      className={`w-4 h-4 shrink-0 mt-0.5 ${isHighlighted ? 'text-lime-400' : 'text-lime-600'}`}
                    />
                    <span className={`text-sm leading-snug ${isHighlighted ? 'text-neutral-300' : 'text-neutral-700'}`}>
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              {/* Draft allowance & limits */}
              <div
                className={`text-[11px] leading-relaxed mb-5 p-3 rounded-2xl border ${
                  isHighlighted
                    ? 'bg-neutral-800/80 border-neutral-700 text-neutral-300'
                    : 'bg-neutral-50 border-neutral-200/80 text-neutral-600'
                }`}
              >
                <span className={`font-bold block mb-0.5 ${isHighlighted ? 'text-white' : 'text-neutral-900'}`}>
                  Draft Allowance &amp; Usage
                </span>
                Includes up to 10 AI-assisted customer review drafts during your active access period. Quotas are account-level with no automatic periodic reset; usage is tracked live in your dashboard.
              </div>

              {/* CTA */}
              <Link
                href={`/payment?plan=${plan.id}`}
                className={`
                  inline-flex items-center justify-center gap-2
                  w-full py-3 px-4
                  font-bold text-sm rounded-2xl transition-all
                  ${isHighlighted
                    ? 'bg-lime-400 hover:bg-lime-300 text-neutral-900 shadow-sm'
                    : 'bg-neutral-900 hover:bg-neutral-800 text-white shadow-xs'}
                `}
              >
                {plan.ctaLabel}
              </Link>
            </div>
          );
        })}
      </div>

      {/* One-time purchase note */}
      <div className="bg-white border border-neutral-200 rounded-2xl p-5 mb-8 text-center space-y-1.5">
        <p className="text-sm font-bold text-neutral-900">Pay once for your chosen subscription period.</p>
        <p className="text-xs text-neutral-500 leading-relaxed">
          No automatic renewals. Access runs for the purchased duration from the date of payment. Renew early to extend your existing expiry date.
          Payment processing is handled securely by Razorpay.
        </p>
      </div>

      {/* FAQ-lite */}
      <div className="space-y-4 mb-10">
        <h2 className="text-xs font-bold uppercase tracking-widest text-neutral-400 text-center">Common questions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            {
              q: 'What does Premium include?',
              a: 'AI-assisted review drafting in English, Hindi and Marathi, a personalised business review page, two branded QR stickers supplied once, initial setup, support throughout your subscription, and your business dashboard.',
            },
            {
              q: 'How does the AI draft quota work?',
              a: 'Your account starts with a free trial quota. Premium access maintains that quota during your access period. Current usage is visible on your dashboard.',
            },
            {
              q: 'Can I renew after my plan expires?',
              a: 'Yes. You can purchase a new plan at any time. If you have an active plan, the new duration extends from your existing expiry date.',
            },
            {
              q: 'Are replacement stickers included?',
              a: 'Each plan includes two branded QR stickers supplied once. Replacement stickers are charged separately.',
            },
          ].map(({ q, a }, idx) => (
            <div key={idx} className="bg-white border border-neutral-200 rounded-2xl p-4 space-y-1">
              <p className="text-sm font-bold text-neutral-900">{q}</p>
              <p className="text-xs text-neutral-500 leading-relaxed">{a}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="text-center space-y-3">
        <p className="text-xs text-neutral-500">
          Questions?{' '}
          <Link href="/contact" className="font-semibold text-neutral-900 underline underline-offset-2 hover:text-lime-700 transition-colors">
            Contact us
          </Link>{' '}
          or email{' '}
          <a href="mailto:samyak@svest.in" className="font-semibold text-neutral-900 underline underline-offset-2 hover:text-lime-700 transition-colors">
            samyak@svest.in
          </a>
        </p>
        <p className="text-[11px] text-neutral-400">
          Svecho is a venture of Svest. Independent platform. Not affiliated with Google LLC.
        </p>
      </div>
    </main>
  );
}


