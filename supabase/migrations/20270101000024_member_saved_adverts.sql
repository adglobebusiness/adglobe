create table public.member_saved_adverts (
  member_id uuid not null references public.profiles(id) on delete cascade,
  advert_id uuid not null references public.adverts(id) on delete cascade,
  saved_at timestamptz not null default now(),
  primary key (member_id, advert_id)
);

alter table public.member_saved_adverts enable row level security;
grant select, insert, delete on table public.member_saved_adverts to authenticated;

create policy "Members read own saved adverts"
  on public.member_saved_adverts for select to authenticated
  using (auth.uid() = member_id);

create policy "Members save adverts to own list"
  on public.member_saved_adverts for insert to authenticated
  with check (auth.uid() = member_id);

create policy "Members remove own saved adverts"
  on public.member_saved_adverts for delete to authenticated
  using (auth.uid() = member_id);
