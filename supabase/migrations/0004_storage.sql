-- ============ Imagens ============
-- public-media: portfólio, stickers e artes (público, só admin envia)
-- referencias: fotos que os clientes mandam (privado, cliente só envia, admin lê)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('public-media', 'public-media', true, 5242880, array['image/webp','image/jpeg','image/png']),
  ('referencias', 'referencias', false, 5242880, array['image/webp','image/jpeg','image/png','image/heic','image/heif']);

create policy "mídia: admin envia" on storage.objects for insert to authenticated
  with check (bucket_id = 'public-media' and (select public.is_admin()));
create policy "mídia: admin altera" on storage.objects for update to authenticated
  using (bucket_id = 'public-media' and (select public.is_admin()));
create policy "mídia: admin apaga" on storage.objects for delete to authenticated
  using (bucket_id in ('public-media','referencias') and (select public.is_admin()));

create policy "referências: cliente envia" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'referencias' and name like 'pedidos/%');
create policy "referências: admin lê" on storage.objects for select to authenticated
  using (bucket_id = 'referencias' and (select public.is_admin()));
