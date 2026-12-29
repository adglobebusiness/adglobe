create table public.advert_payments (
  id uuid primary key default gen_random_uuid(),
  advert_id uuid not null references public.adverts(id) on delete cascade,
  seller_id uuid not null references public.profiles(id) on delete cascade,
  buyer_id uuid references public.profiles(id) on delete set null,
  amount numeric(14,2) not null check (amount >= 0),
  currency text not null default 'RWF',
  payment_number text,
  reference text,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'rejected')),
  confirmed_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.advert_payments enable row level security;

create policy "Participants read advert payments"
  on public.advert_payments for select to authenticated
  using (auth.uid() = seller_id or auth.uid() = buyer_id);

create policy "Buyers can report payments"
  on public.advert_payments for insert to authenticated
  with check (
    auth.uid() = buyer_id
    and exists (
      select 1 from public.adverts
      where adverts.id = advert_payments.advert_id
        and adverts.advertiser_id = advert_payments.seller_id
    )
  );

create policy "Sellers confirm or reject payments"
  on public.advert_payments for update to authenticated
  using (auth.uid() = seller_id)
  with check (auth.uid() = seller_id);

grant select, insert, update on table public.advert_payments to authenticated;
