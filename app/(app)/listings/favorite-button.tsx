'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function FavoriteButton({
  listingId,
  initialFavorited,
  size = 'md',
}: {
  listingId: string;
  initialFavorited: boolean;
  size?: 'sm' | 'md';
}) {
  const [favorited, setFavorited] = useState(initialFavorited);
  const [pending, setPending] = useState(false);

  async function toggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (pending) return;
    setPending(true);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setPending(false);
      return;
    }

    if (favorited) {
      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('listing_id', listingId)
        .eq('investor_id', user.id);
      if (!error) setFavorited(false);
    } else {
      const { error } = await supabase.from('favorites').insert({ listing_id: listingId, investor_id: user.id });
      if (!error) setFavorited(true);
    }

    setPending(false);
  }

  const dims = size === 'sm' ? 'h-6 w-6 text-sm' : 'h-9 w-9 text-lg';

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      aria-label={favorited ? 'Remove from favorites' : 'Add to favorites'}
      className={`flex ${dims} items-center justify-center rounded-full bg-white/90 shadow-sm transition hover:scale-110 disabled:opacity-60`}
    >
      {favorited ? '❤️' : '🤍'}
    </button>
  );
}
