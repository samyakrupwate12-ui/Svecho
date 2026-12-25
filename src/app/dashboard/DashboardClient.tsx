'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';
import { MapPlaceholder } from '@/components/MapPlaceholder';
import { QrCodeCard } from '@/components/QrCodeCard';
import { BottomNav, NavTab } from '@/components/BottomNav';
import { logoutAction } from '@/lib/auth/actions';
import { BusinessProfile } from '@/types/business';
import {
  Store,
  ChevronDown,
  ChevronRight,
  FileText,
  Link2,
  ExternalLink,
  Edit3,
  Sparkles,
  Info,
  CheckCircle2,
  User,
  X,
  LogOut,
  Clock,
  Inbox,
  Crown,
  ArrowRight,
} from 'lucide-react';

interface DashboardClientProps {
  initialProfile: BusinessProfile;
  userEmail: string | null;
  isDemoFallback?: boolean;
}

/** Returns a human-readable expiry string or null for lifetime */
function formatExpiry(profile: BusinessProfile): string | null {
  if (profile.premiumLifetime) return 'Lifetime access — no expiry';
  if (!profile.premiumExpiresAt) return null;
  const expiry = new Date(profile.premiumExpiresAt);
  const now = new Date();
  if (expiry <= now) return null; // expired
  return `Valid until ${expiry.toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}`;
}

/** Returns true if the user currently has active Premium access */
function isPremiumActive(profile: BusinessProfile): boolean {
  if (profile.premiumLifetime) return true;
  if (!profile.premiumExpiresAt) return false;
  return new Date(profile.premiumExpiresAt) > new Date();
}

