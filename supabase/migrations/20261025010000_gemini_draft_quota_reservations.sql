-- ==============================================================================
-- Svecho Phase 2B Migration: Gemini AI Draft Quotas, Atomic Reservations & Rate Limiting
-- ==============================================================================

-- 1. Ensure businesses table has drafts_reserved and draft_quota columns
alter table if exists public.businesses
  add column if not exists drafts_reserved integer not null default 0,
  add column if not exists draft_quota integer not null default 3;

-- 2. Create the draft_reservations table for atomic reservation tracking and idempotency
create table if not exists public.draft_reservations (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  idempotency_key text not null,
  client_ip_hash text not null,
  status text not null check (status in ('reserved', 'completed', 'failed', 'released')),
  draft_text text,
  rating integer,
  language text,
  product text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint unique_business_idempotency unique (business_id, idempotency_key)
);

-- 3. Performance & Abuse Prevention Indexes
create index if not exists idx_draft_res_ip_hash on public.draft_reservations(client_ip_hash, created_at desc);
create index if not exists idx_draft_res_business_status on public.draft_reservations(business_id, status);

-- 4. Enable Row Level Security on draft_reservations
alter table public.draft_reservations enable row level security;

-- Policy: Business owners can view draft logs for their own business
drop policy if exists "Owners can view own business draft reservations" on public.draft_reservations;
create policy "Owners can view own business draft reservations"
  on public.draft_reservations
  for select
  to authenticated
  using (
    exists (
      select 1 from public.businesses b
      where b.id = draft_reservations.business_id
        and b.owner_id = auth.uid()
    )
  );

-- ==============================================================================
-- 5. Atomic Quota Reservation RPC
-- Locks the business row FOR UPDATE, enforces the 3-draft quota, enforces IP rate limits,
-- and records an atomic reservation slot so concurrent requests cannot exceed allowance.
-- ==============================================================================
create or replace function public.reserve_draft_quota(
  p_business_slug text,
  p_idempotency_key text,
  p_client_ip_hash text,
  p_rating integer default null,
  p_language text default null,
  p_product text default null,
  p_max_quota integer default 3,
  p_rate_limit_window_seconds integer default 60,
  p_rate_limit_max_requests integer default 10
)
returns json
language plpgsql
security definer
as $$
declare
  v_business_id uuid;
  v_drafts_created integer;
  v_drafts_reserved integer;
  v_existing_id uuid;
  v_existing_status text;
  v_existing_draft text;
  v_recent_requests integer;
  v_reservation_id uuid;
begin
  -- 1. Find and lock the business row by slug
  select id, drafts_created, coalesce(drafts_reserved, 0)
  into v_business_id, v_drafts_created, v_drafts_reserved
  from public.businesses
  where slug = lower(trim(p_business_slug))
  for update;

  if not found then
    return json_build_object(
      'success', false,
      'error', 'business_not_found',
      'message', 'Business profile not found.'
    );
  end if;

  -- 2. Check for existing idempotency key for this business
  select id, status, draft_text
  into v_existing_id, v_existing_status, v_existing_draft
  from public.draft_reservations
  where business_id = v_business_id and idempotency_key = p_idempotency_key;

  if found then
    if v_existing_status = 'completed' and v_existing_draft is not null then
      return json_build_object(
        'success', true,
        'already_completed', true,
        'reservation_id', v_existing_id,
        'draft_text', v_existing_draft,
        'drafts_created', v_drafts_created
      );
    elsif v_existing_status = 'reserved' then
      return json_build_object(
        'success', true,
        'already_reserved', true,
        'reservation_id', v_existing_id,
        'drafts_created', v_drafts_created
      );
    end if;
  end if;

  -- 3. Abuse / rate limit check (count requests from this ip hash in recent window)
  select count(*)
  into v_recent_requests
  from public.draft_reservations
  where client_ip_hash = p_client_ip_hash
    and created_at > (now() - (p_rate_limit_window_seconds || ' seconds')::interval);

  if v_recent_requests >= p_rate_limit_max_requests then
    return json_build_object(
      'success', false,
      'error', 'rate_limit_exceeded',
      'message', 'Too many drafting requests. Please wait a moment before trying again.'
    );
  end if;

  -- 4. Quota check against (completed + in-flight reserved)
  if (v_drafts_created + v_drafts_reserved) >= p_max_quota then
    return json_build_object(
      'success', false,
      'error', 'quota_exhausted',
      'message', 'This business has reached its 3 free trial drafts limit. Customers can still write their review manually and post directly to Google.',
      'drafts_created', v_drafts_created,
      'max_quota', p_max_quota
    );
  end if;

  -- 5. Atomically reserve slot
  update public.businesses
  set drafts_reserved = coalesce(drafts_reserved, 0) + 1,
      updated_at = now()
  where id = v_business_id;

  insert into public.draft_reservations (
    business_id, idempotency_key, client_ip_hash, status, rating, language, product
  ) values (
    v_business_id, p_idempotency_key, p_client_ip_hash, 'reserved', p_rating, p_language, p_product
  )
  returning id into v_reservation_id;

  return json_build_object(
    'success', true,
    'reservation_id', v_reservation_id,
    'drafts_created', v_drafts_created,
    'drafts_reserved', v_drafts_reserved + 1,
    'max_quota', p_max_quota
  );
