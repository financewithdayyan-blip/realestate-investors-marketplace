-- Full user profile system: avatar, investor type (captured at signup but
-- never persisted until now), and a profile page investors/admins can edit
-- themselves.
-- Apply via the Supabase SQL editor for project kcechkmkitenfrnhdzww.

alter table public.profiles
  add column avatar_url text,
  add column investor_type text;

-- Capture investor_type at signup alongside full_name/phone (the signup form
-- already sends it in raw_user_meta_data, it just wasn't being read before).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone, investor_type, role)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'phone',
    new.raw_user_meta_data->>'investor_type',
    'investor'
  );
  return new;
end;
$$;

-- Security fix: the existing "profiles_update_own" RLS policy checks row
-- ownership but not which columns are touched, so any logged-in user could
-- currently call `.update({ role: 'admin' })` on their own row and
-- self-promote. Column-level grants close that regardless of row-level
-- policy, without needing a trigger.
revoke update on public.profiles from authenticated;
grant update (full_name, phone, avatar_url, investor_type) on public.profiles to authenticated;

-- ---------- storage: avatars ----------
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true);

create policy "avatars_public_select" on storage.objects
  for select using (bucket_id = 'avatars');
create policy "avatars_own_insert" on storage.objects
  for insert with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars_own_update" on storage.objects
  for update using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars_own_delete" on storage.objects
  for delete using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
