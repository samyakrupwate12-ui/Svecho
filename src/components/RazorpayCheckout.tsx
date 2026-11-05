'use client';

import React, { useState, useRef } from 'react';
import Script from 'next/script';
import { CreditCard, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import type { PlanId } from '@/lib/plans';

// Minimal Razorpay global type declaration
declare global {
  interface Window {
    Razorpay?: new (options: RzpOptions) => RzpInstance;
  }
}

interface RzpOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: RzpSuccessResponse) => void;
  prefill?: { name?: string; email?: string; contact?: string };
  theme?: { color?: string };
  modal?: { ondismiss?: () => void };
}

interface RzpInstance {
  open(): void;
  on(event: string, handler: (response: RzpFailedResponse) => void): void;
}

interface RzpSuccessResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RzpFailedResponse {
  error: { code?: string; description?: string; reason?: string };
}

export interface RazorpayCheckoutProps {
  /** Plan ID from the shared catalogue */
  planId: PlanId;
  /** Display price shown on the button */
  priceDisplay: string;
  /** Plan name shown on the button */
  planName: string;
  /** Description shown in the Razorpay modal */
  planDescription: string;
  /** CTA label */
  buttonLabel: string;
  /** Called when payment verified successfully */
  onSuccess?: (paymentId: string, expiresAt: string | null, lifetime: boolean) => void;
}

type PaymentStatus = 'idle' | 'creating' | 'pending' | 'verifying' | 'success' | 'failed';

