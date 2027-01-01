create table public.member_notifications (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('message', 'saved_advert')),
  title text not null,
  body text not null,
  href text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.member_notifications enable row level security;
grant select, update on table public.member_notifications to authenticated;

create policy "Members read own notifications"
  on public.member_notifications for select to authenticated
  using (auth.uid() = member_id);

create policy "Members mark own notifications read"
  on public.member_notifications for update to authenticated
  using (auth.uid() = member_id)
  with check (auth.uid() = member_id);

create or replace function public.notify_conversation_recipient()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  recipient_id uuid;
  advert_title text;
begin
  select case
    when conversations.buyer_id = new.sender_id then conversations.seller_id
    else conversations.buyer_id
  end, adverts.title
  into recipient_id, advert_title
  from public.conversations
  join public.adverts on adverts.id = conversations.advert_id
  where conversations.id = new.conversation_id;

  if recipient_id is not null then
    insert into public.member_notifications (member_id, kind, title, body, href)
    values (recipient_id, 'message', 'New message', coalesce(advert_title, 'You received a new message'), '/member/messages/' || new.conversation_id::text);
  end if;
  return new;
end;
$$;

create trigger on_message_notify_conversation_recipient
  after insert on public.messages
  for each row execute function public.notify_conversation_recipient();

create or replace function public.notify_saved_advert_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  notification_body text;
begin
  if old.status is distinct from new.status
     or old.is_sold is distinct from new.is_sold
     or old.is_hidden is distinct from new.is_hidden
     or old.expires_at is distinct from new.expires_at
     or old.title is distinct from new.title
     or old.price is distinct from new.price then
    notification_body := case
      when new.is_sold then 'An advert you saved has been marked sold.'
      when new.is_hidden then 'An advert you saved is no longer available.'
      when new.status <> 'approved' then 'An advert you saved is no longer active.'
      else 'An advert you saved has been updated.'
    end;

    insert into public.member_notifications (member_id, kind, title, body, href)
    select member_id, 'saved_advert', new.title, notification_body, '/adverts/' || new.id::text
    from public.member_saved_adverts
    where advert_id = new.id;
  end if;
  return new;
end;
$$;

create trigger on_saved_advert_update_notify_members
  after update on public.adverts
  for each row execute function public.notify_saved_advert_update();
