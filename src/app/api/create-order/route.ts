import { NextRequest, NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import { createClient } from '@/lib/supabase/server';
import { resolvePlan } from '@/lib/plans';

const getRazorpayInstance = (): Razorpay => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new Error('Razorpay credentials are not configured.');
  }

  return new Razorpay({ key_id: keyId, key_secret: keySecret });
};

export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate the caller — only logged-in business owners may create orders
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'unauthenticated', message: 'You must be logged in to make a purchase.' },
        { status: 401 }
      );
    }

    // 2. Parse and validate the plan ID from the request (never trust browser-supplied amounts)
    const body = await request.json();
    const { planId } = body;

    if (!planId || typeof planId !== 'string') {
      return NextResponse.json(
        { error: 'validation_error', message: 'A plan selection is required.' },
        { status: 400 }
      );
    }

    const plan = resolvePlan(planId);
    if (!plan) {
      return NextResponse.json(
        { error: 'invalid_plan', message: 'The selected plan is not available.' },
        { status: 400 }
      );
    }

    // 3. Fetch the owner's business profile (needed for business_id association)
    const { data: business, error: bizError } = await supabase
      .from('businesses')
      .select('id, premium_lifetime')
      .eq('owner_id', user.id)
      .maybeSingle();

    if (bizError || !business) {
      return NextResponse.json(
        {
          error: 'profile_not_found',
          message: 'Please complete your business profile before making a purchase.',
        },
        { status: 404 }
      );
    }

    // 4. Guard: do not downgrade lifetime to anything else
    if (business.premium_lifetime && plan.id !== 'lifetime') {
      return NextResponse.json(
        {
          error: 'already_lifetime',
          message: 'You already have lifetime access. No further purchase is needed.',
        },
        { status: 409 }
      );
    }

    // 5. Create Razorpay order on the server (amount comes from catalogue, not the browser)
    const razorpay = getRazorpayInstance();
    const receipt = `svecho_${user.id.slice(0, 8)}_${Date.now()}`.slice(0, 40);

    const order = await razorpay.orders.create({
      amount: plan.amountPaise,
      currency: 'INR',
      receipt,
    });

    // 6. Store the pending payment row in the database
    const { data: payment, error: paymentError } = await supabase
      .from('payments')
      .insert({
        owner_id: user.id,
        business_id: business.id,
        razorpay_order_id: order.id,
        plan_id: plan.id,
        plan_name: plan.name,
        amount_paise: plan.amountPaise,
        currency: 'INR',
        duration_months: plan.durationMonths,
        status: 'pending',
      })
      .select('id')
      .single();

    if (paymentError) {
      console.error('Failed to store payment row:', paymentError.message);
      return NextResponse.json(
        { error: 'server_error', message: 'Failed to create payment order. Please try again.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      order_id: order.id,
      amount: plan.amountPaise,
      currency: 'INR',
      plan_id: plan.id,
      plan_name: plan.name,
      plan_description: plan.description,
      payment_row_id: payment.id,
    });
  } catch (error: unknown) {
    console.error('create-order error:', error instanceof Error ? error.message : error);
    return NextResponse.json(
      { error: 'server_error', message: 'Failed to create payment order. Please try again.' },
      { status: 500 }
    );
  }
}
