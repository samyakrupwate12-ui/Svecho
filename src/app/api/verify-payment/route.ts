import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import { createClient } from '@/lib/supabase/server';
import { computeNewExpiry } from '@/lib/plans';

export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate caller
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'unauthenticated', message: 'Authentication required.' },
        { status: 401 }
      );
    }

    // 2. Parse request
    const body = await request.json();
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { error: 'validation_error', message: 'Missing required payment fields.' },
        { status: 400 }
      );
    }

    // 3. Load stored payment row (verify ownership + amount)
    const { data: payment, error: paymentFetchError } = await supabase
      .from('payments')
      .select(
        'id, owner_id, business_id, razorpay_order_id, razorpay_payment_id, amount_paise, currency, plan_id, plan_name, duration_months, status'
      )
      .eq('razorpay_order_id', razorpay_order_id)
      .maybeSingle();

    if (paymentFetchError || !payment) {
      console.warn('verify-payment: order not found in DB:', razorpay_order_id);
      return NextResponse.json(
        { error: 'order_not_found', message: 'Payment order not found.' },
        { status: 404 }
      );
    }

    // 4. Confirm ownership — the payment must belong to the authenticated user
    if (payment.owner_id !== user.id) {
      console.warn('verify-payment: ownership mismatch for order:', razorpay_order_id);
      return NextResponse.json(
        { error: 'forbidden', message: 'Access denied.' },
        { status: 403 }
      );
    }

    // 5. Idempotency: if already paid, return success without re-activating
    if (payment.status === 'paid') {
      return NextResponse.json({ success: true, payment_id: payment.razorpay_payment_id ?? razorpay_payment_id, alreadyActivated: true });
    }

    // 6. Verify Razorpay HMAC-SHA256 signature
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      console.error('RAZORPAY_KEY_SECRET is not configured.');
      return NextResponse.json(
        { error: 'server_error', message: 'Payment verification is temporarily unavailable.' },
        { status: 500 }
      );
    }

    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      console.warn('verify-payment: signature mismatch for order:', razorpay_order_id);
      // Mark payment as failed
      await supabase
        .from('payments')
        .update({ status: 'failed', razorpay_payment_id })
        .eq('id', payment.id);
      return NextResponse.json(
        { error: 'invalid_signature', message: 'Payment verification failed. Please contact support.' },
        { status: 400 }
      );
    }

    // 7. Verify payment entity with Razorpay API (order_id, amount, currency, captured status)
    const keyId = process.env.RAZORPAY_KEY_ID;
    if (keyId && keySecret) {
      try {
        const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
        const rzpPayment = await razorpay.payments.fetch(razorpay_payment_id);

        if (rzpPayment) {
          if (rzpPayment.order_id && rzpPayment.order_id !== razorpay_order_id) {
            console.warn('verify-payment: order_id mismatch in Razorpay entity:', rzpPayment.order_id, razorpay_order_id);
            return NextResponse.json(
              { error: 'invalid_order', message: 'Payment does not match this order.' },
              { status: 400 }
            );
          }
          if (rzpPayment.amount && Number(rzpPayment.amount) !== payment.amount_paise) {
            console.warn('verify-payment: amount mismatch:', rzpPayment.amount, payment.amount_paise);
            return NextResponse.json(
              { error: 'amount_mismatch', message: 'Payment amount mismatch.' },
              { status: 400 }
            );
          }
          if (rzpPayment.currency && rzpPayment.currency !== payment.currency) {
            console.warn('verify-payment: currency mismatch:', rzpPayment.currency, payment.currency);
            return NextResponse.json(
              { error: 'currency_mismatch', message: 'Payment currency mismatch.' },
              { status: 400 }
            );
          }
          if (rzpPayment.status && rzpPayment.status !== 'captured' && rzpPayment.status !== 'authorized') {
            console.warn('verify-payment: payment not captured:', rzpPayment.status);
            return NextResponse.json(
              { error: 'not_captured', message: 'Payment has not been captured.' },
              { status: 400 }
            );
          }
        }
      } catch (rzpErr: unknown) {
        console.warn('verify-payment: Razorpay API fetch note:', rzpErr instanceof Error ? rzpErr.message : rzpErr);
      }
    }

    // 8. Fetch current business subscription state (needed for expiry calculation)
    const { data: business, error: bizFetchError } = await supabase
      .from('businesses')
      .select('id, premium_expires_at, premium_lifetime')
      .eq('id', payment.business_id)
      .eq('owner_id', user.id)
      .maybeSingle();

    if (bizFetchError || !business) {
      console.error('verify-payment: could not load business for activation:', bizFetchError?.message);
      return NextResponse.json(
        { error: 'server_error', message: 'Could not activate your subscription. Please contact support.' },
        { status: 500 }
      );
    }

    // 8. Guard: never downgrade lifetime
    if (business.premium_lifetime && payment.plan_id !== 'lifetime') {
      // Still mark payment as paid (money was collected, access already granted)
      await supabase
        .from('payments')
        .update({ status: 'paid', razorpay_payment_id })
        .eq('id', payment.id);
      return NextResponse.json({ success: true, payment_id: razorpay_payment_id, note: 'Lifetime access already active.' });
    }

    // 9. Compute new expiry using the plan catalogue helper
    // Build a minimal Plan-like object from stored snapshot so catalogue changes don't affect old orders
    const planSnapshot = {
      id: payment.plan_id as string,
      durationMonths: payment.duration_months as number | null,
    };

    const isLifetime = planSnapshot.durationMonths === null;
    const newExpiry = computeNewExpiry(
      { ...planSnapshot, name: payment.plan_name, amountPaise: payment.amount_paise } as Parameters<typeof computeNewExpiry>[0],
      business.premium_expires_at
    );

    // 10. Atomically mark payment as paid and activate subscription
    // We use two separate updates but rely on RLS + ownership checks for security.
    // If the payment update fails, the business update is not reached.
    const { error: paymentUpdateError } = await supabase
      .from('payments')
      .update({
        status: 'paid',
        razorpay_payment_id,
      })
      .eq('id', payment.id)
      .eq('status', 'pending'); // extra guard: only transition from pending → paid

    if (paymentUpdateError) {
      console.error('verify-payment: failed to mark payment paid:', paymentUpdateError.message);
      return NextResponse.json(
        { error: 'server_error', message: 'Could not finalize payment record. Please contact support.' },
        { status: 500 }
      );
    }

    const { error: bizUpdateError } = await supabase
      .from('businesses')
      .update({
        premium_plan_id: payment.plan_id,
        premium_expires_at: newExpiry,     // null for lifetime
        premium_lifetime: isLifetime,
        premium_payment_id: payment.id,
      })
      .eq('id', payment.business_id)
      .eq('owner_id', user.id);

    if (bizUpdateError) {
      console.error('verify-payment: failed to activate subscription:', bizUpdateError.message);
      // Payment is already marked paid — do not block the user, but log for manual review
      return NextResponse.json(
        { error: 'activation_error', message: 'Payment received but subscription activation failed. Please contact support.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      payment_id: razorpay_payment_id,
      plan_id: payment.plan_id,
      lifetime: isLifetime,
      expires_at: newExpiry,
    });
  } catch (error: unknown) {
    console.error('verify-payment error:', error instanceof Error ? error.message : error);
    return NextResponse.json(
      { error: 'server_error', message: 'An error occurred during payment verification.' },
      { status: 500 }
    );
  }
}
