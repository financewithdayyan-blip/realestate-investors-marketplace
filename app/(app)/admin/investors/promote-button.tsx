'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import type { UserRole } from '@/lib/types';

export default function PromoteButton({ userId, role }: { userId: string; role: UserRole }) {
  const router = useRouter();
  const [updating, setUpdating] = useState(false);

  async function promote() {
    if (!confirm('Promote this investor to admin? They will get full access to the admin panel.')) return;
    setUpdating(true);
    const supabase = createClient();
    await supabase.rpc('promote_to_admin', { p_user_id: userId });
    setUpdating(false);
    router.refresh();
  }

  async function demote() {
    if (!confirm('Demote this admin back to a regular investor account?')) return;
    setUpdating(true);
    const supabase = createClient();
    await supabase.rpc('demote_to_investor', { p_user_id: userId });
    setUpdating(false);
    router.refresh();
  }

  if (role === 'admin') {
    return (
      <button onClick={demote} disabled={updating} className="text-xs font-medium text-slate-500 hover:underline disabled:opacity-60">
        {updating ? 'Working…' : 'Demote to investor'}
      </button>
    );
  }

  return (
    <button onClick={promote} disabled={updating} className="text-xs font-medium text-blue-600 hover:underline disabled:opacity-60">
      {updating ? 'Working…' : 'Promote to admin'}
    </button>
  );
}