end;
$$;

-- ==============================================================================
-- 6. Commit Quota RPC
-- Called upon successful Gemini generation. Decrements drafts_reserved,
-- increments drafts_created, and saves the generated draft text for idempotency.
-- ==============================================================================
create or replace function public.commit_draft_quota(
  p_reservation_id uuid,
  p_draft_text text
)
returns json
language plpgsql
security definer
as $$
declare
  v_business_id uuid;
  v_status text;
  v_new_created integer;
begin
  select business_id, status
  into v_business_id, v_status
  from public.draft_reservations
  where id = p_reservation_id
  for update;

  if not found then
    return json_build_object('success', false, 'error', 'reservation_not_found');
  end if;

  if v_status = 'completed' then
    return json_build_object('success', true, 'already_committed', true);
  end if;

  -- Update business counters
  update public.businesses
  set drafts_reserved = greatest(0, coalesce(drafts_reserved, 1) - 1),
      drafts_created = drafts_created + 1,
      updated_at = now()
  where id = v_business_id
  returning drafts_created into v_new_created;

  -- Update reservation record
  update public.draft_reservations
  set status = 'completed',
      draft_text = p_draft_text,
      updated_at = now()
  where id = p_reservation_id;

  return json_build_object(
    'success', true,
    'drafts_created', v_new_created
  );
end;
$$;

-- ==============================================================================
-- 7. Release Quota RPC
-- Called if Gemini generation fails (network timeout, API error, safety block).
-- Immediately releases the reserved in-flight slot so quota is NOT lost.
-- ==============================================================================
create or replace function public.release_draft_quota(
  p_reservation_id uuid,
  p_error_message text default null
)
returns json
language plpgsql
security definer
as $$
declare
  v_business_id uuid;
  v_status text;
begin
  select business_id, status
  into v_business_id, v_status
  from public.draft_reservations
  where id = p_reservation_id
  for update;

  if not found then
    return json_build_object('success', false, 'error', 'reservation_not_found');
  end if;

  if v_status != 'reserved' then
    return json_build_object('success', true, 'status', v_status);
  end if;

  -- Decrement reserved counter on business
  update public.businesses
  set drafts_reserved = greatest(0, coalesce(drafts_reserved, 1) - 1),
      updated_at = now()
  where id = v_business_id;

  -- Mark reservation as failed/released
  update public.draft_reservations
  set status = 'failed',
      draft_text = coalesce(p_error_message, 'failed'),
      updated_at = now()
  where id = p_reservation_id;

  return json_build_object('success', true, 'released', true);
end;
$$;

-- ==============================================================================
-- 8. Get Business Trial Status RPC
-- ==============================================================================
create or replace function public.get_business_trial_status(
  p_business_slug text
)
returns json
language plpgsql
security definer
as $$
declare
  v_drafts_created integer;
  v_draft_quota integer;
begin
  select drafts_created, coalesce(draft_quota, 3)
  into v_drafts_created, v_draft_quota
  from public.businesses
  where slug = lower(trim(p_business_slug));

  if not found then
    return json_build_object('success', false, 'error', 'business_not_found');
  end if;

  return json_build_object(
    'success', true,
    'drafts_created', v_drafts_created,
    'max_quota', v_draft_quota,
    'quota_exhausted', (v_drafts_created >= v_draft_quota)
  );
end;
$$;

-- 9. Grant Permissions to anon & authenticated clients for execution
grant execute on function public.reserve_draft_quota to anon, authenticated, service_role;
grant execute on function public.commit_draft_quota to anon, authenticated, service_role;
grant execute on function public.release_draft_quota to anon, authenticated, service_role;
grant execute on function public.get_business_trial_status to anon, authenticated, service_role;
