'use client';

import React from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';

function LinkedinIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

export function SiteFooter() {
  return (
    <footer className="w-full border-t border-neutral-200/80 bg-white/70 backdrop-blur-xs mt-12 py-10 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Top row: Brand & Nav Links */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-neutral-200/70">
          <div className="space-y-1.5">
            <BrandLogo size="md" href="/" />
            <p className="text-xs text-neutral-500">
              Svecho is a venture of Svest.
            </p>
            <div className="pt-0.5">
              <a
                href="https://www.linkedin.com/company/svest/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Svest on LinkedIn"
                className="inline-flex items-center gap-1.5 text-xs text-neutral-600 hover:text-[#0a66c2] transition-colors font-medium group"
              >
                <LinkedinIcon className="w-3.5 h-3.5 text-neutral-500 group-hover:text-[#0a66c2] transition-colors shrink-0" />
                <span>Svest on LinkedIn</span>
              </a>
            </div>
          </div>

          <nav aria-label="Legal and trust links" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-neutral-600">
            <Link href="/about" className="hover:text-neutral-900 transition-colors">
              About
            </Link>
            <Link href="/pricing" className="hover:text-neutral-900 transition-colors">
              Pricing
            </Link>
            <Link href="/terms" className="hover:text-neutral-900 transition-colors">
              Terms &amp; Conditions
            </Link>
            <Link href="/privacy" className="hover:text-neutral-900 transition-colors">
              Privacy Policy
            </Link>
            <Link href="/security" className="hover:text-neutral-900 transition-colors">
              Security &amp; Use
            </Link>
            <Link href="/contact" className="hover:text-neutral-900 transition-colors">
              Contact
            </Link>
          </nav>
        </div>

        {/* Bottom row: Contact & Disclaimers */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11px] text-neutral-500 leading-relaxed">
          <div>
            <span>Support &amp; Privacy inquiries: </span>
            <a
              href="mailto:samyak@svest.in"
              className="text-neutral-800 font-semibold underline underline-offset-2 hover:text-lime-700 transition-colors"
            >
              samyak@svest.in
            </a>
          </div>
          <p className="text-neutral-400">
            Independent platform. Not affiliated with, endorsed by, or sponsored by Google LLC.
          </p>
        </div>
      </div>
    </footer>
  );
}
