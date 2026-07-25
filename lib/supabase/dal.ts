import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from './server';
import type { Profile } from '@/lib/types';

export const getUser = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
});

export const getProfile = cache(async (): Promise<Profile | null> => {
  const user = await getUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data } = await supabase
    .from('profiles')
    .select(
      'id, full_name, phone, role, avatar_url, investor_type, created_at, company_name, ' +
        'deal_type_interests, preferred_markets, budget_min, budget_max, funding_type, ' +
        'years_experience, deals_closed, has_proof_of_funds, bio'
    )
    .eq('id', user.id)
    .single();

  return data as Profile | null;
});

// "Secure" check per Next.js auth guidance: proxy.ts only does an optimistic
// session check, this does the real role check close to the data source.
export async function requireAdmin() {
  const profile = await getProfile();
  if (!profile) redirect('/login');
  if (profile.role !== 'admin') redirect('/listings');
  return profile;
}

export async function requireUser() {
  const user = await getUser();
  if (!user) redirect('/login');
  return user;
}
