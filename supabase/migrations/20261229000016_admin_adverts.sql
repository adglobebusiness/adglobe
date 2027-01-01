alter table public.adverts
  add column if not exists is_hidden boolean not null default false,
  add column if not exists hidden_reason text,
  add column if not exists hidden_at timestamptz;

drop policy if exists "Approved adverts are public for all" on public.adverts;
create policy "Approved visible adverts are public"
  on public.adverts for select
  to anon, authenticated
  using (
    status = 'approved'
    and is_sold = false
    and is_hidden = false
    and (expires_at is null or expires_at > now())
  );
