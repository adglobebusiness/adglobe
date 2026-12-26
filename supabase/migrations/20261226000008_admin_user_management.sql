alter table public.profiles
add column if not exists suspended boolean not null default false;

create policy "Admins can read all profiles"
  on public.profiles for select to authenticated
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
      and profiles.role = 'admin'
    )
  );

create policy "Admins can update all profiles"
  on public.profiles for update to authenticated
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
      and profiles.role = 'admin'
    )
  )
  with check (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
      and profiles.role = 'admin'
    )
  );

grant select, insert, update, delete on table public.profiles to authenticated;
