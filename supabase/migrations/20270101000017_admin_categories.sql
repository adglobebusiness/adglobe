grant select, insert, update, delete on table public.categories to authenticated;
grant select, update on table public.subcategories to authenticated;
grant select, update on table public.category_requests to authenticated;
grant usage, select on sequence public.categories_id_seq to authenticated;
grant usage, select on sequence public.subcategories_id_seq to authenticated;

create policy "Admins manage categories"
  on public.categories for all to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "Admins manage subcategories"
  on public.subcategories for all to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "Admins read category requests"
  on public.category_requests for select to authenticated
  using (public.current_user_role() = 'admin');

create policy "Admins update category requests"
  on public.category_requests for update to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');
