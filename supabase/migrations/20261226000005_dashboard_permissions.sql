-- Restore the authenticated role permissions required by the dashboards.
grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.profiles to authenticated;
grant select, insert, update, delete on table public.adverts to authenticated;
grant select, insert, update, delete on table public.advert_media to authenticated;
grant select, insert, update, delete on table public.advert_reports to authenticated;
grant select, insert, update, delete on table public.category_requests to authenticated;
grant select on table public.categories to authenticated, anon;
grant select on table public.subcategories to authenticated, anon;

drop policy if exists "Advertisers can insert their adverts" on public.adverts;
create policy "Advertisers can insert their adverts"
  on public.adverts for insert to authenticated
  with check (auth.uid() = advertiser_id);

drop policy if exists "Advertisers can update their adverts" on public.adverts;
create policy "Advertisers can update their adverts"
  on public.adverts for update to authenticated
  using (auth.uid() = advertiser_id)
  with check (auth.uid() = advertiser_id);

drop policy if exists "Advertisers can read their adverts" on public.adverts;
create policy "Advertisers can read their adverts"
  on public.adverts for select to authenticated
  using (auth.uid() = advertiser_id);

drop policy if exists "Approved adverts are public" on public.adverts;
create policy "Approved adverts are public"
  on public.adverts for select to anon, authenticated
  using (
    status = 'approved'
    and (expires_at is null or expires_at > now())
  );
