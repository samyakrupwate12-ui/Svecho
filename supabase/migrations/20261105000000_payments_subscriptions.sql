-- ==============================================================================
-- Svecho Migration: Payments & Premium Subscriptions
-- ==============================================================================
-- Apply via Supabase dashboard SQL editor or Supabase CLI:
--   supabase db push  (if using local dev)
--   Or paste into Supabase Dashboard → SQL Editor → Run
-- ==============================================================================

-- 1. payments table: stores every Razorpay order and its outcome
-- Each row is created when the backend creates a Razorpay order and updated
-- when payment is verified. This is the authoritative record.
create table if not exists public.payments (
  id                  uuid primary key default gen_random_uuid(),
  owner_id            uuid not null references auth.users(id) on delete cascade,
  business_id         uuid not null references public.businesses(id) on delete cascade,

  -- Razorpay identifiers
  razorpay_order_id   text not null,
  razorpay_payment_id text,

  -- Plan snapshot (immutable; catalogue changes do not alter past orders)
  plan_id             text not null,
  plan_name           text not null,
  amount_paise        integer not null,
  currency            text not null default 'INR',
  duration_months     integer,            -- null = lifetime

  -- Payment lifecycle
  -- 'pending'   → order created, awaiting payment
  -- 'paid'      → signature verified, access activated
  -- 'failed'    → payment failed or verification failed
  -- 'cancelled' → user dismissed modal
  status              text not null default 'pending'
                        check (status in ('pending', 'paid', 'failed', 'cancelled')),

  -- Timestamps
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),

  -- Idempotency: one Razorpay order ID per payment row
  constraint payments_razorpay_order_id_unique unique (razorpay_order_id)
);

create index if not exists idx_payments_owner_id    on public.payments(owner_id);
create index if not exists idx_payments_business_id on public.payments(business_id);
create index if not exists idx_payments_status      on public.payments(status);

-- Auto-update updated_at
create or replace function public.handle_payments_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_payments_updated_at on public.payments;
create trigger set_payments_updated_at
  before update on public.payments
  for each row execute function public.handle_payments_updated_at();

-- 2. Enable Row Level Security on payments
alter table public.payments enable row level security;

-- Policy: owners can only see and write their own payment rows
create policy "Owners can view own payments"
  on public.payments for select
  to authenticated
  using (auth.uid() = owner_id);

create policy "Service role can insert payments"
  on public.payments for insert
  to authenticated
  with check (auth.uid() = owner_id);

-- Service role bypass for server-side verification (route handlers use anon key
-- with the user's JWT, so authenticated role applies)
create policy "Owners can update own payments"
  on public.payments for update
  to authenticated
  using (auth.uid() = owner_id);

-- 3. Add subscription columns to businesses table
-- premium_expires_at: null = no active Premium, specific date = expires then, 'lifetime' encoded as far-future sentinel
-- We use a nullable timestamptz + a boolean flag for clarity.
alter table if exists public.businesses
  add column if not exists premium_plan_id    text,
  add column if not exists premium_expires_at timestamptz,   -- null = not premium / expired
  add column if not exists premium_lifetime   boolean not null default false,
  add column if not exists premium_payment_id uuid references public.payments(id);

-- Index for fast dashboard lookups
create index if not exists idx_businesses_premium on public.businesses(owner_id, premium_expires_at);

-- ==============================================================================
-- End of Migration
-- ==============================================================================

