create table public.support_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject text not null check (char_length(subject) between 3 and 160),
  body text not null check (char_length(body) between 10 and 5000),
  status text not null default 'open' check (status in ('open', 'replied', 'closed')),
  admin_reply text,
  replied_by uuid references public.profiles(id) on delete set null,
  replied_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.support_messages enable row level security;

create policy "Users read own support messages"
  on public.support_messages for select to authenticated
  using (auth.uid() = user_id);

create policy "Users submit own support messages"
  on public.support_messages for insert to authenticated
  with check (auth.uid() = user_id);

create policy "Admins read all support messages"
  on public.support_messages for select to authenticated
  using (public.current_user_role() = 'admin');

create policy "Admins reply to support messages"
  on public.support_messages for update to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

grant select, insert, update on table public.support_messages to authenticated;
