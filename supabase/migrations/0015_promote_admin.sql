-- Lets an admin promote an investor to admin (or demote back) from the new
-- Investors management page. The "role" column is deliberately not grantable
-- via direct UPDATE (see 0008's column-grant fix, which blocks self-promotion)
-- so this has to go through a security-definer RPC instead.
-- Apply via the Supabase SQL editor for project kcechkmkitenfrnhdzww.

create or replace function public.promote_to_admin(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Only admins can promote users.';
  end if;
  update public.profiles set role = 'admin' where id = p_user_id;
end;
$$;

grant execute on function public.promote_to_admin(uuid) to authenticated;

create or replace function public.demote_to_investor(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Only admins can demote users.';
  end if;
  if p_user_id = auth.uid() then
    raise exception 'You cannot demote your own account.';
  end if;
  update public.profiles set role = 'investor' where id = p_user_id;
end;
$$;

grant execute on function public.demote_to_investor(uuid) to authenticated;