export function DashboardClient({
  initialProfile,
  userEmail,
  isDemoFallback = false,
}: DashboardClientProps) {
  const [profile] = useState<BusinessProfile>(initialProfile);
  const [currentTab, setCurrentTab] = useState<NavTab>('home');
  const [showProfileDrawer, setShowProfileDrawer] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await logoutAction();
  };

  const draftsCount = profile.draftsCreated ?? 0;
  const clicksCount = profile.googleClicks ?? 0;
  const premiumActive = isPremiumActive(profile);
  const expiryLabel = formatExpiry(profile);
  const planLabel = profile.premiumPlanId === 'yearly' ? '1 Year' :
                    profile.premiumPlanId === 'two_years' ? '2 Years' :
                    profile.premiumPlanId === 'three_years' ? '3 Years' :
                    profile.premiumPlanId === 'lifetime' ? 'Lifetime' : null;

  return (
    <div className="w-full min-h-screen flex flex-col justify-between">
      {/* Container simulating mobile frame on desktop while responsive on all devices */}
      <main className="w-full max-w-md mx-auto px-4 pt-6 pb-24 sm:px-6">
        {/* Top Header */}
        <header className="flex items-center justify-between pb-4">
          <BrandLogo size="md" href="/dashboard" />

          {/* User profile avatar from mockup */}
          <button
            onClick={() => setShowProfileDrawer(true)}
            className="relative w-10 h-10 rounded-full overflow-hidden border-2 border-white shadow-xs focus:outline-none focus:ring-2 focus:ring-lime-500 cursor-pointer"
            aria-label="View business profile details"
          >
            <div className="w-full h-full bg-gradient-to-br from-amber-700 to-neutral-900 flex items-center justify-center text-white font-bold text-xs">
              <span>{profile.name ? profile.name.slice(0, 2).toUpperCase() : 'ME'}</span>
            </div>
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-lime-500 border-2 border-white rounded-full"></span>
          </button>
        </header>

        {/* Demo fallback notice if running without Supabase env credentials */}
        {isDemoFallback && (
          <div className="mb-4 p-3.5 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-2.5 text-xs text-amber-900">
            <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Database not connected:</strong> Viewing local fallback. Add your Supabase credentials to <code className="bg-amber-100 px-1 py-0.5 rounded font-mono text-[11px]">.env.local</code> to enable real database persistence.
            </p>
          </div>
        )}

        {/* Headline matching mockup */}
        <div className="mt-2 mb-5">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight leading-tight">
            Your voice, <span className="text-lime-600 doodle-underline">amplified.</span>
          </h1>
        </div>

        {/* Business Selector Pill / Summary */}
        <div className="mb-6">
          <button
            onClick={() => setShowProfileDrawer(true)}
            className="w-full flex items-center justify-between p-3.5 bg-white rounded-2xl border border-neutral-200/90 shadow-2xs hover:border-neutral-300 transition-all cursor-pointer group text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-lime-50 border border-lime-100 flex items-center justify-center text-neutral-800">
                <Store className="w-5 h-5 text-neutral-800" />
              </div>
              <div className="truncate pr-2">
                <h2 className="text-base font-bold text-neutral-900 group-hover:text-lime-700 transition-colors truncate">
                  {profile.name}
                </h2>
                <p className="text-xs text-neutral-500 truncate">
                  {profile.category} · {profile.city}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-neutral-400 group-hover:text-neutral-700 shrink-0">
              <span className="text-xs font-semibold text-lime-700 hidden sm:inline">Settings</span>
              <ChevronDown className="w-5 h-5" />
            </div>
          </button>
        </div>

        {/* Tab content conditional display */}
        {currentTab === 'activity' ? (
          /* Activity View: Honest empty state for real accounts */
          <div className="space-y-4 mb-6 animate-in fade-in">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                Recent Customer Activity
              </h3>
              <span className="text-[11px] font-medium text-neutral-400">Live Stream</span>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-neutral-200 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-lime-50 border border-lime-100 flex items-center justify-center text-lime-700 mx-auto">
                <Inbox className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-neutral-900">No customer activity yet</h4>
              <p className="text-xs text-neutral-500 max-w-xs mx-auto leading-relaxed">
                When customers scan your QR code, explore drafts, and open your Google Review page, their real activity events will appear here.
              </p>
              <div className="pt-2">
                <button
                  onClick={() => setCurrentTab('qrcode')}
                  className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                >
                  View In-Store QR Code &rarr;
                </button>
              </div>
            </div>

            <button
              onClick={() => setCurrentTab('home')}
              className="w-full py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-xl text-xs font-bold transition-colors cursor-pointer"
            >
              &larr; Back to Dashboard Home
            </button>
          </div>
        ) : currentTab === 'qrcode' ? (
          /* Fullscreen QR Code View */
          <div className="space-y-4 mb-6 animate-in fade-in">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              In-Store QR Code
            </h3>
            <QrCodeCard slug={profile.slug} businessName={profile.name} />
            <button
              onClick={() => setCurrentTab('home')}
              className="w-full py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-xl text-xs font-bold transition-colors cursor-pointer"
            >
              &larr; Back to Dashboard Home
            </button>
          </div>
        ) : (
          /* Home Dashboard Tab */
          <div className="space-y-5">
            {/* DASHBOARD label */}
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-widest text-neutral-400">
                Dashboard Overview
              </span>
              <span className="text-[11px] font-semibold text-lime-700 bg-lime-50 px-2 py-0.5 rounded-full border border-lime-200">
                Owner Verified
              </span>
            </div>

            <Link href="/gym" className="flex justify-between rounded-2xl border border-lime-200 bg-lime-50 p-4 text-sm font-bold text-lime-950">
              Gym management <span>Open &rarr;</span>
            </Link>

            {/* Metrics Row - Honest counts */}
            <div className="grid grid-cols-2 gap-3.5">
              {/* Metric 1: Drafts created */}
              <div className="bg-white rounded-3xl p-4 sm:p-5 border border-neutral-200/90 shadow-2xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-lime-50 border border-lime-100 flex items-center justify-center text-neutral-800">
                    <FileText className="w-4 h-4 text-neutral-800" />
                  </div>
                  <span className="text-[11px] font-medium text-neutral-400">Total</span>
                </div>
                <div>
                  <div className="text-3xl font-black text-neutral-900 tracking-tight">
                    {draftsCount}
                  </div>
                  <p className="text-xs text-neutral-500 font-medium mt-0.5">
                    Drafts created
                  </p>
                </div>
              </div>

              {/* Metric 2: Google link clicks */}
              <div className="bg-white rounded-3xl p-4 sm:p-5 border border-neutral-200/90 shadow-2xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-lime-50 border border-lime-100 flex items-center justify-center text-neutral-800">
                    <Link2 className="w-4 h-4 text-neutral-800" />
                  </div>
                  <span className="text-[11px] font-medium text-neutral-400">Total</span>
                </div>
                <div>
                  <div className="text-3xl font-black text-neutral-900 tracking-tight">
                    {clicksCount}
                  </div>
                  <p className="text-xs text-neutral-500 font-medium mt-0.5">
                    Google link clicks
                  </p>
                </div>
              </div>
            </div>

            {/* "Your business on the map" card */}
            <div className="bg-white rounded-3xl p-5 border border-neutral-200/90 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-neutral-900 tracking-tight">
                    Your business on the map
                  </h3>
                  <p className="text-xs text-neutral-500 flex items-center gap-1 mt-0.5">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-lime-500"></span>
                    {profile.city}
                  </p>
                </div>
                <Link
                  href="/setup"
                  className="p-1.5 text-neutral-400 hover:text-neutral-700 transition-colors"
                  aria-label="Edit location on setup page"
                >
                  <ChevronRight className="w-5 h-5" />
                </Link>
              </div>

              {/* Illustrative map placeholder preview */}
              <MapPlaceholder businessName={profile.name} city={profile.city} />
            </div>

            {/* "Turn visits into voices" QR Card */}
            <QrCodeCard slug={profile.slug} businessName={profile.name} />

            {/* Subscription / Plan Status */}
            {premiumActive ? (
              /* Active Premium */
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-lime-200 shadow-2xs space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <Crown className="w-3.5 h-3.5 text-lime-600" />
                      <span className="font-bold text-neutral-800">
                        Svecho Premium{planLabel ? ` — ${planLabel}` : ''}
                      </span>
                    </div>
                    <p className="text-[11px] text-neutral-500">
                      {expiryLabel ?? 'Premium access active'}
                    </p>
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-lime-100 text-lime-800">
                    Active
                  </span>
                </div>

                {/* Draft usage */}
                <div className="pt-1 border-t border-neutral-100">
                  <div className="flex items-center justify-between text-[11px] text-neutral-500 mb-1.5">
                    <span>AI drafts</span>
                    <span className="font-semibold text-neutral-700">Unlimited</span>
                  </div>
                </div>
              </div>
            ) : (
              /* Trial / No plan */
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-neutral-200/90 shadow-2xs space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="space-y-0.5">
                    <span className="font-bold text-neutral-800">
                      {Math.min(3, draftsCount)} / 3 free trial drafts used
                    </span>
                    <p className="text-[11px] text-neutral-400">
                      Starter trial: 3 AI-assisted drafts included
                    </p>
                  </div>
                  <span
                    className={`text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                      draftsCount >= 3 ? 'bg-amber-100 text-amber-800' : 'bg-neutral-100 text-neutral-600'
                    }`}
                  >
                    {draftsCount >= 3 ? 'Quota Reached' : 'Free Trial'}
                  </span>
                </div>

                {/* Progress bar with lime fill */}
                <div className="w-full h-2 bg-neutral-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      draftsCount >= 3 ? 'bg-amber-500' : 'bg-lime-500'
                    }`}
                    style={{ width: `${Math.min(100, (draftsCount / 3) * 100)}%` }}
                  />
                </div>

                {/* Upgrade CTA */}
                <Link
                  href="/pricing"
                  className="flex items-center justify-between w-full mt-1 px-3 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs group"
                >
                  <span>Upgrade to Premium</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Profile Details Drawer / Modal */}
      {showProfileDrawer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-neutral-200 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-lime-50 flex items-center justify-center text-lime-800">
                  <Store className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-neutral-900 text-lg">Business Profile</h3>
                  {userEmail && <p className="text-xs text-neutral-400">{userEmail}</p>}
                </div>
              </div>
              <button
                onClick={() => setShowProfileDrawer(false)}
                className="p-1 rounded-full text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="font-semibold text-neutral-400 uppercase tracking-wider text-[10px]">Name</span>
                <p className="font-bold text-neutral-800 text-sm">{profile.name}</p>
              </div>

              <div>
                <span className="font-semibold text-neutral-400 uppercase tracking-wider text-[10px]">Public URL Slug</span>
                <p className="font-mono text-lime-700 text-xs">/r/{profile.slug}</p>
              </div>

              <div>
                <span className="font-semibold text-neutral-400 uppercase tracking-wider text-[10px]">Category &amp; Subcategory</span>
                <p className="text-neutral-800">{profile.category} &bull; {profile.subcategory}</p>
              </div>

              <div>
                <span className="font-semibold text-neutral-400 uppercase tracking-wider text-[10px]">Location</span>
                <p className="text-neutral-800">{profile.city}</p>
                {profile.address && <p className="text-neutral-500 text-[11px]">{profile.address}</p>}
              </div>

              <div>
                <span className="font-semibold text-neutral-400 uppercase tracking-wider text-[10px]">Products / Services</span>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {profile.productsServices?.length > 0 ? (
                    profile.productsServices.map((prod, idx) => (
                      <span key={idx} className="px-2 py-0.5 bg-neutral-100 rounded-md text-neutral-700 font-medium">
                        {prod}
                      </span>
                    ))
                  ) : (
                    <span className="text-neutral-400 italic">None configured yet</span>
                  )}
                </div>
              </div>

              <div>
                <span className="font-semibold text-neutral-400 uppercase tracking-wider text-[10px]">Google Review URL</span>
                <p className="font-mono text-[11px] text-lime-700 truncate">{profile.googleReviewUrl}</p>
              </div>

              {/* Subscription status in drawer */}
              <div>
                <span className="font-semibold text-neutral-400 uppercase tracking-wider text-[10px]">Plan</span>
                <p className="text-neutral-800">
                  {premiumActive
                    ? `Premium${planLabel ? ` — ${planLabel}` : ''}`
                    : 'Free Trial'}
                </p>
                {expiryLabel && <p className="text-[11px] text-neutral-500 mt-0.5">{expiryLabel}</p>}
              </div>
            </div>

            <div className="pt-2 space-y-2">
              <div className="flex items-center justify-between gap-3">
                <Link
                  href="/setup"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 bg-lime-500 hover:bg-lime-600 text-neutral-900 font-bold text-xs rounded-xl transition-all shadow-xs"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit Profile in /setup
                </Link>
                <button
                  onClick={() => setShowProfileDrawer(false)}
                  className="px-4 py-2.5 text-xs font-semibold text-neutral-600 hover:bg-neutral-100 rounded-xl"
                >
                  Close
                </button>
              </div>

              {/* Sign Out Button */}
              <button
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs font-bold text-red-600 hover:text-red-700 hover:bg-red-50 rounded-xl border border-red-200 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{isLoggingOut ? 'Signing out...' : 'Sign Out of Account'}</span>
              </button>

              <div className="flex items-center justify-center gap-4 text-[11px] text-neutral-500 pt-1">
                <Link href="/pricing" className="hover:text-neutral-900 underline underline-offset-2">
                  Pricing
                </Link>
                <span>&bull;</span>
                <Link href="/terms" className="hover:text-neutral-900 underline underline-offset-2">
                  Terms
                </Link>
                <span>&bull;</span>
                <Link href="/privacy" className="hover:text-neutral-900 underline underline-offset-2">
                  Privacy
                </Link>
                <span>&bull;</span>
                <Link href="/contact" className="hover:text-neutral-900 underline underline-offset-2">
                  Contact
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Navigation Bar */}
      <BottomNav
        currentTab={currentTab}
        onTabChange={(tab) => {
          if (tab === 'settings') {
            setShowProfileDrawer(true);
          } else {
            setCurrentTab(tab);
          }
        }}
      />
    </div>
  );
}

