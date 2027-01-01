create table public.member_category_views (
  member_id uuid not null references public.profiles(id) on delete cascade,
  category_id bigint not null references public.categories(id) on delete cascade,
  last_viewed_at timestamptz not null default now(),
  view_count integer not null default 1 check (view_count > 0),
  primary key (member_id, category_id)
);

alter table public.member_category_views enable row level security;

grant select, insert, update on table public.member_category_views to authenticated;

create policy "Members read own category views"
  on public.member_category_views for select to authenticated
  using (auth.uid() = member_id);

create policy "Members record own category views"
  on public.member_category_views for insert to authenticated
  with check (auth.uid() = member_id);

create policy "Members update own category views"
  on public.member_category_views for update to authenticated
  using (auth.uid() = member_id)
  with check (auth.uid() = member_id);
