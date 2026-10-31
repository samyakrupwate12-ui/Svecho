-- ==============================================================================
-- Svecho Phase 2A Migration: Business Authentication & Persistent Profiles
-- ==============================================================================

-- 1. Create the businesses table
create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  slug text not null,
  category text not null,
  subcategory text not null,
  products_services text[] not null default '{}'::text[],
  keywords text[] not null default '{}'::text[],
  city text not null,
  address text not null default '',
  google_review_url text not null,
  drafts_created integer not null default 0,
  google_clicks integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint businesses_slug_unique unique (slug),
  constraint businesses_owner_id_unique unique (owner_id)
);

-- 2. Performance indexes
create index if not exists idx_businesses_owner_id on public.businesses(owner_id);
create index if not exists idx_businesses_slug on public.businesses(slug);

-- 3. Automatic updated_at timestamp trigger
create or replace function public.handle_business_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_businesses_updated_at on public.businesses;
create trigger set_businesses_updated_at
  before update on public.businesses
  for each row
  execute function public.handle_business_updated_at();

-- 4. Enable Row Level Security (RLS)
alter table public.businesses enable row level security;

-- 5. Row Level Security Policies

-- Policy A: Public visitors (logged in or unauthenticated) can view public business details
-- Note: Sensitive owner_id and credentials are never selected by public endpoints (/r/[slug]).
create policy "Public businesses are viewable by everyone"
  on public.businesses
  for select
  using (true);

-- Policy B: Authenticated business owners can only insert their own record
create policy "Owners can insert their own business"
  on public.businesses
  for insert
  to authenticated
  with check (auth.uid() = owner_id);

-- Policy C: Authenticated business owners can only update their own record
create policy "Owners can update their own business"
  on public.businesses
  for update
  to authenticated
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

-- Policy D: Authenticated business owners can delete their own record
create policy "Owners can delete their own business"
  on public.businesses
  for delete
  to authenticated
  using (auth.uid() = owner_id);

-- ==============================================================================
-- End of Migration
-- ==============================================================================
