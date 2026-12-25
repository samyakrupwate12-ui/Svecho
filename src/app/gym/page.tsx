import { Suspense } from 'react';
import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { getOwnerBusinessProfile } from '@/lib/business/actions';
import { Owner } from '@/gym/Workspace';

export const metadata = { title: 'Gym management', robots: { index: false } };
async function Workspace() {
  await connection();
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ===
      'https://your-project-ref.supabase.co'
  )
    redirect('/gym/demo');
  const { userId, profile } = await getOwnerBusinessProfile();
  if (!userId) redirect('/login?redirectTo=/gym');
  if (!profile) redirect('/setup?new=1');
  return <Owner businessId={profile.id} />;
}
export default function Page() {
  return (
    <Suspense fallback={<p>Checking gym access…</p>}>
      <Workspace />
    </Suspense>
  );
}
