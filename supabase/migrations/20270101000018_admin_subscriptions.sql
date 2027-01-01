grant select, update on table public.advertiser_subscriptions to authenticated;

create policy "Admins read all subscriptions"
  on public.advertiser_subscriptions for select to authenticated
  using (public.current_user_role() = 'admin');

create policy "Admins update subscriptions"
  on public.advertiser_subscriptions for update to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');
