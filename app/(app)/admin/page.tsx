import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const [{ count: totalListings }, { count: activeListings }, { count: totalOffers }, { count: pendingOffers }] =
    await Promise.all([
      supabase.from('listings').select('*', { count: 'exact', head: true }),
      supabase.from('listings').select('*', { count: 'exact', head: true }).eq('status', 'active'),
      supabase.from('offers').select('*', { count: 'exact', head: true }),
      supabase.from('offers').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    ]);

  const stats = [
    { label: 'Total listings', value: totalListings ?? 0 },
    { label: 'Active listings', value: activeListings ?? 0 },
    { label: 'Total offers', value: totalOffers ?? 0 },
    { label: 'Pending offers', value: pendingOffers ?? 0 },
  ];

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Admin dashboard</h1>
        <div className="flex gap-3">
          <Link href="/admin/listings/new" className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
            + New listing
          </Link>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-lg border border-slate-200 bg-white p-4">
            <div className="text-2xl font-bold text-slate-900">{s.value}</div>
            <div className="text-sm text-slate-500">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="mt-8 flex gap-4">
        <Link href="/admin/listings" className="text-sm font-medium text-blue-600 hover:underline">
          Manage listings →
        </Link>
        <Link href="/admin/offers" className="text-sm font-medium text-blue-600 hover:underline">
          Review offers →
        </Link>
      </div>
    </div>
  );
}
