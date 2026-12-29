create table public.advertiser_subscriptions (
  id uuid primary key default gen_random_uuid(),
  advertiser_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'inactive' check (status in ('inactive', 'pending', 'active', 'expired', 'rejected')),
  amount numeric(14,2) not null default 1000,
  currency text not null default 'RWF',
  payment_number text,
  reference text,
  submitted_at timestamptz,
  starts_at timestamptz,
  expires_at timestamptz,
  confirmed_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.advertiser_subscriptions enable row level security;

create policy "Advertisers read own subscriptions"
  on public.advertiser_subscriptions for select to authenticated
  using (auth.uid() = advertiser_id);

create policy "Advertisers submit own subscriptions"
  on public.advertiser_subscriptions for insert to authenticated
  with check (auth.uid() = advertiser_id);

create policy "Advertisers update own pending subscriptions"
  on public.advertiser_subscriptions for update to authenticated
  using (auth.uid() = advertiser_id and status = 'pending')
  with check (auth.uid() = advertiser_id);

grant select, insert, update on table public.advertiser_subscriptions to authenticated;
