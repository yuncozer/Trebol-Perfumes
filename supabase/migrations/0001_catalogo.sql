-- Catálogo de Trébol Perfumes: productos, administradores y fotos.

create table if not exists public.products (
  id text primary key default gen_random_uuid()::text,
  slug text not null unique,
  name text not null,
  brand text not null,
  price numeric(10, 2) check (price is null or price >= 0),
  stock integer not null default 0 check (stock >= 0),
  gender text not null check (gender in ('Dama', 'Caballero', 'Unisex')),
  also_in text[] not null default '{}',
  usage text check (usage in ('Día', 'Noche')),
  description text not null default '',
  notes jsonb not null default '{}'::jsonb,
  accords jsonb not null default '[]'::jsonb,
  image text,
  featured boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();

-- Correos con acceso al panel /admin.
create table if not exists public.admins (
  email text primary key
);
alter table public.admins enable row level security;

insert into public.admins (email) values ('daniel.cardenas@trebolperfumes.com')
  on conflict do nothing;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.admins a
    where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

alter table public.products enable row level security;

drop policy if exists "Catálogo público" on public.products;
create policy "Catálogo público" on public.products
  for select to anon, authenticated using (true);

drop policy if exists "Admins crean" on public.products;
create policy "Admins crean" on public.products
  for insert to authenticated with check ((select public.is_admin()));

drop policy if exists "Admins editan" on public.products;
create policy "Admins editan" on public.products
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "Admins eliminan" on public.products;
create policy "Admins eliminan" on public.products
  for delete to authenticated using ((select public.is_admin()));

-- Fotos de productos (lectura pública, escritura solo admins).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('products', 'products', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Fotos: admins suben" on storage.objects;
create policy "Fotos: admins suben" on storage.objects
  for insert to authenticated with check (bucket_id = 'products' and (select public.is_admin()));

drop policy if exists "Fotos: admins reemplazan" on storage.objects;
create policy "Fotos: admins reemplazan" on storage.objects
  for update to authenticated using (bucket_id = 'products' and (select public.is_admin()));

drop policy if exists "Fotos: admins borran" on storage.objects;
create policy "Fotos: admins borran" on storage.objects
  for delete to authenticated using (bucket_id = 'products' and (select public.is_admin()));
