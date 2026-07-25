import { createClient } from '@/lib/supabase/server';
import { getProfile } from '@/lib/supabase/dal';
import type { Profile } from '@/lib/types';
import AdminInvestorsTable, { type InvestorRow } from './admin-investors-table';

export default async function AdminInvestorsPage() {
  const supabase = await createClient();
  const me = await getProfile();

  const [{ data: profiles }, { data: offers }] = await Promise.all([
    supabase.from('profiles').select('*').order('created_at', { ascending: false }),
    supabase.from('offers').select('investor_id, status'),
  ]);

  const bidStats: Record<string, { bidCount: number; acceptedCount: number }> = {};
  for (const o of offers ?? []) {
    const s = (bidStats[o.investor_id] ??= { bidCount: 0, acceptedCount: 0 });
    s.bidCount += 1;
    if (o.status === 'accepted') s.acceptedCount += 1;
  }

  const rows: InvestorRow[] = ((profiles as Profile[] | null) ?? []).map((p) => ({
    ...p,
    bidCount: bidStats[p.id]?.bidCount ?? 0,
    acceptedCount: bidStats[p.id]?.acceptedCount ?? 0,
  }));

  return (
    <div>
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Investors</h1>
        <p className="mt-0.5 text-sm text-slate-500">{rows.length} accounts total.</p>
      </div>

      <div className="mt-6">
        <AdminInvestorsTable rows={rows} currentUserId={me?.id ?? ''} />
      </div>
    </div>
  );
}
