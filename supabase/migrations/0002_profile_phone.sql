-- Capture phone number at signup time too (alongside full_name), so the
-- signup form's phone field lands in profiles immediately via the trigger,
-- without needing a separate authenticated update call.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone, role)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'phone',
    'investor'
  );
  return new;
end;
$$;
