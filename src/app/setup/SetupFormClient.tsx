'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { BrandLogo } from '@/components/BrandLogo';
import {
  BUSINESS_CATEGORIES,
  CategoryConfig,
  getCategoryByName
} from '@/lib/categories';
import { saveOwnerBusinessAction } from '@/lib/business/actions';
import { saveBusinessProfile, slugify } from '@/lib/storage';
import { BusinessProfile } from '@/types/business';
import {
  Store,
  MapPin,
  Tag,
  Link as LinkIcon,
  Plus,
  X,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Info,
  RotateCcw,
  ShieldCheck,
  Loader2
} from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

interface SetupFormClientProps {
  initialProfile: BusinessProfile;
  isDemoFallback?: boolean;
}

export function SetupFormClient({
  initialProfile,
  isDemoFallback = false,
}: SetupFormClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isNewUser = searchParams?.get('new') === '1' || !initialProfile.slug;

  // Form states
  const [name, setName] = useState(initialProfile.name || '');
  const [category, setCategory] = useState(initialProfile.category || BUSINESS_CATEGORIES[0].name);
  const [subcategory, setSubcategory] = useState(
    initialProfile.subcategory || BUSINESS_CATEGORIES[0].subcategories[0]
  );
  const [productsInput, setProductsInput] = useState('');
  const [productsList, setProductsList] = useState<string[]>(initialProfile.productsServices || []);
  const [keywordInput, setKeywordInput] = useState('');
  const [keywords, setKeywords] = useState<string[]>(initialProfile.keywords || []);
  const [city, setCity] = useState(initialProfile.city || '');
  const [address, setAddress] = useState(initialProfile.address || '');
  const [googleReviewUrl, setGoogleReviewUrl] = useState(initialProfile.googleReviewUrl || '');

  // Validation & feedback state
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // When category changes, auto-select the first subcategory
  const handleCategoryChange = (newCatName: string) => {
    setCategory(newCatName);
    const catConfig = getCategoryByName(newCatName);
    if (catConfig) {
      setSubcategory(catConfig.subcategories[0]);
    }
  };

  const handleApplyCategorySuggestions = () => {
    const catConfig = getCategoryByName(category);
    if (catConfig) {
      setProductsList((prev) => Array.from(new Set([...prev, ...catConfig.suggestedProducts])));
      setKeywords((prev) => Array.from(new Set([...prev, ...catConfig.suggestedKeywords])));
    }
  };

  // Tag management
  const addProductTag = () => {
    const trimmed = productsInput.trim();
    if (trimmed && !productsList.includes(trimmed)) {
      setProductsList([...productsList, trimmed]);
      setProductsInput('');
    }
  };

  const removeProductTag = (indexToRemove: number) => {
    setProductsList(productsList.filter((_, idx) => idx !== indexToRemove));
  };

  const addKeywordTag = () => {
    const trimmed = keywordInput.trim();
    if (trimmed && !keywords.includes(trimmed)) {
      setKeywords([...keywords, trimmed]);
      setKeywordInput('');
    }
  };

  const removeKeywordTag = (indexToRemove: number) => {
    setKeywords(keywords.filter((_, idx) => idx !== indexToRemove));
  };

  // Google Maps / Review HTTPS URL validation
  const validateGoogleUrl = (url: string): boolean => {
    if (!url.startsWith('https://')) return false;
    const validPatterns = [
      /^https:\/\/(www\.)?google\.[a-z.]+\/maps/i,
      /^https:\/\/maps\.app\.goo\.gl\/.+/i,
      /^https:\/\/g\.page\/.+/i,
      /^https:\/\/search\.google\.com\/local\/(writereview|placeinfo)/i,
      /^https:\/\/business\.google\.com\/.+/i,
    ];
    return validPatterns.some((pattern) => pattern.test(url));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'Business name is required.';
    }

    if (!city.trim()) {
      newErrors.city = 'City or location is required.';
    }

    if (!googleReviewUrl.trim()) {
      newErrors.googleReviewUrl = 'Google Review HTTPS link is required.';
    } else if (!validateGoogleUrl(googleReviewUrl.trim())) {
      newErrors.googleReviewUrl =
        'Please enter a valid HTTPS Google Review or Maps link (e.g., https://maps.app.goo.gl/..., https://g.page/r/.../review, or https://www.google.com/maps/...).';
    }

    if (productsList.length === 0) {
      newErrors.products = 'Add at least one product or service offered.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setErrors({});
    setIsSaving(true);

    try {
      if (isDemoFallback) {
        // Fallback for local demo environment without live Supabase credentials
        const demoProfile: BusinessProfile = {
          ...initialProfile,
          name: name.trim(),
          slug: slugify(name) || initialProfile.slug,
          category,
          subcategory,
          productsServices: productsList,
          keywords,
          city: city.trim(),
          address: address.trim(),
          googleReviewUrl: googleReviewUrl.trim(),
        };
        saveBusinessProfile(demoProfile);
        setSaveSuccess(true);
        setTimeout(() => {
          router.push('/dashboard');
        }, 700);
        return;
      }

      // Real database save via Server Action with Supabase RLS
      const result = await saveOwnerBusinessAction({
        name: name.trim(),
        category,
        subcategory,
        productsServices: productsList,
        keywords,
        city: city.trim(),
        address: address.trim(),
        googleReviewUrl: googleReviewUrl.trim(),
      });

      if (result.error) {
        setServerError(result.error);
        setIsSaving(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      setSaveSuccess(true);
      setTimeout(() => {
        router.push('/dashboard');
      }, 700);
    } catch (err: any) {
      setServerError(err.message || 'Failed to save business profile.');
      setIsSaving(false);
    }
  };

  const selectedCategoryConfig = getCategoryByName(category) || BUSINESS_CATEGORIES[0];

  return (
    <main className="w-full max-w-xl mx-auto px-4 py-8 sm:py-10">
      {/* Top Header */}
      <header className="flex items-center justify-between pb-6 border-b border-neutral-200/80 mb-8">
        <BrandLogo href="/" />
        <Link
          href="/dashboard"
          className="text-xs font-semibold text-neutral-600 hover:text-neutral-900 bg-white px-3 py-1.5 rounded-full border border-neutral-200 shadow-2xs transition-colors"
        >
          Go to Dashboard &rarr;
        </Link>
      </header>

      {/* Title & Headline */}
      <div className="mb-6 space-y-2">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-lime-100/70 border border-lime-200/80 rounded-full text-[11px] font-bold text-lime-800 mb-1">
          <ShieldCheck className="w-3.5 h-3.5 text-lime-700" />
          <span>Protected Owner Setup</span>
        </div>
        <h1 className="text-3xl font-black text-neutral-900 tracking-tight">
          Business <span className="text-lime-600 doodle-underline">setup</span>
        </h1>
        <p className="text-sm text-neutral-600 leading-relaxed">
          Configure your business profile to generate contextual, genuine customer review drafts and your storefront QR code.
        </p>
      </div>

      {isNewUser && (
        <div className="mb-6 p-4 rounded-2xl bg-lime-50 border border-lime-200 text-xs text-lime-900 flex items-start gap-3 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-lime-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Welcome to Svecho!</strong> Complete your business details below to configure your review companion and claim your public review URL.
          </p>
        </div>
      )}

      {isDemoFallback && (
        <div className="mb-6 p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-xs text-amber-900 flex items-start gap-3">
          <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold">Offline Preview Mode</p>
            <p className="text-amber-800 leading-normal">
              Running without configured Supabase credentials. Changes will save to local memory. Connect your Supabase project in <code className="font-mono text-[11px] bg-amber-100 px-1 py-0.5 rounded">.env.local</code> to enable PostgreSQL persistence.
            </p>
          </div>
        </div>
      )}

      {serverError && (
        <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-900 flex items-start gap-3 animate-in fade-in">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed">{serverError}</p>
        </div>
      )}

      {/* Form Card */}
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 sm:p-8 border border-neutral-200/90 shadow-xs space-y-6">
        {/* Business Name */}
        <div>
          <label htmlFor="biz-name" className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-2">
            Business Name <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Store className="absolute left-3.5 top-3.5 w-4 h-4 text-neutral-400" />
            <input
              id="biz-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Sai Furniture"
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm text-neutral-900 bg-neutral-50/60 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                errors.name
                  ? 'border-rose-400 focus:ring-rose-400'
                  : 'border-neutral-200 focus:ring-lime-500 focus:border-lime-500'
              }`}
            />
          </div>
          {errors.name && <p className="text-xs text-rose-600 mt-1.5">{errors.name}</p>}
        </div>

        {/* Business Category */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="biz-category" className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-2">
              Category <span className="text-rose-500">*</span>
            </label>
            <select
              id="biz-category"
              value={category}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm font-medium text-neutral-900 bg-neutral-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-lime-500 transition-all cursor-pointer"
            >
              {BUSINESS_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Subcategory (Dependent on Category) */}
          <div>
            <label htmlFor="biz-subcategory" className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-2">
              Subcategory <span className="text-rose-500">*</span>
            </label>
            <select
              id="biz-subcategory"
              value={subcategory}
              onChange={(e) => setSubcategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm font-medium text-neutral-900 bg-neutral-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-lime-500 transition-all cursor-pointer"
            >
              {selectedCategoryConfig.subcategories.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Products / Services Offered */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider">
              Products / Services Offered <span className="text-rose-500">*</span>
            </label>
            <button
              type="button"
              onClick={handleApplyCategorySuggestions}
              className="text-[11px] font-semibold text-lime-700 hover:text-lime-800 hover:underline cursor-pointer"
            >
              + Auto-fill suggestions
            </button>
          </div>

          {/* Tag pills list */}
          <div className="flex flex-wrap gap-2 mb-3 min-h-[34px] p-2 bg-neutral-50 rounded-xl border border-neutral-200">
            {productsList.length === 0 ? (
              <span className="text-xs text-neutral-400 italic py-1 px-1">
                No items added yet. Type below and press Enter or Add.
              </span>
            ) : (
              productsList.map((prod, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-neutral-200 rounded-full text-xs font-medium text-neutral-800 shadow-2xs"
                >
                  {prod}
                  <button
                    type="button"
                    onClick={() => removeProductTag(idx)}
                    className="p-0.5 text-neutral-400 hover:text-rose-500 transition-colors cursor-pointer"
                    aria-label={`Remove ${prod}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))
            )}
          </div>

          {/* Add product input */}
          <div className="flex gap-2">
            <input
              type="text"
              value={productsInput}
              onChange={(e) => setProductsInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addProductTag();
                }
              }}
              placeholder="e.g. Sofa set, Custom wardrobe, Dining table..."
              className="flex-1 px-3.5 py-2 rounded-xl border border-neutral-200 text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-lime-500 bg-neutral-50/60 focus:bg-white"
            />
            <button
              type="button"
              onClick={addProductTag}
              className="px-3.5 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
          {errors.products && <p className="text-xs text-rose-600 mt-1.5">{errors.products}</p>}
        </div>

        {/* Business Keywords as Editable Tags */}
        <div>
          <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-2">
            Business Keywords (Tags for Context)
          </label>
          <div className="flex flex-wrap gap-2 mb-3 min-h-[34px] p-2 bg-neutral-50 rounded-xl border border-neutral-200">
            {keywords.length === 0 ? (
              <span className="text-xs text-neutral-400 italic py-1 px-1">
                Add descriptive tags for your craft or specialty (e.g., Teak wood, Courteous staff)
              </span>
            ) : (
              keywords.map((kw, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-lime-50 text-lime-900 border border-lime-200 rounded-full text-xs font-medium"
                >
                  <Tag className="w-3 h-3 text-lime-600" />
                  {kw}
                  <button
                    type="button"
                    onClick={() => removeKeywordTag(idx)}
                    className="p-0.5 text-lime-700 hover:text-rose-600 transition-colors cursor-pointer"
                    aria-label={`Remove keyword ${kw}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))
            )}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={keywordInput}
              onChange={(e) => setKeywordInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addKeywordTag();
                }
              }}
              placeholder="e.g. Modern designs, Solid finish, Courteous staff..."
              className="flex-1 px-3.5 py-2 rounded-xl border border-neutral-200 text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-lime-500 bg-neutral-50/60 focus:bg-white"
            />
            <button
              type="button"
              onClick={addKeywordTag}
              className="px-3.5 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
        </div>

        {/* City and Address */}
        <div className="space-y-4">
          <div>
            <label htmlFor="biz-city" className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-2">
              City / Region <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <MapPin className="absolute left-3.5 top-3.5 w-4 h-4 text-neutral-400" />
              <input
                id="biz-city"
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Nashik, Maharashtra"
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm text-neutral-900 bg-neutral-50/60 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                  errors.city
                    ? 'border-rose-400 focus:ring-rose-400'
                    : 'border-neutral-200 focus:ring-lime-500 focus:border-lime-500'
                }`}
              />
            </div>
            {errors.city && <p className="text-xs text-rose-600 mt-1.5">{errors.city}</p>}
          </div>

          <div>
            <label htmlFor="biz-address" className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-2">
              Full Street Address
            </label>
            <input
              id="biz-address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. College Road, Near Godavari River, Nashik"
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 text-sm text-neutral-900 bg-neutral-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-lime-500 transition-all"
            />
          </div>
        </div>

        {/* Google Review URL */}
        <div>
          <label htmlFor="biz-google-url" className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-2">
            Google Review URL <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <LinkIcon className="absolute left-3.5 top-3.5 w-4 h-4 text-neutral-400" />
            <input
              id="biz-google-url"
              type="url"
              required
              value={googleReviewUrl}
              onChange={(e) => setGoogleReviewUrl(e.target.value)}
              placeholder="https://maps.app.goo.gl/... or https://g.page/r/.../review"
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm text-neutral-900 bg-neutral-50/60 focus:bg-white focus:outline-none focus:ring-2 transition-all font-mono text-xs ${
                errors.googleReviewUrl
                  ? 'border-rose-400 focus:ring-rose-400'
                  : 'border-neutral-200 focus:ring-lime-500 focus:border-lime-500'
              }`}
            />
          </div>
          {errors.googleReviewUrl ? (
            <p className="text-xs text-rose-600 mt-1.5 leading-normal">{errors.googleReviewUrl}</p>
          ) : (
            <p className="text-[11px] text-neutral-500 mt-1.5">
              Must be an official HTTPS link from Google Maps, Google Business Profile, or <code className="text-neutral-700">g.page</code>.
            </p>
          )}
        </div>

        {/* Submit Actions */}
        <div className="pt-4 border-t border-neutral-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          <Link
            href="/dashboard"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-medium text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-xl transition-colors"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={isSaving}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-lime-500 hover:bg-lime-600 active:scale-98 disabled:opacity-70 disabled:cursor-not-allowed text-neutral-900 font-bold text-sm rounded-xl shadow-xs transition-all cursor-pointer"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-neutral-900" />
                <span>Saving to Database...</span>
              </>
            ) : saveSuccess ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-neutral-900" />
                <span>Saved & Redirecting!</span>
              </>
            ) : (
              <>
                <span>Save & Open Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </main>
  );
}
