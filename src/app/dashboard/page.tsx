'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';
import { MapPlaceholder } from '@/components/MapPlaceholder';
import { QrCodeCard } from '@/components/QrCodeCard';
import { BottomNav, NavTab } from '@/components/BottomNav';
import {
  getStoredBusinessProfile,
  getDemoMetrics,
  getTrialUsage,
  DemoMetrics,
  TrialState
} from '@/lib/storage';
import { BusinessProfile, DEFAULT_BUSINESS } from '@/types/business';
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
  X
} from 'lucide-react';

export default function BusinessDashboardPage() {
  const [profile, setProfile] = useState<BusinessProfile>(DEFAULT_BUSINESS);
  const [metrics, setMetrics] = useState<DemoMetrics>({
    draftsCreated: 24,
    googleClicks: 18,
    lastUpdated: '2025-01-01T00:00:00.000Z'
  });
  const [trial, setTrial] = useState<TrialState>({
    totalGenerationsAllowed: 3,
    usedGenerations: 1
  });
  const [currentTab, setCurrentTab] = useState<NavTab>('home');
  const [showProfileDrawer, setShowProfileDrawer] = useState(false);

  useEffect(() => {
    setProfile(getStoredBusinessProfile());
    setMetrics(getDemoMetrics());
    setTrial(getTrialUsage());
  }, []);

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
              <span>{profile.name.slice(0, 2).toUpperCase()}</span>
            </div>
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-lime-500 border-2 border-white rounded-full"></span>
          </button>
        </header>

        {/* Headline matching mockup */}
        <div className="mt-4 mb-5">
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
              <div>
                <h2 className="text-base font-bold text-neutral-900 group-hover:text-lime-700 transition-colors">
                  {profile.name}
                </h2>
                <p className="text-xs text-neutral-500">
                  {profile.category} · {profile.city}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-neutral-400 group-hover:text-neutral-700">
              <span className="text-xs font-semibold text-lime-700 hidden sm:inline">Edit</span>
              <ChevronDown className="w-5 h-5" />
            </div>
          </button>
        </div>

        {/* Tab content conditional display */}
        {currentTab === 'activity' ? (
          /* Activity View */
          <div className="space-y-4 mb-6 animate-in fade-in">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                Recent Customer Activity
              </h3>
              <span className="text-xs text-neutral-400">Demo Stream</span>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-neutral-200 space-y-3">
              <div className="flex items-start gap-3 border-b border-neutral-100 pb-3">
                <div className="w-7 h-7 rounded-full bg-lime-100 text-lime-800 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  5★
                </div>
                <div className="text-xs space-y-0.5 flex-1">
                  <p className="font-semibold text-neutral-800">Sofa set · Completed & Copied</p>
                  <p className="text-neutral-500 italic">&ldquo;The staff were helpful and delivery was smooth...&rdquo;</p>
                  <p className="text-[10px] text-neutral-400">12 mins ago · English</p>
                </div>
              </div>
              <div className="flex items-start gap-3 border-b border-neutral-100 pb-3">
                <div className="w-7 h-7 rounded-full bg-lime-100 text-lime-800 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  4★
                </div>
                <div className="text-xs space-y-0.5 flex-1">
                  <p className="font-semibold text-neutral-800">Dining table · Opened Google</p>
                  <p className="text-neutral-500 italic">&ldquo;उत्कृष्ट फर्निचर आणि वेळेत डिलिव्हरी...&rdquo;</p>
                  <p className="text-[10px] text-neutral-400">1 hour ago · Marathi</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  3★
                </div>
                <div className="text-xs space-y-0.5 flex-1">
                  <p className="font-semibold text-neutral-800">Custom wardrobe · Draft created</p>
                  <p className="text-neutral-500 italic">&ldquo;अच्छी डिजाइन, लेकिन डिलीवरी में थोड़ा समय लगा।&rdquo;</p>
                  <p className="text-[10px] text-neutral-400">Yesterday · Hindi</p>
                </div>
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
                Dashboard
              </span>
              <span className="text-[11px] font-semibold text-lime-700 bg-lime-50 px-2 py-0.5 rounded-full border border-lime-200">
                Phase 1 Prototype
              </span>
            </div>

            {/* Metrics Row - 2 side-by-side cards from mockup */}
            <div className="grid grid-cols-2 gap-3.5">
              {/* Metric 1: Drafts created */}
              <div className="bg-white rounded-3xl p-4 sm:p-5 border border-neutral-200/90 shadow-2xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-lime-50 border border-lime-100 flex items-center justify-center text-neutral-800">
                    <FileText className="w-4 h-4 text-neutral-800" />
                  </div>
                  <span className="text-[11px] font-medium text-neutral-400">This month</span>
                </div>
                <div>
                  <div className="text-3xl font-black text-neutral-900 tracking-tight">
                    {metrics.draftsCreated}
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
                  <span className="text-[11px] font-medium text-neutral-400">This month</span>
                </div>
                <div>
                  <div className="text-3xl font-black text-neutral-900 tracking-tight">
                    {metrics.googleClicks}
                  </div>
                  <p className="text-xs text-neutral-500 font-medium mt-0.5">
                    Google link clicks
                  </p>
                </div>
              </div>
            </div>

            {/* "Your business on the map" card from mockup */}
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

            {/* Trial display: 3 free generations total & usage bar from mockup */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-neutral-200/90 shadow-2xs space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <div className="space-y-0.5">
                  <span className="font-bold text-neutral-800">
                    {trial.usedGenerations} / {trial.totalGenerationsAllowed} free trial generations
                  </span>
                  <p className="text-[11px] text-neutral-400">
                    Trial tier: 3 free generations total (Demo preview)
                  </p>
                </div>
                <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider bg-neutral-100 px-2 py-0.5 rounded-md">
                  Starter trial
                </span>
              </div>

              {/* Progress bar with lime fill */}
              <div className="w-full h-2.5 bg-neutral-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-lime-500 rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min(100, (trial.usedGenerations / trial.totalGenerationsAllowed) * 100)}%`
                  }}
                />
              </div>

              <p className="text-[11px] text-neutral-400 pt-1">
                Notice: Usage limits and billing are not enforced in Phase 1.
              </p>
            </div>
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
                <h3 className="font-bold text-neutral-900 text-lg">Business Profile</h3>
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
                <span className="font-semibold text-neutral-400 uppercase tracking-wider text-[10px]">Category & Subcategory</span>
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
                  {profile.productsServices.map((prod, idx) => (
                    <span key={idx} className="px-2 py-0.5 bg-neutral-100 rounded-md text-neutral-700 font-medium">
                      {prod}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="font-semibold text-neutral-400 uppercase tracking-wider text-[10px]">Google Review URL</span>
                <p className="font-mono text-[11px] text-lime-700 truncate">{profile.googleReviewUrl}</p>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between gap-3">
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
