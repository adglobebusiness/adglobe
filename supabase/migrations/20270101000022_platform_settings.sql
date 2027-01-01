create table public.platform_settings (
  id boolean primary key default true check (id = true),
  site_name text not null default 'Amamaza',
  support_email text,
  monthly_subscription_price numeric(14,2) not null default 1000 check (monthly_subscription_price >= 0),
  currency text not null default 'RWF',
  default_language text not null default 'en' check (default_language in ('en', 'rw', 'fr')),
  enabled_languages text[] not null default array['en', 'rw', 'fr'],
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

insert into public.platform_settings (id) values (true) on conflict (id) do nothing;

alter table public.platform_settings enable row level security;
grant select on table public.platform_settings to anon, authenticated;
grant update on table public.platform_settings to authenticated;

create policy "Platform settings are publicly readable"
  on public.platform_settings for select to anon, authenticated
  using (id = true);

create policy "Admins update platform settings"
  on public.platform_settings for update to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');
