'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { RazorpayCheckout } from '@/components/RazorpayCheckout';
import { PLANS, PLAN_LIST, resolvePlan } from '@/lib/plans';
import type { PlanId } from '@/lib/plans';

interface PaymentClientProps {
  initialPlanId: PlanId | null;
}

export function PaymentClient({ initialPlanId }: PaymentClientProps) {
  const [selectedPlanId, setSelectedPlanId] = useState<PlanId>(
    initialPlanId && resolvePlan(initialPlanId) ? initialPlanId : 'yearly'
  );
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [successExpiresAt, setSuccessExpiresAt] = useState<string | null>(null);
  const [successLifetime, setSuccessLifetime] = useState(false);

  const selectedPlan = PLANS[selectedPlanId];

  const handleSuccess = (paymentId: string, expiresAt: string | null, lifetime: boolean) => {
    setPaymentSuccess(true);
    setSuccessExpiresAt(expiresAt);
    setSuccessLifetime(lifetime);
  };

  if (paymentSuccess) {
    return (
      <div className="flex flex-col items-center gap-5 py-10 text-center animate-in fade-in">
        <div className="w-16 h-16 rounded-2xl bg-lime-50 border border-lime-200 flex items-center justify-center">
          <Check className="w-8 h-8 text-lime-600" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-black text-neutral-900">Welcome to Premium!</h2>
          <p className="text-sm text-neutral-600 max-w-sm mx-auto leading-relaxed">
            {successLifetime
              ? 'Your lifetime access is now active. Enjoy Svecho Premium with no expiry.'
              : successExpiresAt
              ? `Your Premium access is active until ${new Date(successExpiresAt).toLocaleDateString('en-IN', {
                  year: 'numeric', month: 'long', day: 'numeric',
                })}.`
              : 'Your Premium access is now active.'}
          </p>
        </div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 px-6 py-3 bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-sm rounded-2xl transition-all"
        >
          Go to Dashboard →
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Plan selector */}
      <div>
        <h2 className="text-xs font-bold uppercase tracking-widest text-neutral-400 mb-3">Select your plan</h2>
        <div className="grid grid-cols-1 gap-2.5">
          {PLAN_LIST.map((plan) => {
            const isSelected = plan.id === selectedPlanId;
            return (
              <button
                key={plan.id}
                onClick={() => setSelectedPlanId(plan.id as PlanId)}
                className={`
                  w-full flex items-center justify-between p-4 rounded-2xl border text-left transition-all cursor-pointer
                  ${isSelected
                    ? 'bg-neutral-900 border-neutral-700 ring-2 ring-lime-400'
                    : 'bg-white border-neutral-200 hover:border-neutral-300'}
                `}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    isSelected ? 'border-lime-400' : 'border-neutral-300'
                  }`}>
                    {isSelected && <div className="w-2 h-2 rounded-full bg-lime-400" />}
                  </div>
                  <div>
                    <span className={`font-bold text-sm ${isSelected ? 'text-white' : 'text-neutral-900'}`}>
                      {plan.name}
                    </span>
                    {plan.badge && (
                      <span className={`ml-2 text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                        isSelected ? 'bg-lime-400 text-neutral-900' : 'bg-neutral-100 text-neutral-600'
                      }`}>
                        {plan.badge}
                      </span>
                    )}
                    <p className={`text-xs mt-0.5 ${isSelected ? 'text-neutral-400' : 'text-neutral-500'}`}>
                      {plan.validityLabel}
                    </p>
                  </div>
                </div>
                <span className={`font-black text-lg tabular-nums ${isSelected ? 'text-white' : 'text-neutral-900'}`}>
                  {plan.priceDisplay}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected plan features summary */}
      <div className="bg-white rounded-2xl border border-neutral-200 p-4 space-y-2">
        <p className="text-xs font-bold text-neutral-500 uppercase tracking-widest">
          {selectedPlan.name} includes
        </p>
        <ul className="space-y-1.5">
          {selectedPlan.features.map((feature, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <Check className="w-3.5 h-3.5 text-lime-600 shrink-0 mt-0.5" />
              <span className="text-xs text-neutral-700 leading-snug">{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Checkout */}
      <div className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-bold text-neutral-900 text-sm">Order summary</p>
            <p className="text-xs text-neutral-500 mt-0.5">One-time payment · No auto-renewal</p>
          </div>
          <span className="font-black text-neutral-900 text-xl tabular-nums">{selectedPlan.priceDisplay}</span>
        </div>
        <div className="border-t border-neutral-100 pt-4">
          <RazorpayCheckout
            planId={selectedPlan.id as PlanId}
            priceDisplay={selectedPlan.priceDisplay}
            planName={selectedPlan.name}
            planDescription={selectedPlan.description}
            buttonLabel={selectedPlan.ctaLabel}
            onSuccess={handleSuccess}
          />
        </div>
      </div>

      <p className="text-center text-xs text-neutral-400">
        Need help?{' '}
        <Link href="/contact" className="underline hover:text-neutral-700 transition-colors">
          Contact us
        </Link>
        . View{' '}
        <Link href="/pricing" className="underline hover:text-neutral-700 transition-colors">
          all plans
        </Link>
        .
      </p>
    </div>
  );
}

