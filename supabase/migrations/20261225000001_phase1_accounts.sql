create type public.app_role as enum ('member', 'advertiser', 'admin');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  country text not null,
  city text,
  role public.app_role not null default 'member',
  language text not null default 'en' check (language in ('en', 'rw', 'fr')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can read own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  chosen_role public.app_role;
begin
  chosen_role := coalesce((new.raw_user_meta_data->>'role')::public.app_role, 'member');

  insert into public.profiles (id, full_name, country, city, role, language)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'country', ''),
    new.raw_user_meta_data->>'city',
    chosen_role,
    coalesce(new.raw_user_meta_data->>'language', 'en')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
