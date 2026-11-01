'use client';

import React, { useActionState } from 'react';
import Link from 'next/link';
import { signupAction } from '@/lib/auth/actions';
import { Store, Mail, Lock, UserPlus, AlertCircle, CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';

export function SignupFormClient() {
  const [state, formAction, isPending] = useActionState(signupAction, null);

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-6 border border-neutral-200/90 shadow-2xs space-y-4">
      {state?.message && (
        <div className="p-4 bg-lime-50 border border-lime-200 rounded-2xl flex items-start gap-2.5 text-xs text-lime-900 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-lime-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold">Registration received!</p>
            <p className="leading-relaxed">{state.message}</p>
          </div>
        </div>
      )}

      {state?.error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-2.5 text-xs text-red-800 animate-in fade-in">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed">{state.error}</p>
        </div>
      )}

      <form action={formAction} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="businessName" className="block text-xs font-bold text-neutral-800 uppercase tracking-wider">
            Business / Store Name
          </label>
          <div className="relative">
            <Store className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="businessName"
              name="businessName"
              type="text"
              required
              placeholder="e.g. Sai Furniture or Apex Dental"
              className="w-full pl-10 pr-3.5 py-3 text-sm text-neutral-900 bg-neutral-50/70 rounded-2xl border border-neutral-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-lime-500 transition-all placeholder:text-neutral-400 font-medium"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="email" className="block text-xs font-bold text-neutral-800 uppercase tracking-wider">
            Owner Email
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="owner@business.com"
              className="w-full pl-10 pr-3.5 py-3 text-sm text-neutral-900 bg-neutral-50/70 rounded-2xl border border-neutral-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-lime-500 transition-all placeholder:text-neutral-400 font-medium"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="password" className="block text-xs font-bold text-neutral-800 uppercase tracking-wider">
            Password (min 6 characters)
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              placeholder="••••••••"
              className="w-full pl-10 pr-3.5 py-3 text-sm text-neutral-900 bg-neutral-50/70 rounded-2xl border border-neutral-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-lime-500 transition-all placeholder:text-neutral-400 font-medium"
            />
          </div>
        </div>

        <div className="p-3 bg-neutral-50 rounded-2xl border border-neutral-200/80 text-[11px] text-neutral-600 flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-lime-700 shrink-0 mt-0.5" />
          <span>
            Your business data is isolated with PostgreSQL Row Level Security (RLS). Only your authenticated account can edit your profile.
          </span>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full py-3.5 px-4 bg-lime-500 hover:bg-lime-600 active:scale-98 disabled:opacity-70 disabled:cursor-not-allowed text-neutral-950 font-extrabold text-sm rounded-2xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          {isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-neutral-950" />
              <span>Creating your account...</span>
            </>
          ) : (
            <>
              <UserPlus className="w-4 h-4" />
              <span>Create Owner Account</span>
            </>
          )}
        </button>

        <p className="text-[11px] text-neutral-500 text-center leading-relaxed pt-1">
          By creating an account, you agree to our{' '}
          <Link href="/terms" className="underline underline-offset-2 font-semibold text-neutral-800 hover:text-lime-700">
            Terms &amp; Conditions
          </Link>{' '}
          and acknowledge our{' '}
          <Link href="/privacy" className="underline underline-offset-2 font-semibold text-neutral-800 hover:text-lime-700">
            Privacy Policy
          </Link>.
        </p>
      </form>
    </div>
  );
}
