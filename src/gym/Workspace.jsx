'use client';
import { useMemo } from 'react';
import { createClient } from '@/lib/supabase/client';
import { demoStore, gymStore, publicStore } from './store.mjs';
import GymApp, { JoinPage } from './App';
export function Owner({ businessId }) {
  const store = useMemo(
    () => gymStore(createClient(), businessId),
    [businessId],
  );
  return <GymApp key={businessId} store={store} />;
}
export function Preview() {
  const store = useMemo(() => demoStore(), []);
  return <GymApp store={store} />;
}
export function Registration({ slug }) {
  const store = useMemo(() => publicStore(createClient(), slug), [slug]);
  return <JoinPage key={slug} store={store} />;
}