export function RazorpayCheckout({
  planId,
  priceDisplay,
  planName,
  planDescription,
  buttonLabel,
  onSuccess,
}: RazorpayCheckoutProps) {
  const [status, setStatus] = useState<PaymentStatus>('idle');
  const [paymentId, setPaymentId] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [isLifetime, setIsLifetime] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  // Guard against opening multiple modals on repeated clicks
  const isOpenRef = useRef(false);

  const handlePayment = async () => {
    if (isOpenRef.current || status === 'creating' || status === 'pending' || status === 'verifying') {
      return;
    }
    if (!scriptLoaded || !window.Razorpay) {
      setErrorMessage('Payment service is loading. Please wait a moment and try again.');
      return;
    }

    isOpenRef.current = true;
    setStatus('creating');
    setErrorMessage(null);

    try {
      // 1. Create order on the backend (amount resolved server-side from planId)
      const orderRes = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId }),
      });

      if (!orderRes.ok) {
        const data = await orderRes.json().catch(() => ({}));
        if (orderRes.status === 401) {
          // Redirect to login, preserving plan selection
          window.location.href = `/login?redirectTo=/payment?plan=${planId}`;
          return;
        }
        throw new Error(data.message || 'Could not create payment order. Please try again.');
      }

      const orderData = await orderRes.json();
      const { order_id, amount, currency } = orderData;

      // 2. Open Razorpay modal
      setStatus('pending');

      const razorpayKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
      if (!razorpayKey) {
        throw new Error('Payment service is not configured correctly.');
      }

      const rzp = new window.Razorpay({
        key: razorpayKey,
        amount,
        currency,
        name: 'Svecho',
        description: planDescription,
        order_id,
        handler: async (response: RzpSuccessResponse) => {
          // 3. Verify signature server-side
          setStatus('verifying');
          try {
            const verifyRes = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const verifyData = await verifyRes.json().catch(() => ({}));
            if (!verifyRes.ok) {
              throw new Error(verifyData.message || 'Payment verification failed.');
            }

            setPaymentId(response.razorpay_payment_id);
            setExpiresAt(verifyData.expires_at ?? null);
            setIsLifetime(verifyData.lifetime ?? false);
            setStatus('success');
            isOpenRef.current = false;
            onSuccess?.(response.razorpay_payment_id, verifyData.expires_at ?? null, verifyData.lifetime ?? false);
          } catch (verifyErr: unknown) {
            const msg = verifyErr instanceof Error ? verifyErr.message : 'Verification failed. Please contact support.';
            setErrorMessage(msg);
            setStatus('failed');
            isOpenRef.current = false;
          }
        },
        theme: { color: '#84cc16' }, // lime-500
        modal: {
          ondismiss: () => {
            isOpenRef.current = false;
            setStatus((prev) => (prev === 'pending' || prev === 'creating' ? 'idle' : prev));
          },
        },
      });

      rzp.on('payment.failed', (response: RzpFailedResponse) => {
        const reason = response.error?.description || 'Your payment could not be completed. Please try again.';
        setErrorMessage(reason);
        setStatus('failed');
        isOpenRef.current = false;
      });

      rzp.open();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Something went wrong. Please try again.';
      setErrorMessage(message);
      setStatus('failed');
      isOpenRef.current = false;
    }
  };

  const handleRetry = () => {
    setStatus('idle');
    setErrorMessage(null);
    setPaymentId(null);
    setExpiresAt(null);
    setIsLifetime(false);
  };

  const isLoading = status === 'creating' || status === 'pending' || status === 'verifying';

  const loadingLabel =
    status === 'creating' ? 'Preparing…' :
    status === 'verifying' ? 'Confirming payment…' :
    'Opening checkout…';

  return (
    <>
      {/* Load Razorpay checkout.js once per page */}
      <Script
        id="razorpay-checkout-js"
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="lazyOnload"
        onLoad={() => setScriptLoaded(true)}
        onError={() => setErrorMessage('Payment service failed to load. Please refresh the page.')}
      />

      <div className="w-full">
        {/* Success state */}
        {status === 'success' && (
          <div className="flex flex-col items-center gap-3 py-6 text-center animate-in fade-in">
            <CheckCircle2 size={40} className="text-lime-500" />
            <div>
              <p className="font-black text-neutral-900 text-lg">Payment successful!</p>
              <p className="text-sm text-neutral-600 mt-1">
                {isLifetime
                  ? 'You now have lifetime access to Svecho Premium.'
                  : expiresAt
                  ? `Your Premium access is active until ${new Date(expiresAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}.`
                  : 'Your Premium access is now active.'}
              </p>
            </div>
            {paymentId && (
              <p className="text-xs text-neutral-400 font-mono break-all">Ref: {paymentId}</p>
            )}
          </div>
        )}

        {/* Failed state */}
        {status === 'failed' && (
          <div className="flex flex-col items-center gap-2 py-4 text-center animate-in fade-in">
            <XCircle size={28} className="text-red-500" />
            <p className="text-sm text-neutral-700">{errorMessage || 'Payment could not be completed.'}</p>
            <button
              onClick={handleRetry}
              className="mt-1 px-4 py-2 text-xs font-bold text-neutral-900 bg-lime-100 hover:bg-lime-200 rounded-xl transition-colors"
            >
              Try again
            </button>
          </div>
        )}

        {/* Idle / Loading — show CTA button */}
        {status !== 'success' && status !== 'failed' && (
          <>
            <button
              onClick={handlePayment}
              disabled={isLoading}
              className="
                inline-flex items-center justify-center gap-2
                w-full px-5 py-3.5
                bg-lime-500 hover:bg-lime-600 active:scale-[0.98]
                disabled:opacity-60 disabled:cursor-not-allowed
                text-neutral-900 font-black text-sm
                rounded-2xl transition-all duration-150 shadow-sm
              "
            >
              {isLoading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  {loadingLabel}
                </>
              ) : (
                <>
                  <CreditCard size={16} />
                  {buttonLabel} — {priceDisplay}
                </>
              )}
            </button>

            {errorMessage && status === 'idle' && (
              <p className="text-xs text-red-600 text-center mt-2">{errorMessage}</p>
            )}

            <p className="text-[11px] text-neutral-400 text-center mt-3">
              Payments processed securely by Razorpay. Card details are never shared with Svecho.
            </p>
          </>
        )}
      </div>
    </>
  );
}
