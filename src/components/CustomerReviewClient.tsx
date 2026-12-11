'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';
import { MapPlaceholder } from '@/components/MapPlaceholder';
import { StarRating } from '@/components/StarRating';
import { ClipboardFallbackModal } from '@/components/ClipboardFallbackModal';
import { PublicBusinessProfile } from '@/types/business';
import { resolveReviewKeywords } from '@/lib/reviewKeywords';
import {
  Store,
  MapPin,
  ChevronRight,
  Globe,
  Sparkles,
  Pencil,
  Copy,
  ExternalLink,
  Check,
  AlertCircle,
  Loader2,
  RotateCcw,
  ShieldCheck,
  ZapOff
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface CustomerReviewClientProps {
  business: PublicBusinessProfile;
}

interface DraftErrorState {
  message: string;
  retryable?: boolean;
  isQuotaExhausted?: boolean;
}

export function CustomerReviewClient({ business }: CustomerReviewClientProps) {
  // Review form states
  const [rating, setRating] = useState<number | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<string>('');
  const [selectedKeywords, setSelectedKeywords] = useState<string[]>([]);
  const [experienceNotes, setExperienceNotes] = useState<string>('');
  const [language, setLanguage] = useState<'en' | 'hi' | 'mr'>('en');

  // Derive available products: business list + "Other / General visit" fallback
  const productOptions = useMemo(() => {
    const list = business.productsServices?.length > 0 ? [...business.productsServices] : [];
    return [...list, 'Other / General visit'];
  }, [business.productsServices]);

  // Derive keyword chips from business owner's saved keywords (falling back to category defaults if empty)
  const { chips: keywordChips } = useMemo(
    () => resolveReviewKeywords(business.keywords, business.category),
    [business.keywords, business.category]
  );

  // Toggle a keyword chip (max 8 selected)
  const toggleKeyword = (label: string) => {
    setSelectedKeywords((prev) =>
      prev.includes(label)
        ? prev.filter((k) => k !== label)
        : prev.length < 8
        ? [...prev, label]
        : prev
    );
  };

  // AI drafting states
  const [isDrafting, setIsDrafting] = useState<boolean>(false);
  const [draftError, setDraftError] = useState<DraftErrorState | null>(null);
  const [reviewDraft, setReviewDraft] = useState<string>('');
  const [isEditingDraft, setIsEditingDraft] = useState<boolean>(false);
  const [hasGeneratedDraft, setHasGeneratedDraft] = useState<boolean>(false);
  const [copyStatus, setCopyStatus] = useState<string>('');

  // Fallback modal state
  const [showClipboardFallback, setShowClipboardFallback] = useState(false);

  // Handle "Help me write" connecting to POST /api/draft
  const handleHelpMeWrite = async () => {
    // 1. Validation: Star rating required
    if (!rating) {
      setDraftError({
        message: 'Please tap a star rating (1 to 5) above before requesting draft assistance.',
        retryable: false,
      });
      return;
    }

    // 2. Validation: need keywords OR meaningful notes
    if (selectedKeywords.length === 0 && (!experienceNotes || experienceNotes.trim().length < 5)) {
      setDraftError({
        message:
          'Please select at least one keyword chip, or share a few words about your visit.',
        retryable: false,
      });
      return;
    }

    setIsDrafting(true);
    setDraftError(null);

    // Client-side idempotency key based on current parameters
    const idempotencyKey = `client-${business.slug}-${rating}-${Date.now().toString(36)}`;

    try {
      const response = await fetch('/api/draft', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          slug: business.slug,
          rating,
          product: selectedProduct && selectedProduct !== 'Other / General visit' ? selectedProduct : undefined,
          experienceNotes: experienceNotes.trim(),
          selectedKeywords,
          language,
          idempotencyKey,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.error === 'quota_exhausted') {
          setDraftError({
            message:
              'This business has used all free trial AI drafts. You can still write your review directly below and post to Google.',
            isQuotaExhausted: true,
            retryable: false,
          });
        } else if (data.error === 'rate_limited') {
          setDraftError({
            message: 'Too many requests. Please wait a moment before trying again.',
            retryable: true,
          });
        } else {
          setDraftError({
            message: 'We couldn’t generate a draft. Please try again.',
            retryable: data.retryable !== false,
          });
        }
        setIsDrafting(false);
        return;
      }

      // Success: Apply generated review draft
      setReviewDraft(data.draftText);
      setHasGeneratedDraft(true);
      setIsEditingDraft(false);
      setIsDrafting(false);

      try {
        confetti({ particleCount: 35, spread: 65, origin: { y: 0.8 } });
      } catch (e) {
        // Confetti fallback
      }
    } catch (err: any) {
      console.error('Draft request failed:', err);
      setDraftError({
        message: 'We couldn’t generate a draft. Please try again.',
        retryable: true,
      });
      setIsDrafting(false);
    }
  };

  // Helper to copy text to clipboard with graceful fallback
  const copyToClipboard = async (text: string): Promise<boolean> => {
    if (!text) return false;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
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

  // Action 2: Open Google directly (Available at all times for every rating)
  const handleOpenGoogle = () => {
    const url = business.googleReviewUrl || 'https://maps.google.com';
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // Action 3: Primary "Copy & open Google" button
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

    // Direct Google Review access is never gated or blocked
    setTimeout(() => {
      handleOpenGoogle();
    }, 400);
  };

  return (
    <main className="w-full max-w-md mx-auto px-4 pt-6 pb-20 sm:px-6">
      {/* Header */}
      <header className="flex items-center justify-between pb-4">
        <BrandLogo size="md" href="/" />
        <Link
          href="/login"
          className="text-xs font-semibold text-neutral-500 hover:text-neutral-800 bg-white px-3 py-1.5 rounded-full border border-neutral-200/90 shadow-2xs transition-colors"
        >
          Owner Login &rarr;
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
              href="/login"
              className="text-neutral-400 hover:text-neutral-700 p-1"
              title="Business Portal"
            >
              <ChevronRight className="w-5 h-5" />
            </Link>
          </div>

          {/* Illustrative Map preview */}
          <MapPlaceholder businessName={business.name} city={business.city} />
        </div>

        {/* Rating Card */}
        <div className="bg-white rounded-3xl p-5 border border-neutral-200/90 shadow-2xs space-y-2 text-center">
          <h2 className="text-xl font-bold text-neutral-900 tracking-tight">
            How was your visit?
          </h2>
          <p className="text-xs text-neutral-500 font-medium">
            Your honest experience matters. All ratings have full Google Review access.
          </p>

          {/* Accessible 1-5 Star Rating */}
          <div className="pt-2">
            <StarRating value={rating} onChange={(val) => setRating(val)} />
          </div>
        </div>

        {/* "What did you buy or try?" Product Chip Selector */}
        <div className="bg-white rounded-2xl p-4 border border-neutral-200/90 shadow-2xs space-y-3">
          <label className="block text-sm font-bold text-neutral-900">
            What did you buy or try?
          </label>
          <div className="flex flex-wrap gap-2">
            {productOptions.map((product) => {
              const isSelected = selectedProduct === product;
              return (
                <button
                  key={product}
                  id={`product-chip-${product.replace(/\s+/g, '-').toLowerCase()}`}
                  type="button"
                  onClick={() => {
                    const next = isSelected ? '' : product;
                    setSelectedProduct(next);
                    // Clear keyword selection when product changes
                    setSelectedKeywords([]);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-neutral-900 text-white shadow-sm ring-2 ring-neutral-800/20'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200/80'
                  }`}
                >
                  {product}
                </button>
              );
            })}
          </div>
        </div>

        {/* Keyword Chips — appear once any product/option is selected */}
        {selectedProduct && (
          <div className="bg-white rounded-2xl p-4 border border-neutral-200/90 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-bold text-neutral-900">
                How was it?
              </label>
              <span className="text-[11px] text-neutral-400 font-medium">
                {selectedKeywords.length === 0
                  ? 'Select 2–3'
                  : `${selectedKeywords.length} selected`}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {keywordChips.map(({ label, sentiment }) => {
                const isKwSelected = selectedKeywords.includes(label);
                const sentimentStyle = isKwSelected
                  ? sentiment === 'positive'
                    ? 'bg-lime-500 text-neutral-950 ring-2 ring-lime-600/30'
                    : sentiment === 'negative'
                    ? 'bg-red-500 text-white ring-2 ring-red-600/30'
                    : 'bg-neutral-700 text-white ring-2 ring-neutral-600/30'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200/80';
                return (
                  <button
                    key={label}
                    id={`kw-chip-${label.replace(/\s+/g, '-').toLowerCase()}`}
                    type="button"
                    onClick={() => toggleKeyword(label)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer select-none ${
                      sentimentStyle
                    }`}
                  >
                    {isKwSelected && <span className="mr-1">✓</span>}
                    {label}
                  </button>
                );
              })}
            </div>
            {selectedKeywords.length >= 2 && (
              <p className="text-[11px] text-lime-700 font-semibold">
                ✓ Great — tap &ldquo;Help me write&rdquo; or add extra notes below.
              </p>
            )}
          </div>
        )}

        {/* Anything else? Optional notes */}
        <div className="bg-white rounded-3xl p-5 border border-neutral-200/90 shadow-2xs space-y-3.5">
          <label htmlFor="experience-notes" className="block text-base font-bold text-neutral-900">
            Anything else? <span className="font-normal text-neutral-500 text-sm">(Optional)</span>
          </label>

          <textarea
            id="experience-notes"
            rows={3}
            value={experienceNotes}
            onChange={(e) => setExperienceNotes(e.target.value)}
            disabled={isDrafting}
            placeholder="Helpful staff and a good selection. Delivery was prompt."
            className="w-full p-3.5 text-sm text-neutral-900 bg-neutral-50/70 rounded-2xl border border-neutral-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-lime-500 resize-none transition-all placeholder:text-neutral-400 disabled:opacity-70"
          />

          {/* Simple AI disclosure */}
          <div className="p-3 bg-neutral-50 rounded-2xl border border-neutral-200/70 text-[11px] text-neutral-600 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-lime-700 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              AI-assisted draft — review and edit before posting. Inputs are processed by an AI service and draft/request records are stored to provide the draft and prevent abuse. Svecho never auto-posts to Google. See our{' '}
              <Link
                href="/privacy"
                target="_blank"
                className="font-semibold text-neutral-800 underline underline-offset-2 hover:text-lime-700"
              >
                Privacy Policy
              </Link>.
            </p>
          </div>

          {/* Draft Error Display */}
          {draftError && (
            <div
              className={`p-3.5 rounded-2xl border text-xs flex items-start justify-between gap-2.5 animate-in fade-in ${
                draftError.isQuotaExhausted
                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              <div className="flex items-start gap-2">
                {draftError.isQuotaExhausted ? (
                  <ZapOff className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                )}
                <p className="leading-relaxed">{draftError.message}</p>
              </div>
              {draftError.retryable && (
                <button
                  type="button"
                  onClick={handleHelpMeWrite}
                  className="px-2.5 py-1 bg-white hover:bg-neutral-100 text-neutral-800 rounded-lg border border-neutral-200 text-[11px] font-bold shrink-0 transition-colors cursor-pointer flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" /> Retry
                </button>
              )}
            </div>
          )}

          {/* Controls row */}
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
              <span>AI review assistant</span>
            </div>

            {/* Help me write button */}
            <button
              type="button"
              onClick={handleHelpMeWrite}
              disabled={isDrafting}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-neutral-900 hover:bg-neutral-800 active:scale-98 disabled:opacity-75 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
            >
              {isDrafting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-lime-400" />
                  <span>Drafting review...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-lime-400" />
                  <span>Help me write</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Your Review Draft Card */}
        <div className="bg-white rounded-3xl p-5 border border-neutral-200/90 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-neutral-900">
              Your review draft
            </h3>
            <span
              className={`text-[10px] font-semibold tracking-wider px-2 py-0.5 rounded-full uppercase ${
                hasGeneratedDraft
                  ? 'text-lime-900 bg-lime-100/90 border border-lime-300'
                  : 'text-neutral-600 bg-neutral-100'
              }`}
            >
              {hasGeneratedDraft ? 'Your draft is ready' : 'Write or edit draft'}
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
                  'The staff were courteous and the selection met our needs. Would recommend visiting.'}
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

          {/* Main Action Button: Copy & Open Google */}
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
        </div>
      </div>

      {/* Clipboard Fallback Modal */}
      <ClipboardFallbackModal
        isOpen={showClipboardFallback}
        textToCopy={reviewDraft || experienceNotes}
        onClose={() => setShowClipboardFallback(false)}
      />
    </main>
  );
}
