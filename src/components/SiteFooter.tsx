'use client';

import React from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';

export function SiteFooter() {
  return (
    <footer className="w-full border-t border-neutral-200/80 bg-white/70 backdrop-blur-xs mt-12 py-10 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Top row: Brand & Nav Links */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-neutral-200/70">
          <div className="space-y-1">
            <BrandLogo size="md" href="/" />
            <p className="text-xs text-neutral-500">
              Svecho is a venture of Svest.
            </p>
          </div>

          <nav aria-label="Legal and trust links" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-neutral-600">
            <Link href="/about" className="hover:text-neutral-900 transition-colors">
              About
            </Link>
            <Link href="/terms" className="hover:text-neutral-900 transition-colors">
              Terms & Conditions
            </Link>
            <Link href="/privacy" className="hover:text-neutral-900 transition-colors">
              Privacy Policy
            </Link>
            <Link href="/security" className="hover:text-neutral-900 transition-colors">
              Security & Use
            </Link>
            <Link href="/contact" className="hover:text-neutral-900 transition-colors">
              Contact
            </Link>
          </nav>
        </div>

        {/* Bottom row: Contact & Disclaimers */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11px] text-neutral-500 leading-relaxed">
          <div>
            <span>Support & Privacy inquiries: </span>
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

