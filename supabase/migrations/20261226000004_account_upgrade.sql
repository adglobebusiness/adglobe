create or replace function public.upgrade_member_to_advertiser()
returns public.app_role
language plpgsql
security definer
set search_path = public
as $$
declare
  current_role public.app_role;
begin
  select role into current_role
  from public.profiles
  where id = auth.uid();

  if current_role is null then
    raise exception 'Profile not found';
  end if;

  if current_role = 'admin' then
    return current_role;
  end if;

  update public.profiles
  set role = 'advertiser', updated_at = now()
  where id = auth.uid();

  return 'advertiser'::public.app_role;
end;
$$;

revoke all on function public.upgrade_member_to_advertiser() from public;
grant execute on function public.upgrade_member_to_advertiser() to authenticated;
