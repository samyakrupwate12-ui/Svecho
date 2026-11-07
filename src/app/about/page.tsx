import { publicPageMetadata } from '@/lib/seo';

export const metadata = publicPageMetadata("About Svecho by Svest", "Meet Svecho, a venture of Svest helping local businesses collect honest customer reviews through QR codes and multilingual review drafts.", "/about");

import React from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';
import { Sparkles, Store, MessageSquareHeart, Languages, ArrowRight } from 'lucide-react';


export default function AboutPage() {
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
          <Sparkles className="w-3.5 h-3.5 text-lime-600" />
          <span>A Venture of Svest</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-neutral-900 tracking-tight leading-tight">
          About Svecho
        </h1>
        <p className="text-sm text-neutral-600 leading-relaxed">
          Svecho is a review-drafting companion designed to help local business owners and customers bridge the gap between an in-store experience and an articulate, genuine online review.
        </p>
      </div>

      {/* Core Mission Cards */}
      <div className="space-y-4">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-neutral-200/90 shadow-2xs space-y-4">
          <div className="w-10 h-10 rounded-2xl bg-lime-100 border border-lime-200 flex items-center justify-center text-lime-800">
            <MessageSquareHeart className="w-5 h-5 text-lime-700" />
          </div>
          <h2 className="text-lg font-bold text-neutral-900 tracking-tight">
            Why We Built Svecho
          </h2>
          <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
            Most happy customers leave a store intending to write a review, but often struggle with finding the right words or facing a blank text box. Svecho replaces blank input forms with intuitive star ratings, product tags, and domain keyword chips. With one tap, customers can generate an authentic draft reflecting their own stated sentiment in English, Hindi, or Marathi.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white rounded-3xl p-6 border border-neutral-200/90 shadow-2xs space-y-3">
            <div className="w-9 h-9 rounded-xl bg-neutral-100 border border-neutral-200 flex items-center justify-center text-neutral-700">
              <Store className="w-4 h-4 text-neutral-800" />
            </div>
            <h3 className="text-sm font-bold text-neutral-900">For Business Owners</h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
              Generate store QR codes, configure products and categories, and give visiting customers a quick, respectful way to share honest feedback directly on Google.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-neutral-200/90 shadow-2xs space-y-3">
            <div className="w-9 h-9 rounded-xl bg-neutral-100 border border-neutral-200 flex items-center justify-center text-neutral-700">
              <Languages className="w-4 h-4 text-neutral-800" />
            </div>
            <h3 className="text-sm font-bold text-neutral-900">Multilingual Articulation</h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
              Customers can generate and review drafts in English, conversational Hindi (हिंदी script), or Marathi (मराठी script), ensuring natural and comfortable communication.
            </p>
          </div>
        </div>

        {/* Relationship note */}
        <div className="bg-white rounded-3xl p-6 border border-neutral-200/90 shadow-2xs space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">
            Organization &amp; Independence
          </span>
          <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
            Svecho is developed as a venture of Svest. Svecho is independent of Google and is not affiliated with, sponsored by, or endorsed by Google LLC or Google Maps.
          </p>
          <div className="pt-2">
            <a
              href="mailto:samyak@svest.in"
              className="text-xs font-semibold text-neutral-900 hover:text-lime-700 underline underline-offset-2"
            >
              Contact our team at samyak@svest.in &rarr;
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}


