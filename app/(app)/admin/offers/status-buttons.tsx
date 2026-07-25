'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import type { OfferStatus } from '@/lib/types';

export default function OfferStatusButtons({ offerId, status }: { offerId: string; status: OfferStatus }) {
  const router = useRouter();
  const [updating, setUpdating] = useState(false);

  async function accept() {
    setUpdating(true);
    const supabase = createClient();
    await supabase.rpc('accept_offer', { p_offer_id: offerId });
    setUpdating(false);
    router.refresh();
  }

  async function reject() {
    setUpdating(true);
    const supabase = createClient();
    await supabase.from('offers').update({ status: 'rejected' }).eq('id', offerId);
    setUpdating(false);
    router.refresh();
  }

  async function revert() {
    setUpdating(true);
    const supabase = createClient();
    if (status === 'accepted') {
      await supabase.rpc('revert_offer', { p_offer_id: offerId });
    } else {
      await supabase.from('offers').update({ status: 'pending' }).eq('id', offerId);
    }
    setUpdating(false);
    router.refresh();
  }

  if (status !== 'pending') {
    return (
      <button onClick={revert} disabled={updating} className="text-xs text-slate-500 hover:underline">
        {status === 'accepted' ? 'Undo (reopen listing)' : 'Reset to pending'}
      </button>
    );
  }

  return (
    <div className="flex gap-3">
      <button
        onClick={accept}
        disabled={updating}
        className="rounded-md bg-green-600 px-3 py-1 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-60"
      >
        Accept
      </button>
      <button
        onClick={reject}
        disabled={updating}
        className="rounded-md bg-red-600 px-3 py-1 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
      >
        Reject
      </button>
    </div>
  );
}
