-- Permisos de tabla (las políticas RLS deciden quién puede qué).
grant usage on schema public to anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
