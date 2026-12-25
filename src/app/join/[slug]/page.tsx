import { Suspense } from 'react';
import { Registration } from '@/gym/Workspace';
export const metadata = { title: 'Gym registration', robots: { index: false } };
export const instant = false;
async function Join({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )
    return <p>Registration unavailable. Contact the gym.</p>;
  return <Registration slug={slug} />;
}
export default function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<p>Loading gym…</p>}>
      <Join params={params} />
    </Suspense>
  );
}
