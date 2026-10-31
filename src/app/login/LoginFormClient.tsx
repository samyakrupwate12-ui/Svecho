'use client';

import React, { useActionState } from 'react';
import { useSearchParams } from 'next/navigation';
import { loginAction } from '@/lib/auth/actions';
import { Mail, Lock, LogIn, AlertCircle, Loader2 } from 'lucide-react';

export function LoginFormClient() {
  const searchParams = useSearchParams();
  const redirectTo = searchParams?.get('redirectTo') || '/dashboard';
  const [state, formAction, isPending] = useActionState(loginAction, null);

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-6 border border-neutral-200/90 shadow-2xs">
      <form action={formAction} className="space-y-4">
        <input type="hidden" name="redirectTo" value={redirectTo} />

        {state?.error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-2.5 text-xs text-red-800 animate-in fade-in">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed">{state.error}</p>
          </div>
        )}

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
            Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              className="w-full pl-10 pr-3.5 py-3 text-sm text-neutral-900 bg-neutral-50/70 rounded-2xl border border-neutral-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-lime-500 transition-all placeholder:text-neutral-400 font-medium"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full mt-2 py-3.5 px-4 bg-neutral-900 hover:bg-neutral-800 active:scale-98 disabled:opacity-70 disabled:cursor-not-allowed text-white font-extrabold text-sm rounded-2xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          {isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-lime-400" />
              <span>Signing in...</span>
            </>
          ) : (
            <>
              <LogIn className="w-4 h-4 text-lime-400" />
              <span>Sign In to Dashboard</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
