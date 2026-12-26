grant select on table public.advert_media to anon, authenticated;

drop policy if exists "Advert media is public for active adverts" on public.advert_media;
create policy "Advert media is public for active adverts"
  on public.advert_media for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.adverts
      where adverts.id = advert_media.advert_id
        and adverts.status = 'approved'
        and adverts.is_sold = false
        and (adverts.expires_at is null or adverts.expires_at > now())
    )
  );
