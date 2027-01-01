grant select, update on table public.advert_reports to authenticated;

drop policy if exists "Admins read all advert reports" on public.advert_reports;
create policy "Admins read all advert reports"
  on public.advert_reports for select to authenticated
  using (public.current_user_role() = 'admin');

drop policy if exists "Admins update advert reports" on public.advert_reports;
create policy "Admins update advert reports"
  on public.advert_reports for update to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');
