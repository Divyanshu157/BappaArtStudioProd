-- Run once in a dedicated Supabase project with only Google sign-in enabled.
begin;
create function public.is_studio_admin() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from auth.identities i
    where i.user_id = auth.uid()
      and i.provider = 'google'
      and i.identity_data->>'email_verified' = 'true'
      and lower(i.identity_data->>'email') = lower(auth.jwt()->>'email')
      and lower(i.identity_data->>'email') in (
        'divyanshusharma7860@gmail.com', 'sharmapriyanshi584@gmail.com'
      )
      and (auth.jwt()->'amr') @> '[{"method":"oauth"}]'::jsonb
  );
$$;
revoke all on function public.is_studio_admin() from public, anon;
grant execute on function public.is_studio_admin() to authenticated;

create table public.products (
  id uuid primary key,
  created_at timestamptz not null default now(),
  title text not null check (length(trim(title)) between 1 and 100),
  dimensions text not null check (length(trim(dimensions)) between 1 and 80),
  price numeric(12,2) not null check (price > 0 and price < 10000000000),
  category text not null check (length(trim(category)) between 1 and 50 and lower(trim(category)) <> 'all'),
  description text not null default '' check (length(description) <= 1500)
);
alter table public.products enable row level security;
revoke all on public.products from public, anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert (id,title,dimensions,price,category,description) on public.products to authenticated;
create policy "Read gallery" on public.products for select to anon, authenticated using (true);
create policy "Publish artwork" on public.products for insert to authenticated
  with check ((select public.is_studio_admin()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('artwork','artwork',true,6291456,array['image/webp']);
create policy "Upload artwork" on storage.objects for insert to authenticated
  with check (bucket_id = 'artwork' and (select public.is_studio_admin())
    and name ~ '^uploads/[a-f0-9-]{36}(-small)?[.]webp$');

-- Allow cleanup only for a user's own unpublished uploads.
create policy "Inspect own artwork" on storage.objects for select to authenticated
  using (bucket_id = 'artwork' and owner_id = auth.uid()::text and (select public.is_studio_admin()));
create policy "Clean up failed artwork" on storage.objects for delete to authenticated
  using (bucket_id = 'artwork' and owner_id = auth.uid()::text and (select public.is_studio_admin())
    and name like 'uploads/%' and not exists (
      select 1 from public.products p where p.id::text = substr(storage.objects.name,9,36)
    ));
commit;
