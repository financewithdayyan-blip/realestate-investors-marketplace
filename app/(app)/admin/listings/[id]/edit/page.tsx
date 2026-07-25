import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { Listing } from '@/lib/types';
import ListingForm from '../../listing-form';

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: listing } = await supabase.from('listings').select('*').eq('id', id).single();

  if (!listing) notFound();

  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900">Edit listing</h1>
      <div className="mt-6">
        <ListingForm listing={listing as Listing} />
      </div>
    </div>
  );
}
