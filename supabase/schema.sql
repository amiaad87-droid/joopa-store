create extension if not exists pgcrypto;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text default '',
  price numeric(12,0) not null default 0,
  image_url text default '',
  category text default 'فانتزی',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;
alter table public.admins enable row level security;

drop policy if exists "Public can view active products"
on public.products;

create policy "Public can view active products"
on public.products
for select
to anon, authenticated
using (
  is_active = true
  or exists (
    select 1
    from public.admins
    where admins.user_id = auth.uid()
  )
);

drop policy if exists "Admins can insert products"
on public.products;

create policy "Admins can insert products"
on public.products
for insert
to authenticated
with check (
  exists (
    select 1
    from public.admins
    where admins.user_id = auth.uid()
  )
);

drop policy if exists "Admins can update products"
on public.products;

create policy "Admins can update products"
on public.products
for update
to authenticated
using (
  exists (
    select 1
    from public.admins
    where admins.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.admins
    where admins.user_id = auth.uid()
  )
);

drop policy if exists "Admins can delete products"
on public.products;

create policy "Admins can delete products"
on public.products
for delete
to authenticated
using (
  exists (
    select 1
    from public.admins
    where admins.user_id = auth.uid()
  )
);

drop policy if exists "Admins can view their own record"
on public.admins;

create policy "Admins can view their own record"
on public.admins
for select
to authenticated
using (user_id = auth.uid());

create index if not exists products_created_at_idx
on public.products (created_at desc);

create index if not exists products_active_idx
on public.products (is_active);
