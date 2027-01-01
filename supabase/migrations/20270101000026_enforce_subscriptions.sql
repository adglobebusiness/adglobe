-- Advertisers may submit payment claims, but only admins can change subscription status.
drop policy if exists "Advertisers update own pending subscriptions" on public.advertiser_subscriptions;
drop policy if exists "Advertisers submit own subscriptions" on public.advertiser_subscriptions;
drop policy if exists "Advertisers submit only pending subscriptions" on public.advertiser_subscriptions;
drop policy if exists "Admins manage subscriptions" on public.advertiser_subscriptions;

create policy "Advertisers submit only pending subscriptions"
  on public.advertiser_subscriptions for insert to authenticated
  with check (
    auth.uid() = advertiser_id
    and status = 'pending'
    and starts_at is null
    and expires_at is null
    and confirmed_at is null
    and amount = coalesce((select monthly_subscription_price from public.platform_settings where id = true), 1000)
    and currency = coalesce((select currency from public.platform_settings where id = true), 'RWF')
  );

create policy "Admins manage subscriptions"
  on public.advertiser_subscriptions for update to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create or replace function public.advertiser_has_active_subscription(target_advertiser_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.advertiser_subscriptions
    where advertiser_id = target_advertiser_id
      and status = 'active'
      and expires_at > now()
  );
$$;

revoke all on function public.advertiser_has_active_subscription(uuid) from public;
grant execute on function public.advertiser_has_active_subscription(uuid) to anon, authenticated;

drop policy if exists "Approved adverts are public" on public.adverts;
drop policy if exists "Approved adverts are public for all" on public.adverts;
drop policy if exists "Approved visible adverts are public" on public.adverts;
drop policy if exists "Approved adverts require active subscription" on public.adverts;

create policy "Approved adverts require active subscription"
  on public.adverts for select
  to anon, authenticated
  using (
    status = 'approved'
    and is_sold = false
    and is_hidden = false
    and (expires_at is null or expires_at > now())
    and public.advertiser_has_active_subscription(advertiser_id)
  );
