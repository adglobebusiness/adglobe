-- Advertisers publish directly. Admin manages accounts, categories and reports.
update public.adverts
set status = 'approved', approved_at = coalesce(approved_at, now())
where status = 'pending';

alter table public.adverts
alter column status set default 'approved';
