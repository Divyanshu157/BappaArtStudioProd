begin;
create table public.removed_collection (
  id smallint primary key check (id between 1 and 24)
);
alter table public.removed_collection enable row level security;
revoke all on public.removed_collection from public, anon, authenticated;
grant select on public.removed_collection to anon, authenticated;
grant insert, delete on public.removed_collection to authenticated;
create policy "Read removed ids" on public.removed_collection for select to anon, authenticated using (true);
create policy "Remove original" on public.removed_collection for insert to authenticated
  with check ((select public.is_studio_admin()));
create policy "Restore original" on public.removed_collection for delete to authenticated
  using ((select public.is_studio_admin()));

grant delete on public.products to authenticated;
create policy "Delete published artwork" on public.products for delete to authenticated
  using ((select public.is_studio_admin()));

-- Both admins may clean up the two WebPs after a product has been removed.
create policy "Locate upload files" on storage.objects for select to authenticated
  using (bucket_id = 'artwork' and (select public.is_studio_admin())
    and name ~ '^uploads/[a-f0-9-]{36}(-small)?[.]webp$');
create policy "Delete detached upload files" on storage.objects for delete to authenticated
  using (bucket_id = 'artwork' and (select public.is_studio_admin())
    and name ~ '^uploads/[a-f0-9-]{36}(-small)?[.]webp$'
    and not exists (select 1 from public.products p where p.id::text = substr(storage.objects.name,9,36)));
commit;
