-- Allow visitors and members to read approved, active adverts.
grant usage on schema public to anon, authenticated;
grant select on table public.adverts to anon, authenticated;
grant select on table public.categories to anon, authenticated;
grant select on table public.subcategories to anon, authenticated;

drop policy if exists "Approved adverts are public" on public.adverts;
drop policy if exists "Approved adverts are public for all" on public.adverts;

create policy "Approved adverts are public for all"
  on public.adverts for select
  to anon, authenticated
  using (
    status = 'approved'
    and is_sold = false
    and (expires_at is null or expires_at > now())
  );

-- Ensure existing advertiser posts are visible immediately.
update public.adverts
set status = 'approved', approved_at = coalesce(approved_at, now())
where status = 'pending';
