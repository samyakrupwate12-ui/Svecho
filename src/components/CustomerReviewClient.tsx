'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';
import { MapPlaceholder } from '@/components/MapPlaceholder';
import { StarRating } from '@/components/StarRating';
import { ClipboardFallbackModal } from '@/components/ClipboardFallbackModal';
import {
  getStoredBusinessProfile,
  incrementDraftsCount,
  incrementGoogleClicks,
  recordTrialGeneration
} from '@/lib/storage';
import { generateSampleDraft } from '@/lib/sampleDrafts';
import { BusinessProfile, DEFAULT_BUSINESS } from '@/types/business';
import {
  Store,
  MapPin,
  ChevronRight,
  Globe,
  Sparkles,
  Pencil,
  Copy,
  ExternalLink,
  CheckCircle2,
  Info,
  Check
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface CustomerReviewClientProps {
  slug: string;
}

export function CustomerReviewClient({ slug }: CustomerReviewClientProps) {
  const [business, setBusiness] = useState<BusinessProfile>(DEFAULT_BUSINESS);

  // Review states
  const [rating, setRating] = useState<number | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<string>('');
  const [experienceNotes, setExperienceNotes] = useState<string>('');
  const [language, setLanguage] = useState<'en' | 'hi' | 'mr'>('en');

  // Draft states
  const [reviewDraft, setReviewDraft] = useState<string>('');
  const [isEditingDraft, setIsEditingDraft] = useState<boolean>(false);
  const [hasGeneratedDraft, setHasGeneratedDraft] = useState<boolean>(false);
  const [copyStatus, setCopyStatus] = useState<string>('');

  // Fallback modal state
  const [showClipboardFallback, setShowClipboardFallback] = useState(false);

  useEffect(() => {
    // Check if stored profile matches the slug or fallback to default
    const stored = getStoredBusinessProfile();
    if (stored.slug === slug || slug === 'sai-furniture') {
      setBusiness(stored);
      if (stored.productsServices?.length > 0) {
        setSelectedProduct(stored.productsServices[0]);
      }
    } else {
      // Create readable name from slug
      const formattedName = slug
        .split('-')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
      setBusiness({
        ...DEFAULT_BUSINESS,
        id: slug,
        slug: slug,
        name: formattedName
      });
      if (DEFAULT_BUSINESS.productsServices?.length > 0) {
        setSelectedProduct(DEFAULT_BUSINESS.productsServices[0]);
      }
    }
  }, [slug]);

  // Handle "Help me write"
  const handleHelpMeWrite = () => {
    const draft = generateSampleDraft({
      rating,
      product: selectedProduct,
      experienceNotes,
      language,
      businessName: business.name,
      businessCategory: business.category
    });

    setReviewDraft(draft);
    setHasGeneratedDraft(true);
    setIsEditingDraft(false);

    // Track demo trial usage
    recordTrialGeneration();
    incrementDraftsCount();
  };

  // Helper to copy text to clipboard with graceful fallback
  const copyToClipboard = async (text: string): Promise<boolean> => {
    if (!text) return false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
      throw new Error('Clipboard API unavailable');
    } catch (err) {
      console.warn('Clipboard write failed, displaying manual fallback modal', err);
      setShowClipboardFallback(true);
      return false;
    }
  };

  // Action 1: Copy review text only
  const handleCopyOnly = async () => {
    const textToCopy = reviewDraft || experienceNotes;
    if (!textToCopy) {
      alert('Please enter your experience notes or click "Help me write" first.');
      return;
    }

    const success = await copyToClipboard(textToCopy);
    if (success) {
      setCopyStatus('Review text copied!');
      try {
        confetti({ particleCount: 30, spread: 60, origin: { y: 0.85 } });
      } catch (e) {
        // confetti fallback
      }
      setTimeout(() => setCopyStatus(''), 2500);
    }
  };

  // Action 2: Open Google directly
  const handleOpenGoogle = () => {
    incrementGoogleClicks();
    const url = business.googleReviewUrl || 'https://maps.google.com';
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // Action 3: Primary "Copy & open Google" button matching mockup
  const handleCopyAndOpenGoogle = async () => {
    const textToCopy = reviewDraft || experienceNotes;

    if (textToCopy) {
      const success = await copyToClipboard(textToCopy);
      if (success) {
        setCopyStatus('Review copied! Opening Google...');
        try {
          confetti({ particleCount: 40, spread: 70, origin: { y: 0.8 } });
        } catch (e) {
          // confetti fallback
        }
      }
    }

    // Open Google regardless of whether they have a draft or not (unrestricted access)
    setTimeout(() => {
      handleOpenGoogle();
    }, 400);
  };

  return (
    <main className="w-full max-w-md mx-auto px-4 pt-6 pb-20 sm:px-6">
      {/* Header matching Mockup 1 */}
      <header className="flex items-center justify-between pb-4">
        <BrandLogo size="md" href="/" />
        <Link
          href="/dashboard"
          className="text-xs font-semibold text-neutral-500 hover:text-neutral-800 bg-white px-3 py-1.5 rounded-full border border-neutral-200/90 shadow-2xs transition-colors"
        >
          Business Dashboard &rarr;
        </Link>
      </header>

      {/* Main Headline */}
      <div className="mt-3 mb-5">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight leading-tight">
          Share your <span className="text-lime-600 doodle-underline">experience.</span>
        </h1>
      </div>

      <div className="space-y-4">
        {/* Business Summary Card */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-neutral-200/90 shadow-2xs space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-lime-50 border border-lime-100 flex items-center justify-center text-lime-800 shrink-0">
                <Store className="w-5 h-5 text-neutral-900" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-neutral-900 tracking-tight">
                  {business.name}
                </h2>
                <div className="flex items-center gap-1 text-xs text-neutral-500 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-neutral-400" />
                  <span>{business.city}</span>
                </div>
              </div>
            </div>
            <Link
              href="/dashboard"
              className="text-neutral-400 hover:text-neutral-700 p-1"
              title="View in Dashboard"
            >
              <ChevronRight className="w-5 h-5" />
            </Link>
          </div>

          {/* Illustrative Map preview */}
          <MapPlaceholder businessName={business.name} city={business.city} />
        </div>

        {/* Rating Card: "How was your visit? Your honest experience matters." */}
        <div className="bg-white rounded-3xl p-5 border border-neutral-200/90 shadow-2xs space-y-2 text-center">
          <h2 className="text-xl font-bold text-neutral-900 tracking-tight">
            How was your visit?
          </h2>
          <p className="text-xs text-neutral-500 font-medium">
            Your honest experience matters.
          </p>

          {/* Accessible 1-5 Star Rating (unselected by default) */}
          <div className="pt-2">
            <StarRating value={rating} onChange={(val) => setRating(val)} />
          </div>
        </div>

        {/* Product / Service Selector Chips */}
        {business.productsServices?.length > 0 && (
          <div className="bg-white rounded-2xl p-4 border border-neutral-200/90 shadow-2xs space-y-2">
            <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider">
              What did you explore or purchase?
            </label>
            <div className="flex flex-wrap gap-2">
              {business.productsServices.map((product) => {
                const isSelected = selectedProduct === product;
                return (
                  <button
                    key={product}
                    type="button"
                    onClick={() => setSelectedProduct(isSelected ? '' : product)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-lime-500 text-neutral-950 shadow-xs scale-102 font-bold ring-2 ring-lime-600/30'
                        : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200/80'
                    }`}
                  >
                    {product}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Tell us a little more input */}
        <div className="bg-white rounded-3xl p-5 border border-neutral-200/90 shadow-2xs space-y-3.5">
          <label htmlFor="experience-notes" className="block text-base font-bold text-neutral-900">
            Tell us a little more
          </label>

          <textarea
            id="experience-notes"
            rows={3}
            value={experienceNotes}
            onChange={(e) => setExperienceNotes(e.target.value)}
            placeholder="Helpful staff and a good sofa selection. Delivery took longer than expected."
            className="w-full p-3.5 text-sm text-neutral-900 bg-neutral-50/70 rounded-2xl border border-neutral-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-lime-500 resize-none transition-all placeholder:text-neutral-400"
          />

          {/* Controls row matching mockup */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            {/* Language Selector Dropdown */}
            <div className="relative inline-block">
              <label htmlFor="language-select" className="sr-only">
                Review language
              </label>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-neutral-100 hover:bg-neutral-200/70 rounded-xl border border-neutral-200/80 text-xs font-semibold text-neutral-800 transition-colors">
                <Globe className="w-3.5 h-3.5 text-neutral-500" />
                <select
                  id="language-select"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as 'en' | 'hi' | 'mr')}
                  className="bg-transparent text-neutral-900 font-semibold focus:outline-none cursor-pointer pr-2"
                >
                  <option value="en">English</option>
                  <option value="hi">हिंदी (Hindi)</option>
                  <option value="mr">मराठी (Marathi)</option>
                </select>
              </div>
            </div>

            {/* AI helper info text */}
            <div className="flex items-center gap-1.5 text-[11px] text-neutral-500">
              <Sparkles className="w-3.5 h-3.5 text-lime-600 shrink-0" />
              <span>AI helps with wording. You stay in control.</span>
            </div>

            {/* Help me write button */}
            <button
              type="button"
              onClick={handleHelpMeWrite}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-neutral-900 hover:bg-neutral-800 active:scale-98 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-lime-400" />
              Help me write
            </button>
          </div>
        </div>

        {/* Phase 2 Transparent Prototype Badge */}
        <div className="px-4 py-2.5 rounded-2xl bg-neutral-100/90 border border-neutral-200/80 text-[11px] text-neutral-600 flex items-start gap-2">
          <Info className="w-3.5 h-3.5 text-neutral-500 shrink-0 mt-0.5" />
          <p>
            <strong className="text-neutral-800">Notice:</strong> AI generation will be connected in Phase 2. The drafts provided here are context-aware preview samples preserving your authentic sentiment without inventing purchases.
          </p>
        </div>

        {/* Your Review Draft Card matching mockup */}
        <div className="bg-white rounded-3xl p-5 border border-neutral-200/90 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-neutral-900">
              Your review draft
            </h3>
            <span className="text-[10px] font-semibold tracking-wider text-lime-800 bg-lime-100/80 px-2 py-0.5 rounded-full uppercase">
              {hasGeneratedDraft ? 'Generated preview' : 'Draft preview'}
            </span>
          </div>

          {/* Draft text display or editable textarea */}
          <div className="p-4 rounded-2xl bg-[#f9fbf6] border border-lime-200/60 text-sm text-neutral-800 leading-relaxed min-h-[90px] relative">
            {isEditingDraft ? (
              <textarea
                value={reviewDraft || experienceNotes}
                onChange={(e) => setReviewDraft(e.target.value)}
                rows={4}
                className="w-full bg-white p-2.5 rounded-xl border border-lime-300 text-sm focus:outline-none focus:ring-2 focus:ring-lime-500 text-neutral-900"
                placeholder="Write or edit your genuine review directly here..."
              />
            ) : (
              <p className="whitespace-pre-line text-neutral-800">
                {reviewDraft ||
                  experienceNotes ||
                  'The staff were helpful, and there was a good selection of sofas. Delivery took longer than expected.'}
              </p>
            )}

            {/* Edit draft toggle */}
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setIsEditingDraft(!isEditingDraft)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-600 hover:text-neutral-900 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5 text-neutral-500" />
                {isEditingDraft ? 'Done editing' : 'Edit your draft'}
              </button>
            </div>
          </div>

          {copyStatus && (
            <div className="p-2.5 bg-lime-100 text-lime-900 text-xs font-semibold rounded-xl flex items-center justify-center gap-2 animate-in fade-in">
              <Check className="w-4 h-4 text-lime-700" />
              {copyStatus}
            </div>
          )}

          {/* Main Action Button matching Mockup: Copy & Open Google */}
          <button
            type="button"
            onClick={handleCopyAndOpenGoogle}
            className="w-full py-3.5 px-5 bg-lime-500 hover:bg-lime-600 active:scale-98 text-neutral-950 font-extrabold text-sm sm:text-base rounded-2xl shadow-xs transition-all flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <ExternalLink className="w-4 h-4 stroke-[2.5]" />
            Copy & open Google
          </button>

          {/* Separate Individual Action Buttons */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={handleCopyOnly}
              className="py-2.5 px-3 bg-neutral-100 hover:bg-neutral-200/80 active:scale-98 text-neutral-800 font-bold text-xs rounded-xl border border-neutral-200 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 text-neutral-600" />
              Copy review only
            </button>

            <button
              type="button"
              onClick={handleOpenGoogle}
              className="py-2.5 px-3 bg-neutral-100 hover:bg-neutral-200/80 active:scale-98 text-neutral-800 font-bold text-xs rounded-xl border border-neutral-200 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5 text-neutral-600" />
              Open Google directly
            </button>
          </div>

          {/* Explanatory text beneath button matching mockup */}
          <div className="pt-2 text-center space-y-1">
            <p className="text-xs text-neutral-500 font-medium">
              Paste your review on Google and post it yourself.
            </p>
            <p className="text-[11px] text-neutral-400">
              Posting is open equally to every rating &bull; Svecho does not alter or gate reviews.
            </p>
          </div>
        </div>
      </div>

      {/* Fallback modal if clipboard write fails */}
      <ClipboardFallbackModal
        isOpen={showClipboardFallback}
        onClose={() => setShowClipboardFallback(false)}
        textToCopy={reviewDraft || experienceNotes}
      />
    </main>
  );
}
