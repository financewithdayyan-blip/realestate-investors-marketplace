'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function DeleteListingButton({ listingId }: { listingId: string }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!confirm('Delete this listing? This cannot be undone.')) return;
    setDeleting(true);
    const supabase = createClient();
    await supabase.from('listings').delete().eq('id', listingId);
    setDeleting(false);
    router.refresh();
  }

  return (
    <button onClick={handleDelete} disabled={deleting} className="text-red-600 hover:underline disabled:opacity-60">
      {deleting ? 'Deleting…' : 'Delete'}
    </button>
  );
}
