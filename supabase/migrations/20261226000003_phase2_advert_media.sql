insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'advert-media',
  'advert-media',
  true,
  26214400,
  array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Advert media uploads are authenticated"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'advert-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Advertisers can update their media"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'advert-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'advert-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Advertisers can delete their media"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'advert-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Advert media is publicly readable"
  on storage.objects for select
  using (bucket_id = 'advert-media');
